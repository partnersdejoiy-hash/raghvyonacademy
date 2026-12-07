// Hostinger entry: one Node process serves the built site from dist/ and the API from api/[...path].ts on MySQL.
import express from 'express';
import path from 'node:path';
import { GET as handle, hashPassword } from '../api/[...path].js';
import { q, d1 } from '../api/_lib.js';
import schema from '../db/mysql.sql';
import seed from '../db/seed.sql';
import { NOTES } from '../db/resources/index';
import { STARTER } from '../db/lms-seed';

const TABLES = ['users', 'courses', 'enrollments', 'demo_bookings', 'google_tokens', 'parent_links', 'attendance', 'leaves', 'role_permissions'];

async function prepareDb() {
  for (const stmt of schema.split(/;\s*$/m).map((s) => s.trim()).filter((s) => s && !/^--[^\n]*$/.test(s))) await q(stmt);

  // Columns added after the first deploy (CREATE TABLE IF NOT EXISTS does not add them to an existing table).
  await q('ALTER TABLE users ADD COLUMN must_reset TINYINT NOT NULL DEFAULT 0').catch((e) => { if (e.errno !== 1060) throw e; });

  const [done] = await q('SELECT v FROM app_meta WHERE k=?', ['d1_imported']);
  if (!done) {
    // Until the old D1 data is in, new rows start at id 100000 so imported ids (1, 2, 3…) never collide with them.
    for (const t of ['users', 'demo_bookings', 'enrollments', 'attendance', 'leaves', 'fee_invoices', 'progress_notes']) await q(`ALTER TABLE ${t} AUTO_INCREMENT=100000`);
  }
  if (!done && process.env.CF_API_TOKEN && process.env.CF_D1_DATABASE_ID) {
    // One-time copy from Cloudflare D1, recorded in app_meta so a restart never runs it again.
    for (const t of TABLES) {
      const rows = await d1(`SELECT * FROM ${t}`).catch((e) => (console.warn(`import ${t}: ${e.message}`), []));
      const known = new Set((await q<{ Field: string }>(`SHOW COLUMNS FROM ${t}`)).map((c) => c.Field));
      for (const r of rows) {
        const cols = Object.keys(r).filter((c) => known.has(c)); // D1 may carry columns this schema dropped
        await q(`INSERT IGNORE INTO ${t} (${cols.map((c) => `\`${c}\``).join(',')}) VALUES (${cols.map(() => '?').join(',')})`, cols.map((c) => r[c]));
      }
      console.log(`import ${t}: ${rows.length} rows`);
    }
    await q('INSERT INTO app_meta (k,v) VALUES (?,NOW())', ['d1_imported']);
  }

  // First super admin: created once with a temporary password that must be changed at first sign-in.
  const first = (process.env.ADMIN_EMAIL || '').split(',')[0]?.trim().toLowerCase();
  const temp = process.env.INITIAL_ADMIN_PASSWORD;
  if (first && temp) {
    const [u] = await q<{ id: number }>('SELECT id FROM users WHERE email=?', [first]);
    if (!u) await q("INSERT INTO users (email,name,role,password_hash,must_reset) VALUES (?,?,'admin',?,1)", [first, process.env.INITIAL_ADMIN_NAME || first.split('@')[0], hashPassword(temp)]);
  }
  // Bundled chapter notes. A note the academy has edited (created_by set) is never overwritten.
  for (const file of NOTES) {
    for (const block of file.split(/^@@ /m).slice(1)) {
      const nl = block.indexOf('\n');
      const [grade, subject, book, chapter, title] = block.slice(0, nl).split('|').map((x) => x.trim());
      const body = block.slice(nl + 1).trim();
      const slug = `ncert-${grade}-${subject}-${chapter}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await q(
        `INSERT INTO resources (slug,grade,subject,book,chapter,title,body) VALUES (?,?,?,?,?,?,?)
         ON DUPLICATE KEY UPDATE title=IF(created_by IS NULL, VALUES(title), title), body=IF(created_by IS NULL, VALUES(body), body),
           book=IF(created_by IS NULL, VALUES(book), book)`,
        [slug, Number(grade), subject, book, Number(chapter), title, body],
      );
    }
  }
  // Free starter test series, created once (if the academy deletes it, it is not recreated: app_meta remembers).
  const [seeded] = await q('SELECT v FROM app_meta WHERE k=?', ['lms_starter']);
  if (!seeded) {
    const s = STARTER;
    const [c] = await q<{ id: number; affected: number }>('INSERT IGNORE INTO lms_courses (slug,kind,title,tagline,description,grade,subject,price_paise,validity_days,published,sort) VALUES (?,?,?,?,?,?,?,0,0,1,0)', [s.slug, s.kind, s.title, s.tagline, s.description, s.grade, s.subject]);
    // affected=0: the other site sharing this database seeded it a moment ago.
    if (c.affected) for (const [n, t] of s.tests.entries()) {
      const [it] = await q<{ id: number }>("INSERT INTO lms_items (course_id,position,kind,title,body,duration_min,free_preview) VALUES (?,?,'test',?,?,?,1)", [c.id, n + 1, t.title, t.body, t.duration_min]);
      for (const [k, [prompt, options, answer, explanation]] of t.questions.entries())
        await q('INSERT INTO lms_questions (item_id,position,prompt,options,answer,explanation) VALUES (?,?,?,?,?,?)', [it.id, k + 1, prompt, JSON.stringify(options), answer, explanation]);
    }
    await q('INSERT IGNORE INTO app_meta (k,v) VALUES (?,NOW())', ['lms_starter']);
  }
  // Course catalogue on a fresh database (no-op when rows exist).
  await q(seed.replace(/INSERT OR IGNORE/g, 'INSERT IGNORE').trim().replace(/;$/, ''));
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);

app.all('/api/*', (req, res) => {
  const chunks: Buffer[] = [];
  req.on('data', (c) => chunks.push(c)).on('end', async () => {
    try {
      const body = chunks.length && !['GET', 'HEAD'].includes(req.method) ? Buffer.concat(chunks) : undefined;
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (v) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
      const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
      const out = await handle(new Request(`https://${host}${req.originalUrl}`, { method: req.method, headers, body }));
      res.status(out.status);
      out.headers.forEach((v, k) => k !== 'set-cookie' && res.setHeader(k, v));
      const cookies = out.headers.getSetCookie();
      if (cookies.length) res.setHeader('set-cookie', cookies);
      res.send(Buffer.from(await out.arrayBuffer()));
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  });
});

// lms.raghvyon.co.in opens on the course catalogue.
app.get('/', (req, res, next) => (String(req.headers['x-forwarded-host'] || req.hostname).startsWith('lms.') ? res.redirect(302, '/learn') : next()));

const dist = path.resolve(process.cwd(), 'dist');
app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y' }));
app.use(express.static(dist, { index: false, maxAge: '1h' }));
app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));

// Listen first so the host sees a live port quickly; the schema is ready before the first real request in practice.
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`raghvyon on :${port}`));
prepareDb().then(() => console.log('db ready'), (e) => console.error('db setup failed:', e));
