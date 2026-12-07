// Online learning: courses and test series, sold through DEJOIY Pay payment links or given free.
// Env: DEJOIY_KEY_ID, DEJOIY_KEY_SECRET (pay.dejoiy.com → Developers → API keys), DEJOIY_WEBHOOK_SECRET
// (webhook URL https://www.raghvyon.co.in/api/lms/dejoiy-webhook, events payment.captured and payment_link.paid).
import crypto from 'node:crypto';
import { z } from 'zod';
import { q, json, HttpError, origin, readJson, currentUser, requireUser, type User } from './_lib.js';

const env = (k: string) => process.env[k]?.trim() || '';
import { effectivePerms } from './_perms.js';

type Ctx = { req: Request; params: Record<string, string>; url: URL };
type On = (method: string, pattern: string, fn: (c: Ctx) => Promise<Response>) => void;

type Course = { id: number; slug: string; kind: 'course' | 'tests'; title: string; tagline: string; description: string; grade: string; subject: string; price_paise: number; mrp_paise: number; validity_days: number; cover_url: string | null; published: number; sort: number };
type Item = { id: number; course_id: number; position: number; kind: 'video' | 'note' | 'test'; title: string; video_url: string | null; body: string | null; duration_min: number; free_preview: number };
type Question = { id: number; item_id: number; position: number; prompt: string; options: string; answer: number; explanation: string | null };

const bad = (r: { success: boolean; error?: { issues: { message: string }[] } }) => { if (!r.success) throw new HttpError(400, r.error?.issues[0]?.message || 'Please check the form'); };
const isManager = async (u: User | null) => !!u && (await effectivePerms(u)).includes('lms.manage');
async function manager(req: Request) {
  const u = await requireUser(req);
  if (!(await isManager(u))) throw new HttpError(403, 'Only the academy can do this.');
  return u;
}

/** Does this user have a live (unexpired) seat in the course? */
async function owns(userId: number, courseId: number) {
  const [a] = await q('SELECT 1 FROM lms_access WHERE user_id=? AND course_id=? AND (expires_at IS NULL OR expires_at >= CURDATE())', [userId, courseId]);
  return !!a;
}
async function grant(userId: number, c: Pick<Course, 'id' | 'validity_days'>, source: 'paid' | 'granted' | 'free') {
  await q(
    `INSERT INTO lms_access (user_id,course_id,source,expires_at) VALUES (?,?,?, IF(?>0, CURDATE() + INTERVAL ? DAY, NULL))
     ON DUPLICATE KEY UPDATE source=VALUES(source), expires_at=VALUES(expires_at)`,
    [userId, c.id, source, c.validity_days, c.validity_days],
  );
}
/** May this user open this item? Free previews are open to anyone signed in. */
async function canOpen(u: User, item: Item) {
  return !!item.free_preview || (await owns(u.id, item.course_id)) || (await isManager(u));
}
async function loadItem(id: number) {
  const [item] = await q<Item>('SELECT * FROM lms_items WHERE id=?', [id]);
  if (!item) throw new HttpError(404, 'Lesson not found');
  return item;
}

/* ---------------- DEJOIY Pay ---------------- */
async function dejoiy<T>(path: string, init: { method?: string; body?: unknown; idem?: string } = {}): Promise<T> {
  const id = env('DEJOIY_KEY_ID'), secret = env('DEJOIY_KEY_SECRET');
  if (!id || !secret) throw new HttpError(503, 'Online payment is not switched on yet. Please contact the academy on WhatsApp to buy this course.');
  const r = await fetch(`${(env('DEJOIY_API_BASE') || 'https://pay.dejoiy.com/api/v1').replace(/\/$/, '')}/${path}`, {
    method: init.method || 'GET',
    headers: { authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'), 'content-type': 'application/json', ...(init.idem ? { 'idempotency-key': init.idem } : {}) },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const data = (await r.json().catch(() => ({}))) as T & { error?: { description?: string } };
  if (!r.ok) {
    console.error('dejoiy', path.split('?')[0], r.status, JSON.stringify(data).slice(0, 300));
    throw new HttpError(502, data?.error?.description ? `DEJOIY Pay: ${data.error.description}` : 'The payment service is not reachable right now. Please try again.');
  }
  return data;
}
type Link = { id: string; short_url?: string; url?: string; status?: string; amount_paid?: number; payments?: { id: string }[] };

async function markPaid(orderId: number, ref: string | null) {
  const [o] = await q<{ id: number; user_id: number; course_id: number; status: string }>('SELECT id,user_id,course_id,status FROM lms_orders WHERE id=?', [orderId]);
  if (!o || o.status === 'paid') return;
  const [c] = await q<Course>('SELECT * FROM lms_courses WHERE id=?', [o.course_id]);
  await q("UPDATE lms_orders SET status='paid', paid_at=NOW(), pay_ref=? WHERE id=? AND status<>'paid'", [ref, o.id]);
  if (c) await grant(o.user_id, c, 'paid');
}

/* ---------------- shapes sent to the browser ---------------- */
const pub = (c: Course) => ({ id: c.id, slug: c.slug, kind: c.kind, title: c.title, tagline: c.tagline, description: c.description, grade: c.grade, subject: c.subject, price_paise: c.price_paise, mrp_paise: c.mrp_paise, validity_days: c.validity_days, cover_url: c.cover_url });
const outline = (i: Item) => ({ id: i.id, kind: i.kind, title: i.title, duration_min: i.duration_min, free_preview: !!i.free_preview });

export function lmsRoutes(on: On) {
  /* catalogue (public) */
  on('GET', '/lms/catalog', async () => {
    const rows = await q<Course & { lessons: number; tests: number }>(
      `SELECT c.*, (SELECT COUNT(*) FROM lms_items i WHERE i.course_id=c.id AND i.kind<>'test') AS lessons,
              (SELECT COUNT(*) FROM lms_items i WHERE i.course_id=c.id AND i.kind='test') AS tests
       FROM lms_courses c WHERE c.published=1 ORDER BY c.sort, c.id`,
    );
    return json(rows.map((c) => ({ ...pub(c), lessons: Number(c.lessons), tests: Number(c.tests) })), 200, { 'cache-control': 'public, s-maxage=60' });
  });

  on('GET', '/lms/courses/:slug', async ({ req, params }) => {
    const user = await currentUser(req);
    const mgr = await isManager(user);
    const [c] = await q<Course>('SELECT * FROM lms_courses WHERE slug=?', [params.slug]);
    if (!c || (!c.published && !mgr)) throw new HttpError(404, 'Course not found');
    const items = await q<Item>('SELECT * FROM lms_items WHERE course_id=? ORDER BY position, id', [c.id]);
    const owned = !!user && (await owns(user.id, c.id));
    const done = user ? (await q<{ item_id: number }>('SELECT p.item_id FROM lms_progress p JOIN lms_items i ON i.id=p.item_id WHERE p.user_id=? AND i.course_id=?', [user.id, c.id])).map((r) => r.item_id) : [];
    const [acc] = user ? await q<{ expires_at: string | null }>('SELECT expires_at FROM lms_access WHERE user_id=? AND course_id=?', [user.id, c.id]) : [];
    return json({ course: { ...pub(c), published: !!c.published }, items: items.map(outline), owned, manager: mgr, done, expires_at: acc?.expires_at || null });
  });

  /* learner */
  on('GET', '/lms/mine', async ({ req }) => {
    const user = await requireUser(req);
    const rows = await q<Course & { total: number; done: number; expires_at: string | null }>(
      `SELECT c.*, a.expires_at,
              (SELECT COUNT(*) FROM lms_items i WHERE i.course_id=c.id) AS total,
              (SELECT COUNT(*) FROM lms_progress p JOIN lms_items i ON i.id=p.item_id WHERE i.course_id=c.id AND p.user_id=a.user_id) AS done
       FROM lms_access a JOIN lms_courses c ON c.id=a.course_id
       WHERE a.user_id=? AND (a.expires_at IS NULL OR a.expires_at >= CURDATE()) ORDER BY a.created_at DESC`,
      [user.id],
    );
    return json(rows.map((c) => ({ ...pub(c), total: Number(c.total), done: Number(c.done), expires_at: c.expires_at })));
  });

  on('GET', '/lms/items/:id', async ({ req, params }) => {
    const user = await requireUser(req);
    const item = await loadItem(Number(params.id));
    if (!(await canOpen(user, item))) throw new HttpError(403, 'Buy this course to open this lesson.');
    const out: Record<string, unknown> = { ...outline(item), course_id: item.course_id, video_url: item.video_url, body: item.body };
    if (item.kind === 'test') {
      const [{ n }] = await q<{ n: number }>('SELECT COUNT(*) AS n FROM lms_questions WHERE item_id=?', [item.id]);
      out.questions = Number(n);
      out.attempts = await q('SELECT id,score,total,started_at,submitted_at FROM lms_attempts WHERE user_id=? AND item_id=? AND submitted_at IS NOT NULL ORDER BY id DESC LIMIT 10', [user.id, item.id]);
    }
    return json(out);
  });

  on('POST', '/lms/items/:id/done', async ({ req, params }) => {
    const user = await requireUser(req);
    const item = await loadItem(Number(params.id));
    if (!(await canOpen(user, item))) throw new HttpError(403, 'Buy this course to open this lesson.');
    await q('INSERT IGNORE INTO lms_progress (user_id,item_id) VALUES (?,?)', [user.id, item.id]);
    return json({ ok: true });
  });

  /* tests: start hands out questions without answers; submit grades on the server */
  on('POST', '/lms/tests/:id/start', async ({ req, params }) => {
    const user = await requireUser(req);
    const item = await loadItem(Number(params.id));
    if (item.kind !== 'test') throw new HttpError(400, 'This is not a test.');
    if (!(await canOpen(user, item))) throw new HttpError(403, 'Buy this course to take this test.');
    const qs = await q<Question>('SELECT * FROM lms_questions WHERE item_id=? ORDER BY position, id', [item.id]);
    if (!qs.length) throw new HttpError(400, 'This test has no questions yet.');
    const [att] = await q<{ id: number }>('INSERT INTO lms_attempts (user_id,item_id,total) VALUES (?,?,?)', [user.id, item.id, qs.length]);
    return json({ attempt: att.id, duration_min: item.duration_min, questions: qs.map((x) => ({ id: x.id, prompt: x.prompt, options: JSON.parse(x.options) as string[] })) });
  });

  async function result(attemptId: number, user: User) {
    const [a] = await q<{ id: number; user_id: number; item_id: number; answers: string | null; score: number | null; total: number; started_at: string; submitted_at: string | null }>('SELECT * FROM lms_attempts WHERE id=?', [attemptId]);
    if (!a || (a.user_id !== user.id && !(await isManager(user)))) throw new HttpError(404, 'Attempt not found');
    const qs = await q<Question>('SELECT * FROM lms_questions WHERE item_id=? ORDER BY position, id', [a.item_id]);
    const mine = (a.answers ? JSON.parse(a.answers) : {}) as Record<string, number>;
    return { a, qs, mine };
  }

  on('POST', '/lms/attempts/:id/submit', async ({ req, params }) => {
    const user = await requireUser(req);
    const parsed = z.object({ answers: z.record(z.string(), z.number().int().min(0).max(9)) }).safeParse(await readJson(req));
    bad(parsed);
    const { a, qs } = await result(Number(params.id), user);
    if (a.user_id !== user.id) throw new HttpError(403, 'Not your attempt.');
    if (!a.submitted_at) {
      const answers = parsed.data!.answers;
      const score = qs.filter((x) => answers[x.id] === x.answer).length;
      await q('UPDATE lms_attempts SET answers=?, score=?, submitted_at=NOW() WHERE id=? AND submitted_at IS NULL', [JSON.stringify(answers), score, a.id]);
      await q('INSERT IGNORE INTO lms_progress (user_id,item_id) VALUES (?,?)', [user.id, a.item_id]);
    }
    return review(a.id, user);
  });

  async function review(id: number, user: User) {
    const { a, qs, mine } = await result(id, user);
    if (!a.submitted_at) throw new HttpError(400, 'This attempt is still running.');
    return json({
      id: a.id, item_id: a.item_id, score: a.score, total: a.total, started_at: a.started_at, submitted_at: a.submitted_at,
      questions: qs.map((x) => ({ id: x.id, prompt: x.prompt, options: JSON.parse(x.options), answer: x.answer, chosen: mine[x.id] ?? null, explanation: x.explanation })),
    });
  }
  on('GET', '/lms/attempts/:id', async ({ req, params }) => review(Number(params.id), await requireUser(req)));

  /* checkout */
  on('POST', '/lms/checkout', async ({ req }) => {
    const user = await requireUser(req);
    const parsed = z.object({ course_id: z.number().int().positive() }).safeParse(await readJson(req));
    bad(parsed);
    const [c] = await q<Course>('SELECT * FROM lms_courses WHERE id=? AND published=1', [parsed.data!.course_id]);
    if (!c) throw new HttpError(404, 'Course not found');
    if (await owns(user.id, c.id)) return json({ owned: true });
    if (c.price_paise <= 0) { await grant(user.id, c, 'free'); return json({ owned: true }); }
    // Reuse an unpaid order from the last day so a double click does not make two links.
    let [o] = await q<{ id: number; pay_link_url: string | null }>("SELECT id,pay_link_url FROM lms_orders WHERE user_id=? AND course_id=? AND status='created' AND amount_paise=? AND created_at > NOW() - INTERVAL 1 DAY ORDER BY id DESC LIMIT 1", [user.id, c.id, c.price_paise]);
    if (o?.pay_link_url) return json({ url: o.pay_link_url, order: o.id });
    if (!o) [o] = await q<{ id: number; pay_link_url: null }>('INSERT INTO lms_orders (user_id,course_id,amount_paise) VALUES (?,?,?)', [user.id, c.id, c.price_paise]);
    const link = await dejoiy<Link>('payment_links', {
      method: 'POST', idem: `rv-lms-${o.id}`,
      body: {
        amount: c.price_paise, title: `Raghvyon Academy · ${c.title}`.slice(0, 100), description: `${c.kind === 'tests' ? 'Test series' : 'Online course'}${c.validity_days ? ` · ${c.validity_days} days access` : ''}`,
        customer: { name: user.name, email: user.email }, accept_partial: false, notify: { email: true, sms: false },
        notes: { lms_order_id: String(o.id), return_url: `${origin(req)}/portal?paid=${o.id}` },
      },
    });
    const url = link.short_url || link.url || '';
    await q('UPDATE lms_orders SET pay_link_id=?, pay_link_url=? WHERE id=?', [link.id, url, o.id]);
    return json({ url, order: o.id });
  });

  /** Coming back from DEJOIY Pay: ask DEJOIY whether the link is paid, then open the course. */
  on('POST', '/lms/orders/:id/verify', async ({ req, params }) => {
    const user = await requireUser(req);
    const [o] = await q<{ id: number; user_id: number; course_id: number; amount_paise: number; status: string; pay_link_id: string | null }>('SELECT * FROM lms_orders WHERE id=?', [Number(params.id)]);
    if (!o || o.user_id !== user.id) throw new HttpError(404, 'Order not found');
    const [c] = await q<{ slug: string; title: string }>('SELECT slug,title FROM lms_courses WHERE id=?', [o.course_id]);
    if (o.status !== 'paid' && o.pay_link_id) {
      const link = await dejoiy<Link>(`payment_links/${encodeURIComponent(o.pay_link_id)}`);
      if (link.status === 'paid' || Number(link.amount_paid || 0) >= o.amount_paise) await markPaid(o.id, link.payments?.[0]?.id || null);
    }
    const [now] = await q<{ status: string }>('SELECT status FROM lms_orders WHERE id=?', [o.id]);
    return json({ paid: now.status === 'paid', slug: c?.slug, title: c?.title });
  });

  on('POST', '/lms/dejoiy-webhook', async ({ req }) => {
    const secret = env('DEJOIY_WEBHOOK_SECRET');
    if (!secret) return json({ ok: false, reason: 'not configured' }, 503);
    const raw = await req.text();
    const want = Buffer.from(crypto.createHmac('sha256', secret).update(raw).digest('hex'));
    const got = Buffer.from(req.headers.get('x-dejoiy-signature') || '');
    if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return json({ ok: false }, 401);
    const ev = JSON.parse(raw) as { id?: string; event?: string; entity?: string; payload?: { id?: string; amount?: number; notes?: Record<string, string>; payment_link_id?: string; link_id?: string } };
    if (['payment.captured', 'payment_link.paid', 'order.paid'].includes(ev.event || '')) {
      const p = ev.payload || {};
      const linkId = p.payment_link_id || p.link_id || (ev.entity === 'payment_link' ? p.id : undefined);
      const [o] = p.notes?.lms_order_id
        ? await q<{ id: number; amount_paise: number }>('SELECT id,amount_paise FROM lms_orders WHERE id=?', [Number(p.notes.lms_order_id)])
        : linkId ? await q<{ id: number; amount_paise: number }>('SELECT id,amount_paise FROM lms_orders WHERE pay_link_id=?', [linkId]) : [];
      // Only a full payment opens the course (amounts are in paise).
      if (o && !(Number(p.amount) < o.amount_paise)) await markPaid(o.id, p.id && p.id !== linkId ? p.id : ev.id || null);
    }
    return json({ ok: true });
  });

  /* ---------------- academy: course builder ---------------- */
  on('GET', '/lms/admin', async ({ req }) => {
    await manager(req);
    const [courses, items, orders, seats] = await Promise.all([
      q<Course>('SELECT * FROM lms_courses ORDER BY sort, id'),
      q<Item & { questions: number }>('SELECT i.*, (SELECT COUNT(*) FROM lms_questions x WHERE x.item_id=i.id) AS questions FROM lms_items i ORDER BY course_id, position, id'),
      q(`SELECT o.id,o.amount_paise,o.status,o.created_at,o.paid_at,o.pay_ref,u.name,u.email,c.title FROM lms_orders o JOIN users u ON u.id=o.user_id JOIN lms_courses c ON c.id=o.course_id ORDER BY o.id DESC LIMIT 200`),
      q<{ course_id: number; n: number }>('SELECT course_id, COUNT(*) AS n FROM lms_access GROUP BY course_id'),
    ]);
    const n = Object.fromEntries(seats.map((s) => [s.course_id, Number(s.n)]));
    return json({ courses: courses.map((c) => ({ ...c, published: !!c.published, learners: n[c.id] || 0, items: items.filter((i) => i.course_id === c.id).map((i) => ({ ...i, free_preview: !!i.free_preview, questions: Number(i.questions) })) })), orders });
  });

  const t = (max: number) => z.string().trim().max(max);
  on('POST', '/lms/admin/courses', async ({ req }) => {
    await manager(req);
    const parsed = z.object({
      id: z.number().int().positive().optional(),
      slug: t(120).regex(/^[a-z0-9-]*$/, 'Web address: small letters, numbers and dashes only').optional(),
      kind: z.enum(['course', 'tests']), title: t(160).min(3, 'Add a title'), tagline: t(240), description: t(5000),
      grade: t(40), subject: t(60), price: z.number().min(0).max(500000), mrp: z.number().min(0).max(500000),
      validity_days: z.number().int().min(0).max(3650), cover_url: z.union([z.literal(''), z.string().trim().url('Cover must be a full https:// link').max(500)]),
      published: z.boolean(), sort: z.number().int().min(0).max(9999),
    }).safeParse(await readJson(req));
    bad(parsed);
    const c = parsed.data!;
    const slug = c.slug || c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100);
    const vals = [slug, c.kind, c.title, c.tagline, c.description, c.grade, c.subject, Math.round(c.price * 100), Math.round(c.mrp * 100), c.validity_days, c.cover_url || null, c.published ? 1 : 0, c.sort];
    try {
      if (c.id) await q('UPDATE lms_courses SET slug=?,kind=?,title=?,tagline=?,description=?,grade=?,subject=?,price_paise=?,mrp_paise=?,validity_days=?,cover_url=?,published=?,sort=? WHERE id=?', [...vals, c.id]);
      else { const [r] = await q<{ id: number }>('INSERT INTO lms_courses (slug,kind,title,tagline,description,grade,subject,price_paise,mrp_paise,validity_days,cover_url,published,sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)', vals); return json({ id: r.id, slug }); }
    } catch (e) {
      if ((e as { errno?: number }).errno === 1062) throw new HttpError(409, 'Another course already uses this web address. Change the title or address.');
      throw e;
    }
    return json({ id: c.id, slug });
  });

  on('DELETE', '/lms/admin/courses/:id', async ({ req, params }) => {
    await manager(req);
    const [{ n }] = await q<{ n: number }>("SELECT COUNT(*) AS n FROM lms_orders WHERE course_id=? AND status='paid'", [Number(params.id)]);
    if (Number(n)) throw new HttpError(409, 'Students have paid for this course, so it cannot be deleted. Hide it instead (untick "Show on site").');
    await q('DELETE FROM lms_courses WHERE id=?', [Number(params.id)]);
    return json({ ok: true });
  });

  on('POST', '/lms/admin/items', async ({ req }) => {
    await manager(req);
    const parsed = z.object({
      id: z.number().int().positive().optional(), course_id: z.number().int().positive(),
      kind: z.enum(['video', 'note', 'test']), title: t(200).min(2, 'Add a title'),
      video_url: z.union([z.literal(''), z.string().trim().url('Video must be a full https:// link').max(500)]),
      body: z.string().max(200_000), duration_min: z.number().int().min(0).max(600), free_preview: z.boolean(),
    }).safeParse(await readJson(req));
    bad(parsed);
    const i = parsed.data!;
    if (i.kind === 'video' && !i.video_url) throw new HttpError(400, 'Paste the video link (YouTube, Vimeo or an .mp4 link).');
    if (i.kind === 'test' && !i.duration_min) throw new HttpError(400, 'Set how many minutes the test lasts.');
    if (i.id) await q('UPDATE lms_items SET kind=?,title=?,video_url=?,body=?,duration_min=?,free_preview=? WHERE id=? AND course_id=?', [i.kind, i.title, i.video_url || null, i.body, i.duration_min, i.free_preview ? 1 : 0, i.id, i.course_id]);
    else await q('INSERT INTO lms_items (course_id,position,kind,title,video_url,body,duration_min,free_preview) SELECT ?, COALESCE(MAX(position),0)+1, ?,?,?,?,?,? FROM lms_items WHERE course_id=?', [i.course_id, i.kind, i.title, i.video_url || null, i.body, i.duration_min, i.free_preview ? 1 : 0, i.course_id]);
    return json({ ok: true });
  });

  on('POST', '/lms/admin/items/:id/move', async ({ req, params }) => {
    await manager(req);
    const dir = (await readJson<{ dir: number }>(req)).dir === -1 ? -1 : 1;
    const item = await loadItem(Number(params.id));
    const list = await q<{ id: number }>('SELECT id FROM lms_items WHERE course_id=? ORDER BY position, id', [item.course_id]);
    const at = list.findIndex((x) => x.id === item.id), to = at + dir;
    if (to >= 0 && to < list.length) [list[at], list[to]] = [list[to], list[at]];
    for (const [pos, x] of list.entries()) await q('UPDATE lms_items SET position=? WHERE id=?', [pos + 1, x.id]);
    return json({ ok: true });
  });

  on('DELETE', '/lms/admin/items/:id', async ({ req, params }) => {
    await manager(req);
    await q('DELETE FROM lms_items WHERE id=?', [Number(params.id)]);
    return json({ ok: true });
  });

  on('GET', '/lms/admin/items/:id/questions', async ({ req, params }) => {
    await manager(req);
    const qs = await q<Question>('SELECT * FROM lms_questions WHERE item_id=? ORDER BY position, id', [Number(params.id)]);
    return json(qs.map((x) => ({ prompt: x.prompt, options: JSON.parse(x.options), answer: x.answer, explanation: x.explanation || '' })));
  });

  /** Saves the whole question list of a test at once (order = position). */
  on('POST', '/lms/admin/items/:id/questions', async ({ req, params }) => {
    await manager(req);
    const parsed = z.object({
      questions: z.array(z.object({
        prompt: t(4000).min(2, 'Every question needs its text'),
        options: z.array(t(1000).min(1, 'Fill every option or remove it')).min(2, 'Each question needs at least 2 options').max(6),
        answer: z.number().int().min(0), explanation: t(4000),
      })).max(300),
    }).safeParse(await readJson(req));
    bad(parsed);
    const list = parsed.data!.questions;
    list.forEach((x, n) => { if (x.answer >= x.options.length) throw new HttpError(400, `Question ${n + 1}: pick the correct option.`); });
    const item = await loadItem(Number(params.id));
    if (item.kind !== 'test') throw new HttpError(400, 'Questions go on a test.');
    await q('DELETE FROM lms_questions WHERE item_id=?', [item.id]);
    for (const [n, x] of list.entries()) await q('INSERT INTO lms_questions (item_id,position,prompt,options,answer,explanation) VALUES (?,?,?,?,?,?)', [item.id, n + 1, x.prompt, JSON.stringify(x.options), x.answer, x.explanation || null]);
    return json({ ok: true, saved: list.length });
  });

  on('POST', '/lms/admin/grant', async ({ req }) => {
    await manager(req);
    const parsed = z.object({ email: z.string().trim().toLowerCase().email('That email does not look right'), course_id: z.number().int().positive(), revoke: z.boolean().optional() }).safeParse(await readJson(req));
    bad(parsed);
    const g = parsed.data!;
    const [u] = await q<{ id: number }>('SELECT id FROM users WHERE email=?', [g.email]);
    if (!u) throw new HttpError(404, 'No account with this email. Ask the student to create one at /portal first.');
    const [c] = await q<Course>('SELECT * FROM lms_courses WHERE id=?', [g.course_id]);
    if (!c) throw new HttpError(404, 'Course not found');
    if (g.revoke) await q('DELETE FROM lms_access WHERE user_id=? AND course_id=?', [u.id, c.id]);
    else await grant(u.id, c, 'granted');
    return json({ ok: true });
  });
}
