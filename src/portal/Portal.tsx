import { useCallback, useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import '../ui/theme.css';
import './portal.css';
import '../ui/light.css';
import { FALLBACK_COURSES, CONTACT, type Course } from '../site/content';
import { Mark, Wordmark } from '../ui/Mark';
import { NCERT_BOOKS, NCERT_URL, EPATHSHALA_URL, NEW_BOOKS } from './books';

/* ---------- types & api ---------- */
type Role = 'student' | 'parent' | 'teacher' | 'admin';
type User = { id: number; email: string; name: string; role: Role; avatar_url: string | null; must_reset?: number };
type Child = { id: number; name: string; email: string; avatar_url: string | null; connected: boolean };
type Perm = 'classroom.view' | 'classroom.manage' | 'calendar.view' | 'calendar.manage' | 'academy.enroll' | 'tools.gmail' | 'attendance.view' | 'attendance.mark' | 'leave.apply' | 'leave.approve' | 'leave.view' | 'desk.demos' | 'desk.people' | 'desk.courses' | 'desk.fees' | 'fees.view' | 'notes.view' | 'notes.write' | 'resources.view' | 'resources.manage' | 'lms.manage';
type AttStatus = 'present' | 'absent' | 'late' | 'leave';
type Leave = { id: number; student_user_id: number; student_name: string; student_email: string; start_date: string; end_date: string; reason: string; course_name: string | null; status: 'pending' | 'approved' | 'rejected' | 'cancelled'; parent_note: string | null; decided_by_name: string | null; decided_at: string | null; created_at: string };
type Me = { user: User; parents: { id: number; name: string; email: string }[]; perms: Perm[]; superAdmin: boolean; courseIds: number[]; classroom: { connected: boolean; as: 'student' | 'teacher' }; children: Child[] };
type CalEvent = { id: string; title: string; description: string; start: string; end: string; allDay: boolean; meet: string | null; link: string; organizer: string; attendees: number };
type GCourse = { id: string; name: string; section?: string; descriptionHeading?: string; alternateLink: string };
type Work = { id: string; title: string; description: string; due: string | null; maxPoints: number | null; link: string; type: string; submission?: { state: string; late: boolean; grade: number | null; link: string } | null; counts?: { total: number; turnedIn: number; graded: number } };
type Detail = { work: Work[]; announcements: { id: string; text: string; at: string; link: string }[]; students: { id: string; name: string; email: string; photo: string | null }[] };
type Demo = { id: number; parent_name: string; student_name: string; student_grade: string | null; subject: string | null; phone: string; email: string | null; preferred_time_slot: string | null; message: string | null; status: string; created_at: string };
type Person = { id: number; name: string; email: string; role: Role; avatar_url: string | null; created_at: string; connected: number; courses: string | null };
type Link = { parent_user_id: number; student_user_id: number };

class ApiError extends Error { status = 0; }
async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { ...init, headers: { 'content-type': 'application/json', ...init?.headers } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new ApiError(body.error || 'Request failed'); e.status = res.status; throw e; }
  return body as T;
}
const post = <T,>(path: string, body: unknown, method = 'POST') => api<T>(path, { method, body: JSON.stringify(body) });

const ROLE_LABEL: Record<Role, string> = { student: 'Student', parent: 'Parent', teacher: 'Teacher', admin: 'Admin' };
const fmtDate = (iso: string | null, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => (iso ? new Date(iso).toLocaleDateString('en-IN', opts) : '');
const connectUrl = (as: 'student' | 'teacher') => `/api/auth/google/start?connect=${as}&next=${encodeURIComponent('/portal')}`;
/** Opens Gmail's compose window in the user's own account; nothing is sent from our server. */
const gmail = (to: string | string[], subject = '', body = '') =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent([to].flat().join(','))}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const can = (me: Me, p: Perm) => me.perms.includes(p);

const Ava = ({ src, name, size = 40 }: { src: string | null; name: string; size?: number }) =>
  src ? <img src={src} alt="" width={size} height={size} referrerPolicy="no-referrer" /> : <span className="ava">{name.slice(0, 1).toUpperCase()}</span>;

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const I = {
  home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13',
  inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13l3.5 7v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z',
  out: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9',
  ext: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6m4-3h6v6m-11 5L21 3',
  cal: 'M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  check: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  leave: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 15l2 2 4-4',
  lib: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5zM9 7h7M9 11h5',
  rupee: 'M6 3h12M6 8h12M14 21 6 13h3a5 5 0 0 0 0-10',
  note: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  play: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM10 8l6 4-6 4z',
  lock: 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm2 0V7a5 5 0 0 1 10 0v4',
};

/* ---------- sign in ---------- */
function SignIn({ onDone }: { onDone: () => void }) {
  const sp = new URLSearchParams(location.search);
  const error = sp.get('error');
  sp.delete('error');
  const keep = sp.toString() ? `?${sp}` : ''; // ?buy=slug from the course page survives sign-in
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true); setErr('');
    try { await post(mode === 'in' ? '/api/auth/login' : '/api/auth/register', data); history.replaceState(null, '', `/portal${keep}`); onDone(); }
    catch (x) { setErr(x instanceof Error ? x.message : 'Could not sign in'); }
    setBusy(false);
  }
  return (
    <div className="signin">
      <div className="signin__copy">
        <Wordmark />
        <h1 className="display">Your classroom, in one place.</h1>
        <p className="lead">Classes, assignments, due dates and announcements from Google Classroom, with the academy's own courses alongside. One Google sign-in for students, parents and teachers.</p>
        {error && <p className="msg msg--err" role="alert">{error}</p>}
        <a className="gbtn" href={`/api/auth/google/start?next=${encodeURIComponent(`/portal${keep}`)}`}>
          <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.3l7.8 6C12.3 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z"/><path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.7-4.1-13.6-9.9l-7.8 6C6.5 42.6 14.6 48 24 48z"/></svg>
          Continue with Google
        </a>
        <div className="or"><span>or use email and password</span></div>
        <form className="pwform" onSubmit={submit}>
          <div className="tabs glass" role="tablist">
            <button type="button" role="tab" aria-selected={mode === 'in'} onClick={() => setMode('in')}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === 'up'} onClick={() => setMode('up')}>Create account</button>
          </div>
          {mode === 'up' && <label className="field"><span>Your name</span><input name="name" required minLength={2} maxLength={80} autoComplete="name" placeholder="Aarav Sharma" /></label>}
          <label className="field"><span>Email</span><input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="you@example.com" /></label>
          <label className="field"><span>Password</span><input name="password" type="password" required minLength={mode === 'up' ? 8 : 1} maxLength={200} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} placeholder={mode === 'up' ? 'At least 8 characters' : 'Your password'} /></label>
          {err && <p className="msg msg--err" role="alert">{err}</p>}
          <button className="btn btn--glass" disabled={busy}>{busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : 'Create account'}</button>
        </form>
        <p className="signin__legal">Only your name, email and photo are read at Google sign-in. Classroom and Calendar access are asked for separately, when you connect them. See the <a href="/privacy">privacy policy</a> and <a href="/terms">terms</a>.</p>
      </div>
      <aside className="signin__side">
        <h2>Who sees what</h2>
        {[
          ['Students', 'Your Classroom courses, upcoming work and grades, plus your academy courses.'],
          ['Parents', "Your child's classes and due dates, read-only, once the academy links you."],
          ['Teachers', 'Create classes, post assignments and announcements, invite students. Everything syncs to Google Classroom.'],
          ['Admin', 'Demo requests, people and roles, parent–student links.'],
        ].map(([t, d]) => <div key={t} className="role glass"><Mark /><div><strong>{t}</strong><span>{d}</span></div></div>)}
      </aside>
    </div>
  );
}

/* ---------- shell ---------- */
type NavItem = { id: string; label: string; icon: string };
function Shell({ me, items, view, setView, onSignOut, children }: { me: Me; items: NavItem[]; view: string; setView: (v: string) => void; onSignOut: () => void; children: ReactNode }) {
  const nav = items.map((it) => (
    <button key={it.id} aria-current={view === it.id ? 'true' : undefined} onClick={() => setView(it.id)}><Icon d={it.icon} />{it.label}</button>
  ));
  return (
    <div className="shell">
      <aside className="side">
        <Wordmark />
        <div className="who glass"><Ava src={me.user.avatar_url} name={me.user.name} /><div><strong>{me.user.name}</strong><span className="chip">{ROLE_LABEL[me.user.role]}</span></div></div>
        <nav aria-label="Portal">{nav}</nav>
        <div className="side__bottom"><nav aria-label="More"><a href="/"><Icon d={I.home} />Academy site</a><button onClick={onSignOut}><Icon d={I.out} />Sign out</button></nav></div>
      </aside>
      <div>
        <header className="topbar"><Wordmark /><div className="topbar__me"><Ava src={me.user.avatar_url} name={me.user.name} size={32} /><button className="btn btn--ghost btn--sm" onClick={onSignOut}>Sign out</button></div></header>
        <main className="main">{children}</main>
        {items.length > 1 && <nav className="tabbar" aria-label="Portal sections">{nav}</nav>}
      </div>
    </div>
  );
}

const Banner = ({ title, text, cta, href }: { title: string; text: string; cta: string; href: string }) => (
  <div className="banner glass"><Mark /><div><strong>{title}</strong><span>{text}</span></div><a className="btn btn--sm" href={href}>{cta}</a></div>
);

const Empty = ({ children }: { children: ReactNode }) => <div className="empty glass"><Mark />{children}</div>;

/* ---------- Classroom views (student / parent / teacher) ---------- */
function useClassroom(studentId?: number) {
  const [courses, setCourses] = useState<GCourse[] | null>(null);
  const [err, setErr] = useState<ApiError | null>(null);
  const qs = studentId ? `?student=${studentId}` : '';
  const load = useCallback(() => {
    setCourses(null); setErr(null);
    api<GCourse[]>(`/api/classroom/courses${qs}`).then(setCourses).catch((e: ApiError) => setErr(e));
  }, [qs]);
  useEffect(load, [load]);
  return { courses, err, reload: load, qs };
}

const WorkStatus = ({ w }: { w: Work }) => {
  const s = w.submission;
  const overdue = w.due && new Date(w.due) < new Date();
  if (!s) return <span className="chip">{w.due ? `Due ${fmtDate(w.due)}` : 'No due date'}</span>;
  if (s.state === 'RETURNED') return <span className="chip chip--ok">{s.grade != null ? `${s.grade}${w.maxPoints ? ` / ${w.maxPoints}` : ''}` : 'Returned'}</span>;
  if (s.state === 'TURNED_IN') return <span className="chip chip--ok">Turned in{s.late ? ' late' : ''}</span>;
  if (overdue) return <span className="chip chip--danger">Missing · was due {fmtDate(w.due)}</span>;
  return <span className="chip chip--warn">{w.due ? `Due ${fmtDate(w.due, { weekday: 'short', day: 'numeric', month: 'short' })}` : 'Assigned'}</span>;
};

function CourseDetail({ course, qs, as, children }: { course: GCourse; qs: string; as: 'student' | 'teacher'; children?: (d: Detail, reload: () => void) => ReactNode }) {
  const [d, setD] = useState<Detail | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => { setD(null); api<Detail>(`/api/classroom/courses/${course.id}/work${qs}`).then(setD).catch((e) => setErr(e.message)); }, [course.id, qs]);
  useEffect(load, [load]);
  if (err) return <p className="msg msg--err">{err}</p>;
  if (!d) return <p className="muted">Loading {course.name}…</p>;
  const isDone = (w: Work) => !!w.submission && (w.submission.state === 'TURNED_IN' || w.submission.state === 'RETURNED');
  const upcoming = d.work.filter((w) => !isDone(w));
  const done = d.work.filter(isDone);
  const list = as === 'teacher' ? d.work : upcoming;
  return (
    <div className="panel glass">
      <div className="panel__head">
        <div><h2>{course.name}</h2>{course.section && <p className="tiny">{course.section}</p>}</div>
        <div className="actions">
          {as === 'teacher' && d.students.some((s) => s.email) && <a className="btn btn--ghost btn--sm" href={gmail(d.students.map((s) => s.email).filter(Boolean), course.name)} target="_blank" rel="noreferrer">Email class</a>}
          <a className="btn btn--glass btn--sm" href={course.alternateLink} target="_blank" rel="noreferrer">Open in Classroom <Icon d={I.ext} /></a>
        </div>
      </div>
      {children?.(d, load)}
      <div className="split">
        <div style={{ display: 'grid', gap: 18 }}>
          <div>
            <h3 className="tiny" style={{ marginBottom: 8 }}>{as === 'teacher' ? `Assignments (${d.work.length})` : `To do (${upcoming.length})`}</h3>
            {list.length === 0 ? <p className="muted">Nothing here yet.</p> : (
              <ul className="work">
                {list.map((w) => (
                  <li key={w.id}>
                    <div><strong><a href={w.link} target="_blank" rel="noreferrer">{w.title}</a></strong><small>{w.due ? `Due ${fmtDate(w.due, { weekday: 'short', day: 'numeric', month: 'short' })}` : 'No due date'}{w.maxPoints ? ` · ${w.maxPoints} points` : ''}</small></div>
                    {as === 'teacher' && w.counts ? <span className={`chip ${w.counts.total && w.counts.turnedIn === w.counts.total ? 'chip--ok' : ''}`}>{w.counts.turnedIn}/{w.counts.total} turned in · {w.counts.graded} graded</span> : <WorkStatus w={w} />}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {as === 'student' && done.length > 0 && (
            <div>
              <h3 className="tiny" style={{ marginBottom: 8 }}>Done ({done.length})</h3>
              <ul className="work">{done.map((w) => <li key={w.id} className="is-done"><div><strong>{w.title}</strong><small>{w.due ? `Was due ${fmtDate(w.due)}` : ''}</small></div><WorkStatus w={w} /></li>)}</ul>
            </div>
          )}
        </div>
        <div style={{ display: 'grid', gap: 18 }}>
          <div>
            <h3 className="tiny" style={{ marginBottom: 8 }}>Announcements</h3>
            {d.announcements.length === 0 ? <p className="muted">No announcements yet.</p> : (
              <ul className="ann">{d.announcements.map((a) => <li key={a.id}>{a.text}<time>{fmtDate(a.at, { day: 'numeric', month: 'short', year: 'numeric' })}</time></li>)}</ul>
            )}
          </div>
          {as === 'teacher' && (
            <div>
              <h3 className="tiny" style={{ marginBottom: 8 }}>Students ({d.students.length})</h3>
              {d.students.length === 0 ? <p className="muted">No students yet. Invite one above.</p> : (
                <ul className="roster">{d.students.map((s) => <li key={s.id}><Ava src={s.photo} name={s.name} size={32} /><div>{s.name}<small>{s.email}</small></div></li>)}</ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CourseList({ cr, selected, onSelect }: { cr: ReturnType<typeof useClassroom>; selected: GCourse | null; onSelect: (c: GCourse) => void }) {
  if (cr.err?.status === 428) return null;
  if (cr.err?.status === 451) return <Empty><p><strong>Classroom is off for this account.</strong><br />{cr.err.message}</p></Empty>;
  if (cr.err) return <Empty><p className="msg msg--err">{cr.err.message}</p></Empty>;
  if (!cr.courses) return <p className="muted">Loading classes…</p>;
  if (cr.courses.length === 0) return <Empty><p>No active Classroom classes yet.</p></Empty>;
  return (
    <div className="grid">
      {cr.courses.map((c) => (
        <button key={c.id} className={`card glass glass--hover ${selected?.id === c.id ? 'card--active' : ''}`} onClick={() => onSelect(c)}>
          <h3>{c.name}</h3>
          {c.section && <p>{c.section}</p>}
          <div className="card__meta"><span>{c.descriptionHeading || 'Google Classroom'}</span><span className="chip">{selected?.id === c.id ? 'Open' : 'View'}</span></div>
        </button>
      ))}
    </div>
  );
}

/* ---------- student ---------- */
function StudentHome({ me, reloadMe, courses }: { me: Me; reloadMe: () => void; courses: Course[] }) {
  const cr = useClassroom();
  const [sel, setSel] = useState<GCourse | null>(null);
  useEffect(() => { if (cr.courses?.length && !sel) setSel(cr.courses[0]); }, [cr.courses, sel]);
  const needsConnect = !me.classroom.connected || cr.err?.status === 428;
  return (
    <>
      <div className="pagehead"><div><h1 className="display">Hello, {me.user.name.split(' ')[0]}</h1><p>{needsConnect ? 'Connect Google Classroom to see your classes here.' : 'Here is what is due and what is new.'}</p></div></div>
      {needsConnect && <Banner title="Connect Google Classroom" text="Read-only: your classes, assignments, grades and announcements." cta="Connect Classroom" href={connectUrl('student')} />}
      {!needsConnect && <CourseList cr={cr} selected={sel} onSelect={setSel} />}
      {!needsConnect && sel && <CourseDetail key={sel.id} course={sel} qs="" as="student" />}
      {can(me, 'academy.enroll') && <AcademyCourses me={me} reload={reloadMe} courses={courses} />}
      {can(me, 'tools.gmail') && <p className="tiny">Need help? <a className="accent" href={gmail(CONTACT.email, 'Question from the student portal')} target="_blank" rel="noreferrer">Email the mentor</a> (opens Gmail).</p>}
    </>
  );
}

function AcademyCourses({ me, reload, courses }: { me: Me; reload: () => void; courses: Course[] }) {
  const [busy, setBusy] = useState<number | null>(null);
  const toggle = async (c: Course) => {
    setBusy(c.id);
    await post('/api/enroll', { course_id: c.id }, me.courseIds.includes(c.id) ? 'DELETE' : 'POST').catch(() => {});
    setBusy(null); reload();
  };
  return (
    <div className="panel glass">
      <div className="panel__head"><div><h2>Your courses at Raghvyon</h2><p className="tiny">Tick the courses you are joining. Your mentor sees this list.</p></div><a className="btn btn--glass btn--sm" href="/#demo">Book a demo</a></div>
      <div className="grid">
        {courses.map((c) => {
          const on = me.courseIds.includes(c.id);
          return (
            <div key={c.id} className={`card glass ${on ? 'card--active' : ''}`}>
              <h3>{c.title}</h3><p>{c.grade_level} · {c.duration}</p>
              <div className="card__meta"><span>{c.subject}</span><button className={`btn btn--sm ${on ? 'btn--glass' : ''}`} disabled={busy === c.id} onClick={() => toggle(c)}>{busy === c.id ? 'Saving…' : on ? 'Remove' : 'Add'}</button></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- parent ---------- */
function ParentHome({ me }: { me: Me }) {
  const [child, setChild] = useState<Child | null>(me.children[0] || null);
  const cr = useClassroom(child?.id);
  const [sel, setSel] = useState<GCourse | null>(null);
  useEffect(() => { setSel(null); }, [child?.id]);
  useEffect(() => { if (cr.courses?.length && !sel) setSel(cr.courses[0]); }, [cr.courses, sel]);
  return (
    <>
      <div className="pagehead"><div><h1 className="display">Hello, {me.user.name.split(' ')[0]}</h1><p>{child ? `${child.name.split(' ')[0]}'s classes, work and announcements.` : 'No student is linked to you yet.'}</p></div></div>
      {me.children.length === 0 && <Empty><p>Ask the academy to link your child to this account. Write to <a href={`mailto:${CONTACT.email}`} className="accent">{CONTACT.email}</a> or WhatsApp {CONTACT.phone}.</p></Empty>}
      {me.children.length > 1 && <div className="chips">{me.children.map((c) => <button key={c.id} className="chip" aria-pressed={child?.id === c.id} onClick={() => setChild(c)}>{c.name}</button>)}</div>}
      {child && !child.connected && <Empty><p><strong>{child.name}</strong> has not connected Google Classroom yet. Ask them to sign in to this portal once and tap "Connect Classroom".</p></Empty>}
      {child && child.connected && <CourseList cr={cr} selected={sel} onSelect={setSel} />}
      {child && child.connected && cr.err?.status === 428 && <Empty><p>{child.name}'s Classroom connection has expired. Ask them to sign in and reconnect.</p></Empty>}
      {child && child.connected && sel && <CourseDetail key={sel.id} course={sel} qs={cr.qs} as="student" />}
    </>
  );
}

/* ---------- teacher ---------- */
function TeacherHome({ me }: { me: Me }) {
  const cr = useClassroom();
  const [sel, setSel] = useState<GCourse | null>(null);
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => { if (cr.courses?.length && !sel) setSel(cr.courses[0]); }, [cr.courses, sel]);
  const needsConnect = !me.classroom.connected || cr.err?.status === 428;

  async function createClass(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget; const data = Object.fromEntries(new FormData(f));
    setMsg('');
    try { const c = await post<GCourse>('/api/classroom/courses', data); f.reset(); setCreating(false); cr.reload(); setSel(c); setMsg(`Created "${c.name}" in Google Classroom.`); }
    catch (err) { setMsg(err instanceof Error ? err.message : 'Could not create the class'); }
  }

  return (
    <>
      <div className="pagehead">
        <div><h1 className="display">Teaching</h1><p>{needsConnect ? 'Connect Google Classroom to manage your classes from here.' : 'Your classes, synced with Google Classroom.'}</p></div>
        {!needsConnect && <div className="actions"><button className="btn btn--sm" onClick={() => setCreating((v) => !v)}>{creating ? 'Cancel' : 'New class'}</button></div>}
      </div>
      {needsConnect && <Banner title="Connect Google Classroom as a teacher" text="Create classes, post assignments and announcements, invite students." cta="Connect Classroom" href={connectUrl('teacher')} />}
      {msg && <p className={`msg ${/Created|Posted|Invited/.test(msg) ? 'msg--ok' : 'msg--err'}`} role="status">{msg}</p>}
      {creating && (
        <form className="panel glass form" onSubmit={createClass}>
          <h2>New class</h2>
          <div className="row">
            <label className="field"><span>Class name</span><input name="name" required maxLength={120} placeholder="Grade 8 Mathematics, Batch A" /></label>
            <label className="field"><span>Section (optional)</span><input name="section" maxLength={80} placeholder="Mon · Wed · Fri, 5 pm IST" /></label>
          </div>
          <label className="field"><span>Short description (optional)</span><input name="description" maxLength={300} placeholder="Algebra, geometry and word problems for CBSE Grade 8" /></label>
          <button className="btn">Create in Classroom</button>
        </form>
      )}
      {!needsConnect && <CourseList cr={cr} selected={sel} onSelect={setSel} />}
      {!needsConnect && sel && (
        <CourseDetail key={sel.id} course={sel} qs="" as="teacher">
          {(_d, reload) => <TeacherActions course={sel} onDone={(m) => { setMsg(m); reload(); }} />}
        </CourseDetail>
      )}
    </>
  );
}

function TeacherActions({ course, onDone }: { course: GCourse; onDone: (msg: string) => void }) {
  const [tab, setTab] = useState<'assignment' | 'announcement' | 'invite'>('assignment');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function run(e: FormEvent<HTMLFormElement>, path: string, ok: string) {
    e.preventDefault();
    const f = e.currentTarget; const data = Object.fromEntries(new FormData(f));
    setBusy(true); setErr('');
    try { await post(`/api/classroom/courses/${course.id}/${path}`, data); f.reset(); onDone(ok); }
    catch (x) { setErr(x instanceof Error ? x.message : 'Something went wrong'); }
    setBusy(false);
  }
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="tabs glass" role="tablist">
        <button role="tab" aria-selected={tab === 'assignment'} onClick={() => setTab('assignment')}>New assignment</button>
        <button role="tab" aria-selected={tab === 'announcement'} onClick={() => setTab('announcement')}>Announcement</button>
        <button role="tab" aria-selected={tab === 'invite'} onClick={() => setTab('invite')}>Invite student</button>
      </div>
      {tab === 'assignment' && (
        <form className="form" onSubmit={(e) => run(e, 'work', 'Posted the assignment to Classroom.')}>
          <div className="row">
            <label className="field"><span>Title</span><input name="title" required maxLength={200} placeholder="Chapter 5: linear equations, Q1–Q12" /></label>
            <label className="field"><span>Points (optional)</span><input name="maxPoints" type="number" min={1} max={1000} placeholder="20" /></label>
          </div>
          <label className="field"><span>Instructions (optional)</span><textarea name="description" maxLength={2000} placeholder="Show your working. Upload a photo of your notebook." /></label>
          <div className="row">
            <label className="field"><span>Due date</span><input name="due" type="date" /></label>
            <label className="field"><span>Due time (IST)</span><input name="dueTime" type="time" defaultValue="20:00" /></label>
          </div>
          <button className="btn" disabled={busy}>{busy ? 'Posting…' : 'Post assignment'}</button>
        </form>
      )}
      {tab === 'announcement' && (
        <form className="form" onSubmit={(e) => run(e, 'announce', 'Posted the announcement.')}>
          <label className="field"><span>Announcement</span><textarea name="text" required maxLength={4000} placeholder="Tomorrow's class moves to 6 pm. Bring your graph notebook." /></label>
          <button className="btn" disabled={busy}>{busy ? 'Posting…' : 'Post to class'}</button>
        </form>
      )}
      {tab === 'invite' && (
        <form className="form" onSubmit={(e) => run(e, 'invite', 'Invited. The student will see the invite in Classroom and by email.')}>
          <label className="field"><span>Student's Google email</span><div className="inline"><input name="email" type="email" required placeholder="student@gmail.com" /><button className="btn" disabled={busy}>{busy ? 'Inviting…' : 'Invite'}</button></div></label>
        </form>
      )}
      {err && <p className="msg msg--err" role="alert">{err}</p>}
    </div>
  );
}

/* ---------- admin ---------- */
function AdminDesk({ me }: { me: Me }) {
  const [tab, setTab] = useState<'demos' | 'people' | 'links' | 'courses'>(can(me, 'desk.demos') ? 'demos' : 'people');
  const [data, setData] = useState<{ demos: Demo[]; people: Person[]; links: Link[] } | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => api<{ demos: Demo[]; people: Person[]; links: Link[] }>('/api/admin').then(setData).catch((e) => setErr(e.message)), []);
  useEffect(() => void load(), [load]);
  const patch = (kind: string, id: number, value: string) => post('/api/admin', { kind, id, value }, 'PATCH').then(load).catch((e) => setErr(e.message));
  const [lp, setLp] = useState(''); const [ls, setLs] = useState('');
  const link = (method: 'POST' | 'DELETE', parent_id: number, student_id: number) => post('/api/admin/link', { parent_id, student_id }, method).then(load).catch((e) => setErr(e.message));

  if (err) return <p className="msg msg--err" role="alert">{err}</p>;
  if (!data) return <p className="muted">Loading…</p>;
  const pending = data.demos.filter((d) => d.status === 'pending').length;
  const byId = new Map(data.people.map((p) => [p.id, p]));
  const parents = data.people.filter((p) => p.role === 'parent');
  const students = data.people.filter((p) => p.role === 'student');
  return (
    <>
      <div className="pagehead">
        <div><h1 className="display">Academy desk</h1><p>{pending ? `${pending} demo request${pending > 1 ? 's' : ''} waiting for a call.` : 'No demo requests waiting.'}</p></div>
        <div className="tabs glass" role="tablist">
          {can(me, 'desk.demos') && <button role="tab" aria-selected={tab === 'demos'} onClick={() => setTab('demos')}>Demos ({data.demos.length})</button>}
          {can(me, 'desk.people') && <button role="tab" aria-selected={tab === 'people'} onClick={() => setTab('people')}>People ({data.people.length})</button>}
          {can(me, 'desk.people') && <button role="tab" aria-selected={tab === 'links'} onClick={() => setTab('links')}>Parent links ({data.links.length})</button>}
          {can(me, 'desk.courses') && <button role="tab" aria-selected={tab === 'courses'} onClick={() => setTab('courses')}>Courses</button>}
        </div>
      </div>
      {tab === 'demos' && (data.demos.length === 0 ? <Empty><p>No demo requests yet. They appear here the moment a parent sends the form.</p></Empty> : (
        <div className="tablewrap glass"><table className="table">
          <thead><tr><th>Received</th><th>Parent</th><th>Student</th><th>Subject</th><th>Contact</th><th>When</th><th>Note</th><th>Status</th></tr></thead>
          <tbody>{data.demos.map((d) => (
            <tr key={d.id}>
              <td className="num">{new Date(d.created_at.replace(' ', 'T') + 'Z').toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
              <td>{d.parent_name}</td>
              <td>{d.student_name}{d.student_grade && <small className="muted"> · {d.student_grade}</small>}</td>
              <td>{d.subject || '—'}</td>
              <td><a href={`tel:${d.phone}`}>{d.phone}</a>{d.email && <><br /><a href={`mailto:${d.email}`}>{d.email}</a></>}</td>
              <td>{d.preferred_time_slot || '—'}</td>
              <td className="note">{d.message || '—'}</td>
              <td>
                <select value={d.status} onChange={(e) => patch('demo', d.id, e.target.value)} aria-label={`Status for ${d.student_name}`}><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option></select>
                {d.email && can(me, 'tools.gmail') && <a className="btn btn--ghost btn--sm" style={{ marginTop: 6 }} href={gmail(d.email, `Your free demo class at Raghvyon Academy`, `Hi ${d.parent_name},\n\nThank you for booking a demo for ${d.student_name}${d.subject ? ` in ${d.subject}` : ''}. `)} target="_blank" rel="noreferrer">Reply in Gmail</a>}
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      ))}
      {tab === 'courses' && <CourseEditor />}
      {tab === 'people' && <NewAccount me={me} onDone={load} />}
      {tab === 'people' && (
        <div className="tablewrap glass"><table className="table">
          <thead><tr><th>Person</th><th>Role</th><th>Classroom</th><th>Academy courses</th><th>Joined</th><th>Password</th></tr></thead>
          <tbody>{data.people.map((p) => (
            <tr key={p.id}>
              <td><div className="person"><Ava src={p.avatar_url} name={p.name} size={28} /><div>{p.name}<small>{p.email}</small></div></div></td>
              <td><select value={p.role} onChange={(e) => patch('role', p.id, e.target.value)} aria-label={`Role for ${p.name}`}>{(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></td>
              <td>{p.connected ? <span className="chip chip--ok">Connected</span> : <span className="chip">Not yet</span>}</td>
              <td className="note">{p.courses || '—'}</td>
              <td className="num">{new Date(p.created_at.replace(' ', 'T') + 'Z').toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
              <td><ResetPassword person={p} /></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      {tab === 'links' && (
        <div className="split">
          <div className="panel glass">
            <h2>Linked parents and students</h2>
            {data.links.length === 0 ? <p className="muted">No links yet.</p> : (
              <ul className="work">{data.links.map((l) => (
                <li key={`${l.parent_user_id}-${l.student_user_id}`}>
                  <div><strong>{byId.get(l.parent_user_id)?.name || '?'}</strong><small>parent of {byId.get(l.student_user_id)?.name || '?'}</small></div>
                  <button className="btn btn--danger btn--sm" onClick={() => link('DELETE', l.parent_user_id, l.student_user_id)}>Unlink</button>
                </li>
              ))}</ul>
            )}
          </div>
          <form className="panel glass form" onSubmit={(e) => { e.preventDefault(); if (lp && ls) link('POST', +lp, +ls); }}>
            <h2>Link a parent to a student</h2>
            <p className="tiny">Both must have signed in once. Set their roles under People first.</p>
            <label className="field"><span>Parent</span><select value={lp} onChange={(e) => setLp(e.target.value)} required><option value="">Choose a parent</option>{parents.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.email}</option>)}</select></label>
            <label className="field"><span>Student</span><select value={ls} onChange={(e) => setLs(e.target.value)} required><option value="">Choose a student</option>{students.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.email}</option>)}</select></label>
            <button className="btn" disabled={!lp || !ls}>Link</button>
          </form>
        </div>
      )}
    </>
  );
}

/* ---------- schedule (Calendar + Meet) ---------- */
function Schedule({ me }: { me: Me }) {
  const [child, setChild] = useState<Child | null>(me.children[0] || null);
  const [events, setEvents] = useState<CalEvent[] | null>(null);
  const [err, setErr] = useState<ApiError | null>(null);
  const [msg, setMsg] = useState('');
  const qs = me.user.role === 'parent' && child ? `?student=${child.id}` : '';
  const load = useCallback(() => { setEvents(null); setErr(null); api<CalEvent[]>(`/api/calendar/upcoming${qs}`).then(setEvents).catch(setErr); }, [qs]);
  useEffect(load, [load]);
  const needsConnect = !me.classroom.connected || err?.status === 428;
  const byDay = new Map<string, CalEvent[]>();
  for (const e of events || []) { const k = fmtDate(e.start, { weekday: 'long', day: 'numeric', month: 'long' }); byDay.set(k, [...(byDay.get(k) || []), e]); }
  return (
    <>
      <div className="pagehead"><div><h1 className="display">Schedule</h1><p>Classes for the next 14 days, from Google Calendar. Join with one tap when there is a Meet link.</p></div></div>
      {me.user.role === 'parent' && me.children.length === 0 && <Empty><p>No student is linked to you yet.</p></Empty>}
      {me.user.role === 'parent' && me.children.length > 1 && <div className="chips">{me.children.map((c) => <button key={c.id} className="chip" aria-pressed={child?.id === c.id} onClick={() => setChild(c)}>{c.name}</button>)}</div>}
      {me.user.role !== 'parent' && needsConnect && <Banner title="Connect Google" text="Calendar is read with the same connection as Classroom." cta="Connect Google" href={connectUrl(me.classroom.as)} />}
      {me.user.role === 'parent' && child && !child.connected && <Empty><p><strong>{child.name}</strong> has not connected Google yet.</p></Empty>}
      {can(me, 'calendar.manage') && !needsConnect && <ScheduleClass onDone={(m) => { setMsg(m); load(); }} />}
      {msg && <p className="msg msg--ok" role="status">{msg}</p>}
      {err && err.status !== 428 && <p className="msg msg--err">{err.message}</p>}
      {!err && events && events.length === 0 && <Empty><p>Nothing scheduled in the next two weeks.</p></Empty>}
      {events && events.length > 0 && (
        <div className="days">
          {[...byDay.entries()].map(([day, list]) => (
            <section key={day} className="panel glass">
              <h2>{day}</h2>
              <ul className="work">
                {list.map((e) => (
                  <li key={e.id}>
                    <div><strong>{e.title}</strong><small>{fmtTime(e.start)} – {fmtTime(e.end)}{e.organizer ? ` · ${e.organizer}` : ''}{e.attendees ? ` · ${e.attendees} invited` : ''}</small></div>
                    <div className="actions">{e.meet && <a className="btn btn--sm" href={e.meet} target="_blank" rel="noreferrer">Join Meet</a>}<a className="btn btn--ghost btn--sm" href={e.link} target="_blank" rel="noreferrer">Calendar</a></div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

function ScheduleClass({ onDone }: { onDone: (msg: string) => void }) {
  const [open, setOpen] = useState(false);
  const [courses, setCourses] = useState<GCourse[]>([]);
  const [emails, setEmails] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { if (open) api<GCourse[]>('/api/classroom/courses').then(setCourses).catch(() => {}); }, [open]);
  const fillFromCourse = async (id: string) => {
    if (!id) return;
    const d = await api<Detail>(`/api/classroom/courses/${id}/work`).catch(() => null);
    if (d) setEmails(d.students.map((s) => s.email).filter(Boolean).join(', '));
  };
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget; const data = Object.fromEntries(new FormData(f)) as Record<string, string>;
    setBusy(true); setErr('');
    try {
      const ev = await post<CalEvent>('/api/calendar/class', { ...data, minutes: Number(data.minutes), weekly: data.weekly === 'on', weeks: Number(data.weeks), attendees: emails.split(/[\s,;]+/).filter(Boolean) });
      f.reset(); setEmails(''); setOpen(false);
      onDone(`Scheduled "${ev.title}"${ev.meet ? ' with a Meet link' : ''}. Invites are on their way.`);
    } catch (x) { setErr(x instanceof Error ? x.message : 'Could not schedule'); }
    setBusy(false);
  }
  return (
    <div className="panel glass">
      <div className="panel__head"><div><h2>Schedule a class</h2><p className="tiny">Creates a Google Calendar event with a Meet link and invites everyone by email.</p></div><button className="btn btn--sm" onClick={() => setOpen((v) => !v)}>{open ? 'Cancel' : 'New class'}</button></div>
      {open && (
        <form className="form" onSubmit={submit}>
          <div className="row">
            <label className="field"><span>Title</span><input name="title" required maxLength={200} placeholder="Grade 8 Maths · Linear equations" /></label>
            <label className="field"><span>Fill students from a Classroom class</span><select onChange={(e) => fillFromCourse(e.target.value)} defaultValue=""><option value="">Choose a class (optional)</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          </div>
          <div className="row">
            <label className="field"><span>Date</span><input name="date" type="date" required /></label>
            <label className="field"><span>Start time (IST)</span><input name="time" type="time" required defaultValue="17:00" /></label>
          </div>
          <div className="row">
            <label className="field"><span>Length (minutes)</span><input name="minutes" type="number" min={15} max={240} defaultValue={60} /></label>
            <label className="field"><span>Repeat weekly</span><div className="inline" style={{ alignItems: 'center', minHeight: 50 }}><input type="checkbox" name="weekly" style={{ width: 20, height: 20, minHeight: 0 }} /><span className="muted">for</span><input name="weeks" type="number" min={1} max={52} defaultValue={12} style={{ maxWidth: 90 }} /><span className="muted">weeks</span></div></label>
          </div>
          <label className="field"><span>Student and parent emails (comma separated)</span><textarea value={emails} onChange={(e) => setEmails(e.target.value)} placeholder="aarav@gmail.com, priya.parent@gmail.com" /></label>
          <label className="field"><span>Notes (optional)</span><input name="description" maxLength={2000} placeholder="Bring your notebook from last week." /></label>
          {err && <p className="msg msg--err" role="alert">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Scheduling…' : 'Schedule with Meet link'}</button>
        </form>
      )}
    </div>
  );
}

/* ---------- permissions (super admin) ---------- */
type Catalog = { id: Perm; label: string }[];
function Permissions({ me }: { me: Me }) {
  const [data, setData] = useState<{ catalog: Catalog; roles: Record<Role, Perm[]> } | null>(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(() => api<{ catalog: Catalog; roles: Record<Role, Perm[]> }>('/api/admin/permissions').then(setData).catch((e) => setMsg(e.message)), []);
  useEffect(() => void load(), [load]);
  if (!data) return <p className="muted">{msg || 'Loading…'}</p>;
  const roles = Object.keys(ROLE_LABEL) as Role[];
  const toggle = async (role: Role, perm: Perm) => {
    const next = data.roles[role].includes(perm) ? data.roles[role].filter((p) => p !== perm) : [...data.roles[role], perm];
    setData({ ...data, roles: { ...data.roles, [role]: next } });
    try { await post('/api/admin/permissions', { role, perms: next }, 'PUT'); setMsg(`Saved ${ROLE_LABEL[role]} permissions.`); } catch (e) { setMsg(e instanceof Error ? e.message : 'Could not save'); load(); }
  };
  return (
    <>
      <div className="pagehead"><div><h1 className="display">Permissions</h1><p>{me.superAdmin ? 'What each role can do. Changes apply immediately. The super admin always has everything.' : 'Only the super admin can change these.'}</p></div></div>
      {msg && <p className="msg msg--ok" role="status">{msg}</p>}
      <div className="tablewrap glass"><table className="table perms">
        <thead><tr><th>Permission</th>{roles.map((r) => <th key={r}>{ROLE_LABEL[r]}</th>)}</tr></thead>
        <tbody>{data.catalog.map((p) => (
          <tr key={p.id}><td><strong>{p.label}</strong><small className="muted" style={{ display: 'block' }}>{p.id}</small></td>
            {roles.map((r) => <td key={r}><input type="checkbox" aria-label={`${p.label} for ${ROLE_LABEL[r]}`} checked={data.roles[r].includes(p.id)} disabled={!me.superAdmin} onChange={() => toggle(r, p.id)} /></td>)}
          </tr>
        ))}</tbody>
      </table></div>
    </>
  );
}

/* ---------- attendance ---------- */
const ATT: Record<AttStatus, { label: string; short: string; cls: string }> = {
  present: { label: 'Present', short: 'P', cls: 'att--present' },
  late: { label: 'Late', short: 'L', cls: 'att--late' },
  absent: { label: 'Absent', short: 'A', cls: 'att--absent' },
  leave: { label: 'Leave', short: 'LV', cls: 'att--leave' },
};
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
const todayIST = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const shiftMonth = (m: string, by: number) => { const [y, mo] = m.split('-').map(Number); const d = new Date(Date.UTC(y, mo - 1 + by, 1)); return d.toISOString().slice(0, 7); };
const fmtRange = (a: string, b: string) => (a === b ? fmtDate(a, { day: 'numeric', month: 'short', year: 'numeric' }) : `${fmtDate(a)} – ${fmtDate(b, { day: 'numeric', month: 'short', year: 'numeric' })}`);

type MyAtt = { student: { id: number; name: string }; month: string; records: { date: string; status: AttStatus; course_name: string }[]; leaves: { id: number; start_date: string; end_date: string; status: string; reason: string }[]; overall: { total: number; present: number; absent: number; late: number; leave: number } };

function AttendanceView({ me }: { me: Me }) {
  const [child, setChild] = useState<Child | null>(me.children[0] || null);
  const [month, setMonth] = useState(todayIST().slice(0, 7));
  const [d, setD] = useState<MyAtt | null>(null);
  const [err, setErr] = useState('');
  const isParent = me.user.role === 'parent';
  useEffect(() => {
    if (isParent && !child) return;
    setD(null); setErr('');
    api<MyAtt>(`/api/attendance/me?month=${month}${isParent ? `&student=${child!.id}` : ''}`).then(setD).catch((e) => setErr(e.message));
  }, [month, child, isParent]);

  const [y, mo] = month.split('-').map(Number);
  const first = new Date(Date.UTC(y, mo - 1, 1));
  const daysIn = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const byDay = new Map<string, AttStatus[]>();
  for (const r of d?.records || []) byDay.set(r.date, [...(byDay.get(r.date) || []), r.status]);
  const leaveDay = (iso: string) => d?.leaves.find((l) => l.start_date <= iso && l.end_date >= iso);
  const worst = (list: AttStatus[]): AttStatus => (list.includes('absent') ? 'absent' : list.includes('late') ? 'late' : list.includes('leave') ? 'leave' : 'present');
  const mRec = d?.records || [];
  const mCount = (s: AttStatus) => mRec.filter((r) => r.status === s).length;
  const o = d?.overall;
  const attended = o ? (o.present || 0) + (o.late || 0) : 0;

  return (
    <>
      <div className="pagehead">
        <div><h1 className="display">Attendance</h1><p>{isParent ? (child ? `${child.name.split(' ')[0]}'s attendance across all classes.` : 'No student is linked to you yet.') : 'Your attendance across all classes.'}</p></div>
        <div className="monthnav glass"><button aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}>‹</button><span>{first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</span><button aria-label="Next month" disabled={month >= todayIST().slice(0, 7)} onClick={() => setMonth(shiftMonth(month, 1))}>›</button></div>
      </div>
      {isParent && me.children.length > 1 && <div className="chips">{me.children.map((c) => <button key={c.id} className="chip" aria-pressed={child?.id === c.id} onClick={() => setChild(c)}>{c.name}</button>)}</div>}
      {isParent && me.children.length === 0 && <Empty><p>Ask the academy to link your child to this account.</p></Empty>}
      {err && <p className="msg msg--err">{err}</p>}
      {d && (
        <>
          <div className="stats4">
            <div className="tile glass"><span>Overall attendance</span><strong className={pct(attended, o?.total || 0) >= 75 || !o?.total ? 'accent' : 'warn'}>{o?.total ? `${pct(attended, o.total)}%` : '—'}</strong><small>{o?.total ? `${attended} of ${o.total} classes` : 'No classes marked yet'}</small></div>
            <div className="tile glass"><span>Present this month</span><strong>{mCount('present')}</strong><small>{mCount('late')} late</small></div>
            <div className="tile glass"><span>Absent this month</span><strong className={mCount('absent') ? 'warn' : ''}>{mCount('absent')}</strong><small>without leave</small></div>
            <div className="tile glass"><span>On leave this month</span><strong>{mCount('leave')}</strong><small>{d.leaves.filter((l) => l.status === 'pending').length} request(s) pending</small></div>
          </div>
          <div className="panel glass">
            <div className="cal">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => <b key={w}>{w}</b>)}
              {Array.from({ length: lead }, (_, i) => <i key={`x${i}`} />)}
              {Array.from({ length: daysIn }, (_, i) => {
                const iso = `${month}-${String(i + 1).padStart(2, '0')}`;
                const list = byDay.get(iso);
                const lv = leaveDay(iso);
                const st = list ? worst(list) : lv?.status === 'approved' ? 'leave' : null;
                const title = list ? d.records.filter((r) => r.date === iso).map((r) => `${r.course_name || 'Class'}: ${ATT[r.status].label}`).join('\n') : lv ? `Leave ${lv.status}: ${lv.reason}` : '';
                return (
                  <span key={iso} className={`day ${st ? ATT[st].cls : ''} ${lv?.status === 'pending' ? 'day--pending' : ''} ${iso === todayIST() ? 'day--today' : ''}`} title={title}>
                    <em>{i + 1}</em>{list && list.length > 1 && <small>{list.length}</small>}
                  </span>
                );
              })}
            </div>
            <div className="legend">{(Object.keys(ATT) as AttStatus[]).map((k) => <span key={k}><i className={ATT[k].cls} />{ATT[k].label}</span>)}<span><i className="day--pending" />Leave pending</span></div>
          </div>
          {mRec.length > 0 && (
            <div className="panel glass">
              <h2>By class this month</h2>
              <ul className="bars">
                {[...new Set(mRec.map((r) => r.course_name || 'Class'))].map((c) => {
                  const rs = mRec.filter((r) => (r.course_name || 'Class') === c);
                  const a = rs.filter((r) => r.status === 'present' || r.status === 'late').length;
                  return <li key={c}><span>{c}</span><div className="bar"><i style={{ width: `${pct(a, rs.length)}%` }} /></div><b>{pct(a, rs.length)}%</b></li>;
                })}
              </ul>
            </div>
          )}
        </>
      )}
    </>
  );
}

type CourseAtt = { date: string; students: { id: string; name: string; email: string; photo: string | null }[]; marks: Record<string, AttStatus>; leaves: Record<string, { status: string; reason: string }> };
type Summary = { from: string; to: string; students: { email: string; name: string; total: number; present: number; absent: number; late: number; leave: number }[]; days: { date: string; present: number; total: number }[] };

function MarkAttendance({ me }: { me: Me }) {
  const cr = useClassroom();
  const [sel, setSel] = useState<GCourse | null>(null);
  const [date, setDate] = useState(todayIST());
  const [d, setD] = useState<CourseAtt | null>(null);
  const [marks, setMarks] = useState<Record<string, AttStatus>>({});
  const [sum, setSum] = useState<Summary | null>(null);
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { if (cr.courses?.length && !sel) setSel(cr.courses[0]); }, [cr.courses, sel]);
  const load = useCallback(() => {
    if (!sel) return;
    setD(null); setMsg('');
    api<CourseAtt>(`/api/attendance/course/${sel.id}?date=${date}`).then((x) => {
      setD(x);
      // Approved leave pre-fills "leave"; everything unmarked starts as present.
      setMarks(Object.fromEntries(x.students.map((s) => [s.email, x.marks[s.email] || (x.leaves[s.email]?.status === 'approved' ? 'leave' : 'present')])));
    }).catch((e) => setMsg(e.message));
    api<Summary>(`/api/attendance/course/${sel.id}/summary`).then(setSum).catch(() => setSum(null));
  }, [sel, date]);
  useEffect(load, [load]);
  const needsConnect = !me.classroom.connected || cr.err?.status === 428;
  async function save() {
    if (!sel || !d) return;
    setBusy(true); setMsg('');
    try {
      const r = await post<{ saved: number }>(`/api/attendance/course/${sel.id}`, { date, course_name: sel.name, marks: d.students.filter((s) => s.email).map((s) => ({ email: s.email, name: s.name, status: marks[s.email] })) }, 'PUT');
      setMsg(`Saved attendance for ${r.saved} students on ${fmtDate(date, { day: 'numeric', month: 'short' })}.`);
      api<Summary>(`/api/attendance/course/${sel.id}/summary`).then(setSum).catch(() => {});
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Could not save'); }
    setBusy(false);
  }
  const count = (s: AttStatus) => Object.values(marks).filter((m) => m === s).length;
  const maxDay = Math.max(1, ...(sum?.days.map((x) => x.total) || [1]));
  return (
    <>
      <div className="pagehead"><div><h1 className="display">Mark attendance</h1><p>Pick a class and a date. Approved leaves are filled in for you.</p></div></div>
      {needsConnect && <Banner title="Connect Google Classroom" text="The class roster comes from Classroom." cta="Connect Classroom" href={connectUrl('teacher')} />}
      {!needsConnect && <CourseList cr={cr} selected={sel} onSelect={setSel} />}
      {sel && !needsConnect && (
        <div className="panel glass">
          <div className="panel__head">
            <div><h2>{sel.name}</h2><p className="tiny">{d ? `${d.students.length} students · ${count('present')} present · ${count('late')} late · ${count('absent')} absent · ${count('leave')} on leave` : 'Loading roster…'}</p></div>
            <div className="actions">
              <input className="input" type="date" value={date} max={todayIST()} onChange={(e) => setDate(e.target.value)} aria-label="Date" style={{ minHeight: 40, width: 'auto' }} />
              <button className="btn btn--ghost btn--sm" onClick={() => d && setMarks(Object.fromEntries(d.students.map((s) => [s.email, d.leaves[s.email]?.status === 'approved' ? 'leave' : 'present'])))}>All present</button>
            </div>
          </div>
          {d && d.students.length === 0 && <p className="muted">No students in this class yet. Invite them from Teaching.</p>}
          {d && d.students.length > 0 && (
            <ul className="roll">
              {d.students.map((s) => (
                <li key={s.id}>
                  <div className="person"><Ava src={s.photo} name={s.name} size={32} /><div>{s.name}<small>{s.email || 'email hidden by Classroom'}{d.leaves[s.email] && <> · <span className={d.leaves[s.email].status === 'approved' ? 'accent' : 'warn'}>leave {d.leaves[s.email].status}</span></>}</small></div></div>
                  <div className="seg" role="radiogroup" aria-label={`Attendance for ${s.name}`}>
                    {(Object.keys(ATT) as AttStatus[]).map((k) => <button key={k} role="radio" aria-checked={marks[s.email] === k} className={marks[s.email] === k ? ATT[k].cls : ''} disabled={!s.email} onClick={() => setMarks({ ...marks, [s.email]: k })} title={ATT[k].label}>{ATT[k].short}</button>)}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {msg && <p className={`msg ${msg.startsWith('Saved') ? 'msg--ok' : 'msg--err'}`} role="status">{msg}</p>}
          {d && d.students.length > 0 && <button className="btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save attendance'}</button>}
        </div>
      )}
      {sel && sum && sum.students.length > 0 && (
        <div className="panel glass">
          <h2>Last 30 days</h2>
          <div className="spark" aria-label="Attendance per class day">
            {sum.days.map((x) => <span key={x.date} title={`${fmtDate(x.date)}: ${x.present}/${x.total}`}><i style={{ height: `${(x.total / maxDay) * 100}%` }}><b style={{ height: `${pct(x.present, x.total)}%` }} /></i></span>)}
          </div>
          <ul className="bars">
            {sum.students.map((st) => { const a = (st.present || 0) + (st.late || 0); const p = pct(a, st.total); return <li key={st.email}><span>{st.name || st.email}</span><div className="bar"><i className={p < 75 ? 'low' : ''} style={{ width: `${p}%` }} /></div><b>{p}%</b></li>; })}
          </ul>
          <p className="tiny">Bars turn amber below 75%.</p>
        </div>
      )}
    </>
  );
}

/* ---------- leaves ---------- */
const LeaveChip = ({ s }: { s: Leave['status'] }) => <span className={`chip ${s === 'approved' ? 'chip--ok' : s === 'rejected' ? 'chip--danger' : s === 'pending' ? 'chip--warn' : ''}`}>{s === 'pending' ? 'Waiting for parent' : s[0].toUpperCase() + s.slice(1)}</span>;

function Leaves({ me }: { me: Me }) {
  const [list, setList] = useState<Leave[] | null>(null);
  const [err, setErr] = useState(''); const [msg, setMsg] = useState('');
  const load = useCallback(() => api<Leave[]>('/api/leaves').then(setList).catch((e) => setErr(e.message)), []);
  useEffect(() => void load(), [load]);
  const isStudent = can(me, 'leave.apply') && me.user.role === 'student';
  const isParent = me.user.role === 'parent' && can(me, 'leave.approve');
  const [rejecting, setRejecting] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const decide = async (l: Leave, decision: 'approved' | 'rejected' | 'cancelled') => {
    try { await post(`/api/leaves/${l.id}`, { decision, note: decision === 'rejected' ? note : '' }, 'PATCH'); setMsg(decision === 'cancelled' ? 'Request cancelled.' : `Leave ${decision}.`); setRejecting(null); setNote(''); load(); } catch (e) { setMsg(e instanceof Error ? e.message : 'Could not update'); }
  };
  const pending = (list || []).filter((l) => l.status === 'pending');
  const rest = (list || []).filter((l) => l.status !== 'pending');
  return (
    <>
      <div className="pagehead"><div><h1 className="display">Leave</h1><p>{isStudent ? 'Apply for leave. Your parent approves it, then your teachers see it.' : isParent ? 'Approve or reject leave your child has asked for.' : 'Approved and pending leave across all students.'}</p></div></div>
      {msg && <p className="msg msg--ok" role="status">{msg}</p>}
      {err && <p className="msg msg--err">{err}</p>}
      {isStudent && <ApplyLeave me={me} onDone={(m) => { setMsg(m); load(); }} />}
      {!list && !err && <p className="muted">Loading…</p>}
      {list && list.length === 0 && <Empty><p>{isParent ? 'No leave requests from your children yet.' : 'No leave requests yet.'}</p></Empty>}
      {pending.length > 0 && (
        <div className="panel glass">
          <h2>{isParent ? 'Waiting for your decision' : 'Pending'} ({pending.length})</h2>
          <ul className="work">{pending.map((l) => (
            <li key={l.id}>
              <div><strong>{!isStudent && `${l.student_name} · `}{fmtRange(l.start_date, l.end_date)}</strong><small>{l.reason}{l.course_name ? ` · ${l.course_name}` : ' · all classes'}</small></div>
              <div className="actions">
                {isParent && rejecting !== l.id && <><button className="btn btn--sm" onClick={() => decide(l, 'approved')}>Approve</button><button className="btn btn--danger btn--sm" onClick={() => { setRejecting(l.id); setNote(''); }}>Reject</button></>}
                {isParent && rejecting === l.id && <div className="inline"><input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reason (optional)" maxLength={300} style={{ minHeight: 40 }} /><button className="btn btn--danger btn--sm" onClick={() => decide(l, 'rejected')}>Reject</button><button className="btn btn--ghost btn--sm" onClick={() => setRejecting(null)}>Back</button></div>}
                {isStudent && <><LeaveChip s={l.status} /><button className="btn btn--ghost btn--sm" onClick={() => decide(l, 'cancelled')}>Cancel</button></>}
                {!isParent && !isStudent && <LeaveChip s={l.status} />}
              </div>
            </li>
          ))}</ul>
        </div>
      )}
      {rest.length > 0 && (
        <div className="panel glass">
          <h2>{isParent || isStudent ? 'History' : 'Approved'}</h2>
          <ul className="work">{rest.map((l) => (
            <li key={l.id}>
              <div><strong>{!isStudent && `${l.student_name} · `}{fmtRange(l.start_date, l.end_date)}</strong><small>{l.reason}{l.course_name ? ` · ${l.course_name}` : ''}{l.decided_by_name ? ` · ${l.status} by ${l.decided_by_name}` : ''}{l.parent_note ? ` · "${l.parent_note}"` : ''}</small></div>
              <LeaveChip s={l.status} />
            </li>
          ))}</ul>
        </div>
      )}
    </>
  );
}

function ApplyLeave({ me, onDone }: { me: Me; onDone: (m: string) => void }) {
  const [courses, setCourses] = useState<GCourse[]>([]);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  useEffect(() => { if (me.classroom.connected) api<GCourse[]>('/api/classroom/courses').then(setCourses).catch(() => {}); }, [me.classroom.connected]);
  const noParent = me.parents.length === 0;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget; const data = Object.fromEntries(new FormData(f)) as Record<string, string>;
    const course = courses.find((c) => c.id === data.course_id);
    setBusy(true); setErr('');
    try { await post('/api/leaves', { ...data, course_name: course?.name || '' }); f.reset(); onDone(`Leave requested. ${me.parents.map((p) => p.name.split(' ')[0]).join(' or ')} will approve it.`); }
    catch (x) { setErr(x instanceof Error ? x.message : 'Could not apply'); }
    setBusy(false);
  }
  return (
    <form className="panel glass form" onSubmit={submit}>
      <div className="panel__head"><h2>Apply for leave</h2>{!noParent && can(me, 'tools.gmail') && <a className="btn btn--ghost btn--sm" href={gmail(me.parents.map((p) => p.email), 'Leave request on the Raghvyon portal', 'I have asked for leave on the Raghvyon Academy portal. Please approve it at https://www.raghvyon.co.in/portal')} target="_blank" rel="noreferrer">Tell my parent on Gmail</a>}</div>
      {noParent && <p className="msg msg--err">Your parent is not linked yet, so nobody can approve leave. Ask the academy to link them.</p>}
      <div className="row">
        <label className="field"><span>From</span><input name="start_date" type="date" required defaultValue={todayIST()} /></label>
        <label className="field"><span>To</span><input name="end_date" type="date" required defaultValue={todayIST()} /></label>
      </div>
      <label className="field"><span>Class</span><select name="course_id" defaultValue=""><option value="">All classes</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label className="field"><span>Reason</span><textarea name="reason" required minLength={3} maxLength={500} placeholder="Family function in Jaipur, back on Monday." /></label>
      {err && <p className="msg msg--err" role="alert">{err}</p>}
      <button className="btn" disabled={busy || noParent}>{busy ? 'Sending…' : 'Send to parent for approval'}</button>
    </form>
  );
}

/* ---------- root ---------- */
const navFor = (me: Me): NavItem[] => {
  const items: NavItem[] = [];
  if (can(me, 'classroom.view') && me.user.role !== 'teacher' && me.user.role !== 'admin') items.push({ id: 'home', label: me.user.role === 'parent' ? "My child's classes" : 'My classes', icon: I.book });
  if (can(me, 'classroom.manage')) items.push({ id: 'teach', label: 'Teaching', icon: I.book });
  if (can(me, 'calendar.view')) items.push({ id: 'schedule', label: 'Schedule', icon: I.cal });
  if (can(me, 'attendance.mark')) items.push({ id: 'mark', label: 'Attendance', icon: I.check });
  else if (can(me, 'attendance.view')) items.push({ id: 'attendance', label: 'Attendance', icon: I.check });
  if (can(me, 'leave.apply') || can(me, 'leave.approve') || can(me, 'leave.view')) items.push({ id: 'leave', label: 'Leave', icon: I.leave });
  if (can(me, 'desk.demos') || can(me, 'desk.people')) items.unshift({ id: 'desk', label: 'Academy desk', icon: I.inbox });
  if (me.user.role !== 'teacher') items.push({ id: 'learn', label: 'My learning', icon: I.play });
  if (can(me, 'lms.manage')) items.push({ id: 'builder', label: 'Course builder', icon: I.play });
  if (can(me, 'resources.view')) items.push({ id: 'resources', label: 'Resources', icon: I.lib });
  if (can(me, 'notes.write')) items.push({ id: 'notes', label: 'Progress notes', icon: I.note });
  else if (can(me, 'notes.view')) items.push({ id: 'notes', label: 'Progress', icon: I.note });
  if (can(me, 'desk.fees') || can(me, 'fees.view')) items.push({ id: 'fees', label: 'Fees', icon: I.rupee });
  if (me.user.role === 'admin') items.push({ id: 'perms', label: 'Permissions', icon: I.lock });
  if (items.length === 0) items.push({ id: 'home', label: 'Home', icon: I.home });
  items.push({ id: 'account', label: 'My account', icon: I.user });
  return items;
};

export default function Portal() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [courses, setCourses] = useState<Course[]>(FALLBACK_COURSES);
  const [tick, setTick] = useState(0); // a nav tap on the current section returns to its start
  const [view, setView] = useState(() => (/[?&](buy|paid)=/.test(location.search) ? 'learn' : ''));
  const load = useCallback(() => api<Me>('/api/me').then(setMe).catch(() => setMe(null)), []);
  useEffect(() => {
    document.title = 'Portal — Raghvyon Academy';
    void load();
    api<Course[]>('/api/courses').then((c) => c.length && setCourses(c)).catch(() => {});
  }, [load]);
  const items = me ? navFor(me) : [];
  useEffect(() => { if (me && (!view || !items.some((i) => i.id === view))) setView(items[0]?.id || 'home'); }, [me, view, items]);
  const signOut = async () => { await post('/api/auth/logout', {}).catch(() => {}); setMe(null); history.replaceState(null, '', '/portal'); };

  if (me === undefined) return <div className="main"><p className="muted">Loading…</p></div>;
  if (me === null) return <SignIn onDone={load} />;
  const role = me.user.role;
  if (me.user.must_reset) return <ForceReset me={me} onDone={load} onSignOut={signOut} />;
  return (
    <Shell me={me} items={items} view={view} setView={(v) => { setView(v); setTick((t) => t + 1); }} onSignOut={signOut}>
      {view === 'home' && role === 'parent' && <ParentHome me={me} />}
      {view === 'home' && role !== 'parent' && <StudentHome me={me} reloadMe={load} courses={courses} />}
      {view === 'teach' && <TeacherHome me={me} />}
      {view === 'schedule' && <Schedule me={me} />}
      {view === 'mark' && <MarkAttendance me={me} />}
      {view === 'attendance' && <AttendanceView me={me} />}
      {view === 'leave' && <Leaves me={me} />}
      {view === 'desk' && <AdminDesk me={me} />}
      {view === 'perms' && <Permissions me={me} />}
      {view === 'fees' && <Fees me={me} />}
      {view === 'notes' && <Notes me={me} />}
      {view === 'account' && <Account me={me} />}
      {view === 'resources' && <Resources key={tick} me={me} />}
      {view === 'learn' && <Learn key={tick} me={me} />}
      {view === 'builder' && <CourseBuilder key={tick} />}
    </Shell>
  );
}


/* ---------- passwords ---------- */
function PasswordForm({ needsCurrent, onDone, submitLabel }: { needsCurrent: boolean; onDone: () => void; submitLabel: string }) {
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setErr(''); setOk('');
    if (d.next !== d.again) return setErr('The two new passwords do not match.');
    setBusy(true);
    try { await post('/api/auth/password', { current: d.current || undefined, next: d.next }); form.reset(); setOk('Password changed.'); onDone(); }
    catch (x) { setErr(x instanceof Error ? x.message : 'Could not change the password'); }
    setBusy(false);
  }
  return (
    <form className="panel glass form" onSubmit={submit}>
      {needsCurrent && <label className="field"><span>Current or temporary password</span><input name="current" type="password" required autoComplete="current-password" /></label>}
      <label className="field"><span>New password</span><input name="next" type="password" required minLength={8} maxLength={200} autoComplete="new-password" placeholder="At least 8 characters" /></label>
      <label className="field"><span>New password again</span><input name="again" type="password" required minLength={8} maxLength={200} autoComplete="new-password" /></label>
      {err && <p className="msg msg--err" role="alert">{err}</p>}
      {ok && <p className="msg msg--ok" role="status">{ok}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
    </form>
  );
}

function ForceReset({ me, onDone, onSignOut }: { me: Me; onDone: () => void; onSignOut: () => void }) {
  return (
    <div className="signin">
      <div className="signin__copy">
        <Wordmark />
        <h1 className="display">Set your own password</h1>
        <p className="lead">Welcome, {me.user.name}. You signed in with a temporary password for {me.user.email}. Choose your own before you continue.</p>
        <PasswordForm needsCurrent onDone={onDone} submitLabel="Save and continue" />
        <button className="btn btn--ghost btn--sm" style={{ marginTop: 12 }} onClick={onSignOut}>Sign out</button>
      </div>
    </div>
  );
}

function Account({ me }: { me: Me }) {
  return (
    <>
      <div className="pagehead"><div><h1 className="display">My account</h1><p>{me.user.name} · {me.user.email} · {ROLE_LABEL[me.user.role]}{me.superAdmin ? ' (super admin)' : ''}</p></div></div>
      <div className="split">
        <div><h2 style={{ marginBottom: 12 }}>Change password</h2><PasswordForm needsCurrent onDone={() => {}} submitLabel="Change password" /></div>
        <div className="panel glass"><h2>Google sign-in</h2><p className="muted">If you signed up with Google, you can also set a password here to sign in with email. Leave the current password empty in that case.</p></div>
      </div>
    </>
  );
}

/* ---------- accounts made by the academy ---------- */
const Temp = ({ email, password }: { email: string; password: string }) => (
  <p className="msg msg--ok" role="status">Account ready. Share these once: <strong>{email}</strong> · temporary password <code>{password}</code>. They will be asked to set their own at first sign-in.</p>
);

function NewAccount({ me, onDone }: { me: Me; onDone: () => void }) {
  const [res, setRes] = useState<{ email: string; password: string } | null>(null);
  const [err, setErr] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setErr(''); setRes(null);
    try { setRes(await post<{ email: string; password: string }>('/api/admin/accounts', Object.fromEntries(new FormData(form)))); form.reset(); onDone(); }
    catch (x) { setErr(x instanceof Error ? x.message : 'Could not create the account'); }
  }
  return (
    <form className="panel glass form" onSubmit={submit} style={{ marginBottom: 16 }}>
      <div className="panel__head"><h2>Create an account</h2></div>
      <p className="tiny">For students, parents or teachers who do not use Google. A temporary password is made for you to share.</p>
      <div className="row">
        <label className="field"><span>Name</span><input name="name" required minLength={2} maxLength={80} /></label>
        <label className="field"><span>Email</span><input name="email" type="email" required maxLength={120} /></label>
      </div>
      <div className="row">
        <label className="field"><span>Role</span><select name="role" defaultValue="student">{(Object.keys(ROLE_LABEL) as Role[]).filter((r) => r !== 'admin' || me.superAdmin).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></label>
        <label className="field"><span>Grade (students)</span><input name="grade" maxLength={40} placeholder="Grade 7" /></label>
      </div>
      {err && <p className="msg msg--err" role="alert">{err}</p>}
      {res && <Temp {...res} />}
      <button className="btn">Create account</button>
    </form>
  );
}

function ResetPassword({ person }: { person: Person }) {
  const [res, setRes] = useState<{ email: string; password: string } | null>(null);
  const [err, setErr] = useState('');
  if (res) return <small>Temp: <code>{res.password}</code></small>;
  return (
    <>
      <button className="btn btn--ghost btn--sm" onClick={() => { if (confirm(`Give ${person.name} a new temporary password? Their current password stops working.`)) post<{ email: string; password: string }>(`/api/admin/accounts/${person.id}/reset`, {}).then(setRes).catch((e) => setErr(e.message)); }}>Reset</button>
      {err && <small className="msg--err">{err}</small>}
    </>
  );
}

/* ---------- courses editor ---------- */
type EditCourse = Course & { active: number; sort: number };
function CourseEditor() {
  const [list, setList] = useState<EditCourse[] | null>(null);
  const [edit, setEdit] = useState<EditCourse | 'new' | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => api<EditCourse[]>('/api/admin/courses').then(setList).catch((e) => setErr(e.message)), []);
  useEffect(() => void load(), [load]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const lines = (v: string) => v.split('\n').map((x) => x.trim()).filter(Boolean);
    try {
      await post('/api/admin/courses', {
        id: edit && edit !== 'new' ? edit.id : undefined, title: d.title, subject: d.subject, description: d.description, grade_level: d.grade_level,
        duration: d.duration, fee: d.fee, highlights: lines(d.highlights), syllabus: lines(d.syllabus), active: d.active === 'on', sort: Number(d.sort) || 0,
      });
      setEdit(null); setErr(''); load();
    } catch (x) { setErr(x instanceof Error ? x.message : 'Could not save'); }
  }
  if (!list) return <p className="muted">{err || 'Loading…'}</p>;
  const c = edit && edit !== 'new' ? edit : null;
  return (
    <div className="split">
      <div className="panel glass">
        <div className="panel__head"><h2>Courses on the website</h2><button className="btn btn--sm" onClick={() => setEdit('new')}>Add course</button></div>
        <ul className="work">{list.map((x) => (
          <li key={x.id}><div><strong>{x.subject}</strong><small>{x.grade_level} · {x.active ? 'shown' : 'hidden'}</small></div><button className="btn btn--ghost btn--sm" onClick={() => setEdit(x)}>Edit</button></li>
        ))}</ul>
      </div>
      {edit && (
        <form key={c?.id || 'new'} className="panel glass form" onSubmit={submit}>
          <h2>{c ? `Edit ${c.subject}` : 'New course'}</h2>
          <div className="row">
            <label className="field"><span>Subject</span><input name="subject" required defaultValue={c?.subject} placeholder="Mathematics" /></label>
            <label className="field"><span>Classes</span><input name="grade_level" required defaultValue={c?.grade_level} placeholder="Grade 6 to Grade 10" /></label>
          </div>
          <label className="field"><span>Title</span><input name="title" required defaultValue={c?.title} /></label>
          <label className="field"><span>Description</span><textarea name="description" required defaultValue={c?.description} /></label>
          <div className="row">
            <label className="field"><span>Duration</span><input name="duration" required defaultValue={c?.duration || 'Flexible'} /></label>
            <label className="field"><span>Fee text</span><input name="fee" required defaultValue={c?.fee || 'On consultation'} /></label>
          </div>
          <label className="field"><span>Highlights, one per line</span><textarea name="highlights" defaultValue={c?.highlights.join('\n')} /></label>
          <label className="field"><span>Syllabus, one per line</span><textarea name="syllabus" defaultValue={c?.syllabus.join('\n')} /></label>
          <div className="row">
            <label className="field"><span>Order</span><input name="sort" type="number" min={0} max={999} defaultValue={c?.sort ?? list.length + 1} /></label>
            <label className="field"><span>Show on website</span><input name="active" type="checkbox" defaultChecked={c ? !!c.active : true} /></label>
          </div>
          {err && <p className="msg msg--err" role="alert">{err}</p>}
          <div className="row"><button className="btn">Save course</button><button type="button" className="btn btn--ghost" onClick={() => setEdit(null)}>Cancel</button></div>
        </form>
      )}
    </div>
  );
}

/* ---------- fees ---------- */
type Invoice = { id: number; student_user_id: number; student_name: string; title: string; amount_paise: number; due_date: string; status: 'due' | 'paid'; paid_at: string | null; note: string | null };
const rupees = (p: number) => `₹${(p / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
function Fees({ me }: { me: Me }) {
  const desk = can(me, 'desk.fees');
  const [list, setList] = useState<Invoice[] | null>(null);
  const [students, setStudents] = useState<Person[]>([]);
  const [err, setErr] = useState('');
  const load = useCallback(() => api<Invoice[]>('/api/fees').then(setList).catch((e) => setErr(e.message)), []);
  useEffect(() => {
    void load();
    if (desk) api<{ people: Person[] }>('/api/admin').then((d) => setStudents(d.people.filter((p) => p.role === 'student'))).catch(() => {});
  }, [load, desk]);
  const change = (id: number, status: string) => post(`/api/admin/fees/${id}`, { status }, 'PATCH').then(load).catch((e) => setErr(e.message));
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    try { await post('/api/admin/fees', { student_user_id: Number(d.student), title: d.title, amount: Number(d.amount), due_date: d.due_date, note: d.note || undefined }); form.reset(); setErr(''); load(); }
    catch (x) { setErr(x instanceof Error ? x.message : 'Could not create'); }
  }
  if (!list) return <p className="muted">{err || 'Loading…'}</p>;
  const due = list.filter((f) => f.status === 'due').reduce((a, f) => a + f.amount_paise, 0);
  return (
    <>
      <div className="pagehead"><div><h1 className="display">Fees</h1><p>{due ? `${rupees(due)} due${desk ? ' across all students' : ''}.` : 'Nothing due right now.'}</p></div></div>
      {err && <p className="msg msg--err" role="alert">{err}</p>}
      {desk && (
        <form className="panel glass form" onSubmit={create} style={{ marginBottom: 16 }}>
          <h2>New fee invoice</h2>
          <div className="row">
            <label className="field"><span>Student</span><select name="student" required defaultValue=""><option value="">Choose a student</option>{students.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.email}</option>)}</select></label>
            <label className="field"><span>For</span><input name="title" required maxLength={120} placeholder="Maths, January 2027" /></label>
          </div>
          <div className="row">
            <label className="field"><span>Amount (₹)</span><input name="amount" type="number" min={1} step="0.01" required /></label>
            <label className="field"><span>Due date</span><input name="due_date" type="date" required defaultValue={todayIST()} /></label>
          </div>
          <label className="field"><span>Note (optional)</span><input name="note" maxLength={300} placeholder="UPI to the academy number, or cash at the centre" /></label>
          <button className="btn">Create invoice</button>
        </form>
      )}
      {list.length === 0 ? <Empty><p>No fee invoices yet.</p></Empty> : (
        <div className="tablewrap glass"><table className="table">
          <thead><tr>{me.user.role !== 'student' && <th>Student</th>}<th>For</th><th>Amount</th><th>Due</th><th>Status</th>{desk && <th />}</tr></thead>
          <tbody>{list.map((f) => (
            <tr key={f.id}>
              {me.user.role !== 'student' && <td>{f.student_name}</td>}
              <td>{f.title}{f.note && <small className="muted" style={{ display: 'block' }}>{f.note}</small>}</td>
              <td className="num">{rupees(f.amount_paise)}</td>
              <td className="num">{fmtDate(f.due_date, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
              <td>{f.status === 'paid' ? <span className="chip chip--ok">Paid {f.paid_at ? fmtDate(f.paid_at.replace(' ', 'T')) : ''}</span> : <span className="chip chip--warn">Due</span>}</td>
              {desk && <td>{f.status === 'due'
                ? <><button className="btn btn--sm" onClick={() => change(f.id, 'paid')}>Mark paid</button> <button className="btn btn--ghost btn--sm" onClick={() => confirm('Delete this invoice?') && change(f.id, 'delete')}>Delete</button></>
                : <button className="btn btn--ghost btn--sm" onClick={() => change(f.id, 'due')}>Undo</button>}</td>}
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}

/* ---------- progress notes ---------- */
type Note = { id: number; student_user_id: number; student_name: string; author_name: string | null; body: string; created_at: string };
function Notes({ me }: { me: Me }) {
  const write = can(me, 'notes.write');
  const [list, setList] = useState<Note[] | null>(null);
  const [students, setStudents] = useState<Person[]>([]);
  const [who, setWho] = useState('');
  const [err, setErr] = useState('');
  const load = useCallback(() => api<Note[]>(`/api/notes${who ? `?student=${who}` : ''}`).then(setList).catch((e) => setErr(e.message)), [who]);
  useEffect(() => void load(), [load]);
  useEffect(() => {
    if (write) api<{ people: Person[] }>('/api/admin').then((d) => setStudents(d.people.filter((p) => p.role === 'student'))).catch(() => {});
  }, [write]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    try { await post('/api/notes', { student_user_id: Number(d.student), body: d.body }); form.reset(); setErr(''); load(); }
    catch (x) { setErr(x instanceof Error ? x.message : 'Could not save'); }
  }
  return (
    <>
      <div className="pagehead"><div><h1 className="display">{write ? 'Progress notes' : 'Progress'}</h1><p>{write ? 'Short notes after class: what went right and one thing to fix. Students and their parents see them.' : 'Notes from the mentor after class.'}</p></div></div>
      {err && <p className="msg msg--err" role="alert">{err}</p>}
      {write && (
        <form className="panel glass form" onSubmit={submit} style={{ marginBottom: 16 }}>
          <label className="field"><span>Student</span><select name="student" required value={who} onChange={(e) => setWho(e.target.value)}><option value="">Choose a student</option>{students.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.email}</option>)}</select></label>
          <label className="field"><span>Note</span><textarea name="body" required minLength={3} maxLength={2000} placeholder="Solved all four area problems on her own. Next: check units before writing the answer." /></label>
          <button className="btn">Save note</button>
        </form>
      )}
      {!list ? <p className="muted">Loading…</p> : list.length === 0 ? <Empty><p>No notes yet.</p></Empty> : (
        <ul className="work panel glass">{list.map((n) => (
          <li key={n.id}><div><strong>{n.student_name}</strong><small>{fmtDate(n.created_at.replace(' ', 'T'), { day: 'numeric', month: 'short', year: 'numeric' })}{n.author_name ? ` · ${n.author_name}` : ''}</small><p style={{ marginTop: 6 }}>{n.body}</p></div></li>
        ))}</ul>
      )}
    </>
  );
}


/* ---------- resources center ---------- */
type ResItem = { id: number; grade: number; subject: string; book: string; chapter: number; title: string; published: number };
type ResFull = ResItem & { body: string };

/** Small Markdown renderer for chapter notes: headings, lists, tables, quotes, bold, italics and code. */
function inline(t: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(t.slice(last, m.index));
    const x = m[0];
    out.push(x.startsWith('**') ? <strong key={k++}>{x.slice(2, -2)}</strong> : x.startsWith('`') ? <code key={k++}>{x.slice(1, -1)}</code> : <em key={k++}>{x.slice(1, -1)}</em>);
    last = m.index + x.length;
  }
  if (last < t.length) out.push(t.slice(last));
  return out;
}
function Md({ text }: { text: string }) {
  const lines = text.split('\n');
  const out: ReactNode[] = [];
  let i = 0, k = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    const h = /^(#{1,3}) (.*)/.exec(l);
    if (h) { const T = (`h${h[1].length + 1}`) as 'h2' | 'h3' | 'h4'; out.push(<T key={k++}>{inline(h[2])}</T>); i++; continue; }
    if (l.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) { if (!/^\|[\s|:-]+\|$/.test(lines[i].trim())) rows.push(lines[i].trim().slice(1, -1).split('|').map((c) => c.trim())); i++; }
      const [head, ...body] = rows;
      out.push(<div className="md__table" key={k++}><table className="table"><thead><tr>{head.map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead><tbody>{body.map((r, j) => <tr key={j}>{r.map((c, n) => <td key={n}>{inline(c)}</td>)}</tr>)}</tbody></table></div>);
      continue;
    }
    if (/^\s*([-*]|\d+\.) /.test(l)) {
      const ordered = /^\s*\d+\. /.test(l);
      const items: ReactNode[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.) /.test(lines[i])) {
        const nested = /^\s{2,}/.test(lines[i]);
        items.push(<li key={i} className={nested ? 'md__sub' : ''}>{inline(lines[i].replace(/^\s*([-*]|\d+\.) /, ''))}</li>);
        i++;
      }
      out.push(ordered ? <ol key={k++}>{items}</ol> : <ul key={k++}>{items}</ul>);
      continue;
    }
    if (l.startsWith('> ')) {
      const q: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) q.push(lines[i++].slice(2));
      const t = q.join(' ');
      out.push(/^\*\*Answers:\*\*/.test(t)
        ? <details className="md__answers" key={k++}><summary>Show answers</summary><p>{inline(t.replace(/^\*\*Answers:\*\*\s*/, ''))}</p></details>
        : <blockquote className="md__quote" key={k++}>{inline(t)}</blockquote>);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#|\||>|\s*([-*]|\d+\.) )/.test(lines[i])) para.push(lines[i++]);
    out.push(<p key={k++}>{inline(para.join(' '))}</p>);
  }
  return <div className="md">{out}</div>;
}

const SUBJECT_ICON: Record<string, string> = { Mathematics: '➗', Science: '🔬', English: '📖', Hindi: 'अ', 'Social Science': '🌏', History: '🏛', Geography: '🗺', 'Political Science': '⚖', Economics: '₹', Physics: '⚛', Chemistry: '⚗', Biology: '🧬', Accountancy: '📒', 'Business Studies': '💼', Sanskrit: 'ॐ', EVS: '🌱', 'Computer Science': '💻' };
const SUBJECT_TINT = ['#e7eeff', '#ffeede', '#e6f8ee', '#fff1c7', '#ffe6ee', '#e9f6ff', '#f0ecff'];

/** Resources: Class → Subject → Chapter → note, one tap at a time. */
function Resources({ me }: { me: Me }) {
  const manage = can(me, 'resources.manage');
  const [items, setItems] = useState<ResItem[] | null>(null);
  const [grade, setGrade] = useState<number | null>(null);
  const [subject, setSubject] = useState<string | null>(null);
  const [open, setOpen] = useState<ResFull | null>(null);
  const [edit, setEdit] = useState<ResFull | 'new' | null>(null);
  const [query, setQuery] = useState('');
  const [err, setErr] = useState('');
  const load = useCallback(() => { api<{ items: ResItem[] }>('/api/resources').then((d) => setItems(d.items)).catch((e) => setErr(e.message)); }, []);
  useEffect(() => void load(), [load]);
  const read = (id: number) => api<ResFull>(`/api/resources/${id}`).then((r) => { setOpen(r); setEdit(null); scrollTo({ top: 0 }); }).catch((e) => setErr(e.message));
  const go = (g: number | null, sub: string | null = null) => { setGrade(g); setSubject(sub); setOpen(null); setQuery(''); scrollTo({ top: 0 }); };

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      await post('/api/resources', { id: edit && edit !== 'new' ? edit.id : undefined, grade: Number(d.grade), subject: d.subject, book: d.book, chapter: Number(d.chapter) || 0, title: d.title, body: d.body, published: d.published === 'on' });
      setEdit(null); setOpen(null); setErr(''); load();
    } catch (x) { setErr(x instanceof Error ? x.message : 'Could not save'); }
  }

  const all = items || [];
  const inGrade = all.filter((x) => x.grade === grade);
  const inSubject = inGrade.filter((x) => x.subject === subject);

  const Crumbs = () => (
    <nav className="crumbs" aria-label="Where you are">
      <button onClick={() => go(null)}>Resources</button>
      {grade && <><span>›</span><button onClick={() => go(grade)}>Class {grade}</button></>}
      {subject && <><span>›</span><button onClick={() => go(grade, subject)}>{subject}</button></>}
      {open && <><span>›</span><span aria-current="page">{open.title}</span></>}
    </nav>
  );

  if (edit) {
    const r = edit === 'new' ? null : edit;
    return (
      <form className="panel glass form" onSubmit={save}>
        <div className="panel__head"><h2>{r ? 'Edit note' : 'New note'}</h2><button type="button" className="btn btn--ghost btn--sm" onClick={() => setEdit(null)}>Cancel</button></div>
        <div className="row">
          <label className="field"><span>Class</span><select name="grade" defaultValue={r?.grade ?? grade ?? 10}>{Array.from({ length: 12 }, (_, i) => i + 1).map((g) => <option key={g} value={g}>Class {g}</option>)}</select></label>
          <label className="field"><span>Subject</span><input name="subject" required defaultValue={r?.subject ?? subject ?? ''} placeholder="Mathematics" /></label>
        </div>
        <div className="row">
          <label className="field"><span>Book</span><input name="book" required defaultValue={r?.book} placeholder="NCERT Mathematics, Class 10" /></label>
          <label className="field"><span>Chapter no.</span><input name="chapter" type="number" min={0} max={99} defaultValue={r?.chapter ?? inSubject.length + 1} /></label>
        </div>
        <label className="field"><span>Title</span><input name="title" required defaultValue={r?.title} /></label>
        <label className="field"><span>Note (Markdown: ## heading, - list, **bold**, | table |, &gt; **Answers:** …)</span><textarea name="body" required defaultValue={r?.body} style={{ minHeight: 360, fontFamily: 'ui-monospace, monospace', fontSize: 14 }} /></label>
        <label className="field"><span>Visible to students</span><input name="published" type="checkbox" defaultChecked={r ? !!r.published : true} /></label>
        {err && <p className="msg msg--err" role="alert">{err}</p>}
        <div className="row">
          <button className="btn">Save note</button>
          {r && <button type="button" className="btn btn--danger" onClick={() => confirm('Delete this note?') && post(`/api/resources/${r.id}`, {}, 'DELETE').then(() => { setEdit(null); setOpen(null); load(); })}>Delete</button>}
        </div>
      </form>
    );
  }

  /* step 4: the note */
  if (open) {
    const siblings = all.filter((x) => x.grade === open.grade && x.subject === open.subject && x.book === open.book);
    const at = siblings.findIndex((x) => x.id === open.id);
    return (
      <>
        <Crumbs />
        <div className="pagehead">
          <div><h1 className="display">{open.title}</h1><p>Class {open.grade} · {open.subject}{open.chapter ? ` · Chapter ${open.chapter}` : ''}</p></div>
          <div className="actions">{manage && <button className="btn btn--ghost btn--sm" onClick={() => setEdit(open)}>Edit</button>}<button className="btn btn--ghost btn--sm" onClick={() => print()}>Print</button></div>
        </div>
        <article className="panel glass note-read"><Md text={open.body} /></article>
        <div className="actions" style={{ justifyContent: 'space-between' }}>
          {at > 0 ? <button className="btn btn--glass btn--sm" onClick={() => read(siblings[at - 1].id)}>← {siblings[at - 1].title}</button> : <span />}
          {at >= 0 && at < siblings.length - 1 ? <button className="btn btn--sm" onClick={() => read(siblings[at + 1].id)}>{siblings[at + 1].title} →</button> : <button className="btn btn--glass btn--sm" onClick={() => go(open.grade, open.subject)}>All chapters</button>}
        </div>
      </>
    );
  }

  if (!items) return <p className="muted">{err || 'Loading…'}</p>;

  /* step 1: class */
  if (!grade) {
    const count = (g: number) => all.filter((x) => x.grade === g).length;
    return (
      <>
        <div className="pagehead">
          <div><h1 className="display">Resources Center</h1><p>Choose your class for NCERT books and Raghvyon chapter notes.</p></div>
          {manage && <button className="btn btn--sm" onClick={() => setEdit('new')}>Add note</button>}
        </div>
        {err && <p className="msg msg--err" role="alert">{err}</p>}
        <div className="pick pick--class">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => {
            const n = count(g);
            return (
              <button key={g} className="pick__btn" onClick={() => go(g)}>
                <span className="pick__big">{g}</span>
                <span className="pick__label">Class {g}</span>
                <small>{n ? `${n} notes · NCERT books` : 'NCERT books'}</small>
              </button>
            );
          })}
        </div>
      </>
    );
  }

  /* step 2: subject */
  if (!subject) {
    const subjects = Array.from(new Set(inGrade.map((x) => x.subject)));
    return (
      <>
        <Crumbs />
        <div className="pagehead">
          <div><h1 className="display">Class {grade}</h1><p>Choose a subject.</p></div>
          {manage && <button className="btn btn--sm" onClick={() => setEdit('new')}>Add note</button>}
        </div>
        {subjects.length === 0 ? <p className="muted">Raghvyon chapter notes for Class {grade} are coming soon. Start with the NCERT books below.</p> : (
          <div className="pick pick--subject">
            {subjects.map((sub, i) => (
              <button key={sub} className="pick__btn" style={{ '--tint': SUBJECT_TINT[i % SUBJECT_TINT.length] } as CSSProperties} onClick={() => go(grade, sub)}>
                <span className="pick__icon" aria-hidden="true">{SUBJECT_ICON[sub] || sub[0]}</span>
                <span className="pick__label">{sub}</span>
                <small>{inGrade.filter((x) => x.subject === sub).length} chapters</small>
              </button>
            ))}
          </div>
        )}
        <BookShelf grade={grade} />
      </>
    );
  }

  /* step 3: chapter */
  const shown = inSubject.filter((x) => !query || x.title.toLowerCase().includes(query.toLowerCase()));
  const books = Array.from(new Set(shown.map((x) => x.book)));
  return (
    <>
      <Crumbs />
      <div className="pagehead">
        <div><h1 className="display">{subject}</h1><p>Class {grade} · choose a chapter.</p></div>
        <div className="actions">
          <input className="input" type="search" placeholder="Search chapters" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search chapters" style={{ maxWidth: 240, minHeight: 42 }} />
          {manage && <button className="btn btn--sm" onClick={() => setEdit('new')}>Add note</button>}
        </div>
      </div>
      {books.map((b) => (
        <section key={b}>
          {books.length > 1 && <h2 className="pick__book">{b}</h2>}
          <div className="pick pick--chapter">
            {shown.filter((x) => x.book === b).map((x) => (
              <button key={x.id} className="pick__btn" onClick={() => read(x.id)}>
                <span className="pick__num">{x.chapter || '•'}</span>
                <span className="pick__label">{x.title}</span>
                {!x.published && <span className="chip chip--warn">Hidden</span>}
              </button>
            ))}
          </div>
        </section>
      ))}
      {books.length === 0 && <Empty><p>No chapters match.</p></Empty>}
      <BookShelf grade={grade} subject={subject} />
    </>
  );
}

/** NCERT textbooks for a class (or one subject). NCERT does not allow other sites to host its PDFs, so we send students to NCERT's own free download page. */
function BookShelf({ grade, subject }: { grade: number; subject?: string }) {
  const shelf = (NCERT_BOOKS[grade] || []).filter(([sub]) => !subject || sub === subject);
  if (!shelf.length) return null;
  return (
    <section className="panel glass books">
      <div className="panel__head">
        <div><h2>NCERT books{subject ? `: ${subject}` : ''} · Class {grade}</h2><p className="tiny">Free from NCERT, the official source. Choose Class {grade}, the subject and the book on the NCERT page, then download the whole book or one chapter.</p></div>
        <a className="btn btn--sm" href={NCERT_URL} target="_blank" rel="noreferrer">Open NCERT books <Icon d={I.ext} /></a>
      </div>
      {NEW_BOOKS.has(grade) && <p className="msg">Class {grade} has new NCERT books under the new curriculum. If your book has a different name, check with your teacher.</p>}
      <ul className="books__list">
        {shelf.map(([sub, titles]) => (
          <li key={sub}>
            <span className="pick__icon" aria-hidden="true">{SUBJECT_ICON[sub] || sub[0]}</span>
            <div><strong>{sub}</strong><span>{titles.join(' · ')}</span></div>
          </li>
        ))}
      </ul>
      <p className="tiny">On a phone? The free <a href={EPATHSHALA_URL} target="_blank" rel="noreferrer">ePathshala</a> app from NCERT has the same books to read offline.</p>
    </section>
  );
}

/* ---------- online learning (courses + test series) ---------- */
type LCourse = { id: number; slug: string; kind: 'course' | 'tests'; title: string; tagline: string; description: string; grade: string; subject: string; price_paise: number; mrp_paise: number; validity_days: number; cover_url: string | null };
type LCat = LCourse & { lessons: number; tests: number };
type LMine = LCourse & { total: number; done: number; expires_at: string | null };
type LOutline = { id: number; kind: 'video' | 'note' | 'test'; title: string; duration_min: number; free_preview: boolean };
type LDetail = { course: LCourse & { published: boolean }; items: LOutline[]; owned: boolean; manager: boolean; done: number[]; expires_at: string | null };
type LItem = LOutline & { course_id: number; video_url: string | null; body: string | null; questions?: number; attempts?: { id: number; score: number; total: number; submitted_at: string }[] };
type LReview = { id: number; item_id: number; score: number; total: number; questions: { id: number; prompt: string; options: string[]; answer: number; chosen: number | null; explanation: string | null }[] };

const KIND_ICON: Record<LOutline['kind'], string> = {
  video: 'M5 3l14 9-14 9V3z',
  note: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
  test: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
};
const KIND_LABEL = { video: 'Video', note: 'Notes', test: 'Test' };
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const price = (c: Pick<LCourse, 'price_paise'>) => (c.price_paise ? rupees(c.price_paise) : 'Free');

/** YouTube / Vimeo links become privacy-friendly embeds; anything else plays as a plain video file. */
function Video({ url, title }: { url: string; title: string }) {
  let src = '';
  try {
    const u = new URL(url);
    const yt = u.hostname.includes('youtu.be') ? u.pathname.slice(1) : u.hostname.includes('youtube') ? u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).pop() : '';
    if (yt) src = `https://www.youtube-nocookie.com/embed/${yt}?rel=0&modestbranding=1`;
    else if (u.hostname.includes('vimeo.com')) src = `https://player.vimeo.com/video/${u.pathname.split('/').filter(Boolean).pop()}`;
  } catch { /* not a URL: shown as a file below */ }
  return (
    <div className="vframe">
      {src ? <iframe src={src} title={title} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen /> : <video src={url} controls controlsList="nodownload" playsInline />}
    </div>
  );
}

const Cover = ({ c }: { c: Pick<LCourse, 'cover_url' | 'subject' | 'kind' | 'grade'> }) => (
  <div className={`lcover lcover--${c.kind}`}>
    {c.cover_url ? <img src={c.cover_url} alt="" loading="lazy" /> : <span aria-hidden="true"><Icon d={c.kind === 'tests' ? KIND_ICON.test : I.play} /></span>}
    <em>{c.kind === 'tests' ? 'Test series' : 'Course'}{c.grade ? ` · ${c.grade}` : ''}</em>
  </div>
);

async function buy(c: Pick<LCourse, 'id'>, onOwned: () => void, setErr: (s: string) => void) {
  try {
    const r = await post<{ owned?: boolean; url?: string }>('/api/lms/checkout', { course_id: c.id });
    if (r.owned) onOwned();
    else if (r.url) location.href = r.url;
  } catch (x) { setErr(x instanceof Error ? x.message : 'Could not start the payment'); }
}

function Learn({ me }: { me: Me }) {
  const [mine, setMine] = useState<LMine[] | null>(null);
  const [cat, setCat] = useState<LCat[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const load = useCallback(() => {
    api<LMine[]>('/api/lms/mine').then(setMine).catch((e) => setErr(e.message));
    api<LCat[]>('/api/lms/catalog').then(setCat).catch(() => {});
  }, []);
  useEffect(() => {
    void load();
    const p = new URLSearchParams(location.search);
    const paid = p.get('paid'), want = p.get('buy');
    if (paid || want) history.replaceState(null, '', '/portal');
    if (paid) post<{ paid: boolean; slug: string; title: string }>(`/api/lms/orders/${encodeURIComponent(paid)}/verify`, {})
      .then((r) => { if (r.paid) { setMsg(`Payment received. ${r.title} is now open for you.`); setOpen(r.slug); load(); } else setErr('We have not received this payment yet. If money left your account, it usually shows here within a few minutes. Refresh this page, or WhatsApp the academy.'); })
      .catch((e) => setErr(e.message));
    else if (want) setOpen(want);
  }, [load]);

  if (open) return <CoursePlayer slug={open} me={me} onBack={() => { setOpen(null); load(); }} flash={msg} />;
  if (!mine) return <p className="muted">{err || 'Loading…'}</p>;
  const ownedIds = new Set(mine.map((c) => c.id));
  const explore = cat.filter((c) => !ownedIds.has(c.id));
  return (
    <>
      <div className="pagehead"><div><h1 className="display">My learning</h1><p>Recorded classes, chapter notes and timed tests from Raghvyon teachers. Learn at your own pace.</p></div></div>
      {msg && <p className="msg msg--ok">{msg}</p>}
      {err && <p className="msg msg--err" role="alert">{err}</p>}
      {mine.length > 0 && (
        <section className="lsec">
          <h2>Continue learning</h2>
          <div className="lgrid">{mine.map((c) => {
            const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
            return (
              <button key={c.id} className="lcard glass" onClick={() => setOpen(c.slug)}>
                <Cover c={c} />
                <div className="lcard__body">
                  <strong>{c.title}</strong>
                  <div className="lprog" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress"><i style={{ width: `${pct}%` }} /></div>
                  <small>{c.done} of {c.total} done{c.expires_at ? ` · access till ${fmtDate(c.expires_at, { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}</small>
                </div>
              </button>
            );
          })}</div>
        </section>
      )}
      <section className="lsec">
        <h2>{mine.length ? 'More from Raghvyon' : 'Courses and test series'}</h2>
        {explore.length === 0 ? <Empty><p>{cat.length ? 'You have every course we offer right now.' : 'Online courses and test series are coming soon. Your teachers are recording them.'}</p></Empty> : (
          <div className="lgrid">{explore.map((c) => (
            <article key={c.id} className="lcard glass">
              <Cover c={c} />
              <div className="lcard__body">
                <strong>{c.title}</strong>
                {c.tagline && <span className="muted">{c.tagline}</span>}
                <small>{[c.lessons && plural(c.lessons, 'lesson'), c.tests && plural(c.tests, 'test')].filter(Boolean).join(' · ') || 'Being prepared'}</small>
                <div className="lprice"><b>{price(c)}</b>{c.mrp_paise > c.price_paise && <s>{rupees(c.mrp_paise)}</s>}</div>
                <div className="actions">
                  <button className="btn btn--sm" onClick={() => (c.price_paise ? setOpen(c.slug) : buy(c, () => setOpen(c.slug), setErr))}>{c.price_paise ? 'View course' : 'Start free'}</button>
                </div>
              </div>
            </article>
          ))}</div>
        )}
      </section>
      {!can(me, 'lms.manage') && <p className="tiny muted">Bought a course but it is not here? WhatsApp us at <a href={CONTACT.whatsapp}>{CONTACT.phone}</a> with your payment receipt.</p>}
    </>
  );
}

function CoursePlayer({ slug, me, onBack, flash }: { slug: string; me: Me; onBack: () => void; flash?: string }) {
  const [d, setD] = useState<LDetail | null>(null);
  const [item, setItem] = useState<LItem | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api<LDetail>(`/api/lms/courses/${encodeURIComponent(slug)}`).then(setD).catch((e) => setErr(e.message)), [slug]);
  useEffect(() => void load(), [load]);
  const openItem = (id: number) => api<LItem>(`/api/lms/items/${id}`).then((x) => { setItem(x); setErr(''); scrollTo({ top: 0 }); }).catch((e) => setErr(e.message));
  // Open the first unfinished lesson the learner may watch.
  useEffect(() => {
    if (!d || item) return;
    const can = d.items.filter((x) => d.owned || d.manager || x.free_preview);
    const next = can.find((x) => !d.done.includes(x.id)) || can[0];
    if (next) void openItem(next.id);
  }, [d, item]);

  if (!d) return <p className="muted">{err || 'Loading…'}</p>;
  const { course: c } = d;
  const unlocked = (x: LOutline) => d.owned || d.manager || x.free_preview;
  const at = item ? d.items.findIndex((x) => x.id === item.id) : -1;
  const next = d.items.slice(at + 1).find(unlocked);
  const markDone = async () => { if (!item) return; await post(`/api/lms/items/${item.id}/done`, {}).catch(() => {}); await load(); if (next) void openItem(next.id); };
  const pct = d.items.length ? Math.round((d.done.length / d.items.length) * 100) : 0;
  const BuyBox = () => (
    <div className="lbuy glass">
      <div className="lprice"><b>{price(c)}</b>{c.mrp_paise > c.price_paise && <s>{rupees(c.mrp_paise)}</s>}</div>
      <small>{c.validity_days ? `${c.validity_days} days access` : 'Lifetime access'} · {plural(d.items.length, 'lesson')} and tests</small>
      <button className="btn" disabled={busy} onClick={async () => { setBusy(true); await buy(c, load, setErr); setBusy(false); }}>{busy ? 'Opening payment…' : c.price_paise ? `Buy for ${price(c)}` : 'Start free'}</button>
      <small className="muted">Secure payment by DEJOIY Pay: UPI, cards, netbanking.</small>
    </div>
  );

  return (
    <>
      <nav className="crumbs" aria-label="Where you are"><button onClick={onBack}>My learning</button><span>›</span><span aria-current="page">{c.title}</span></nav>
      {flash && <p className="msg msg--ok">{flash}</p>}
      {err && <p className="msg msg--err" role="alert">{err}</p>}
      <div className="player">
        <div className="player__main">
          {item ? (
            <>
              <div className="pagehead">
                <div><span className="chip">{KIND_LABEL[item.kind]}{item.kind === 'test' && item.duration_min ? ` · ${item.duration_min} min` : ''}</span><h1 className="display">{item.title}</h1></div>
              </div>
              {item.kind === 'test' ? <TestRunner key={item.id} item={item} onFinished={load} /> : (
                <>
                  {item.video_url && <Video url={item.video_url} title={item.title} />}
                  {item.body && <article className="panel glass note-read"><Md text={item.body} /></article>}
                  <div className="actions" style={{ justifyContent: 'flex-end' }}>
                    {d.done.includes(item.id) ? <span className="chip chip--ok">Done</span> : (d.owned || d.manager) && <button className="btn btn--glass btn--sm" onClick={markDone}>Mark as done{next ? ' and continue' : ''}</button>}
                    {next && d.done.includes(item.id) && <button className="btn btn--sm" onClick={() => openItem(next.id)}>Next: {next.title} →</button>}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="lhero glass">
              <Cover c={c} />
              <div>
                <h1 className="display">{c.title}</h1>
                {c.tagline && <p className="lead">{c.tagline}</p>}
              </div>
            </div>
          )}
          {(!item || !d.owned) && c.description && <article className="panel glass note-read"><h2>About this {c.kind === 'tests' ? 'test series' : 'course'}</h2><Md text={c.description} /></article>}
        </div>
        <aside className="player__side">
          {!d.owned && !d.manager ? <BuyBox /> : (
            <div className="lbuy glass">
              <strong>Your progress</strong>
              <div className="lprog"><i style={{ width: `${pct}%` }} /></div>
              <small>{d.done.length} of {d.items.length} done{d.expires_at ? ` · access till ${fmtDate(d.expires_at, { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}</small>
              {d.manager && !d.owned && <small className="muted">You are seeing everything because you manage courses.</small>}
            </div>
          )}
          <ol className="outline glass">
            {d.items.map((x, n) => {
              const ok = unlocked(x);
              return (
                <li key={x.id}>
                  <button aria-current={item?.id === x.id ? 'true' : undefined} disabled={!ok} onClick={() => openItem(x.id)}>
                    <span className={`outline__n ${d.done.includes(x.id) ? 'is-done' : ''}`}>{d.done.includes(x.id) ? '✓' : n + 1}</span>
                    <span className="outline__t">{x.title}<small><Icon d={KIND_ICON[x.kind]} />{KIND_LABEL[x.kind]}{x.duration_min ? ` · ${x.duration_min} min` : ''}{!d.owned && x.free_preview ? ' · Free preview' : ''}</small></span>
                    {!ok && <Icon d={I.lock} />}
                  </button>
                </li>
              );
            })}
            {d.items.length === 0 && <li className="muted" style={{ padding: 14 }}>Lessons are being added.</li>}
          </ol>
          {me.user.role === 'parent' && <p className="tiny muted">Buying for your child? Sign in with their account, or ask the academy to add the course to it.</p>}
        </aside>
      </div>
    </>
  );
}

function TestRunner({ item, onFinished }: { item: LItem; onFinished: () => void }) {
  const [run, setRun] = useState<{ attempt: number; duration_min: number; questions: { id: number; prompt: string; options: string[] }[]; ends: number } | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [at, setAt] = useState(0);
  const [left, setLeft] = useState(0);
  const [review, setReview] = useState<LReview | null>(null);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);

  const submit = useCallback(async () => {
    if (!run) return;
    setBusy(true);
    try { setReview(await post<LReview>(`/api/lms/attempts/${run.attempt}/submit`, { answers })); setRun(null); onFinished(); scrollTo({ top: 0 }); }
    catch (x) { setErr(x instanceof Error ? x.message : 'Could not submit'); }
    setBusy(false);
  }, [run, answers, onFinished]);

  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => setLeft(Math.max(0, Math.round((run.ends - Date.now()) / 1000))), 500);
    return () => clearInterval(t);
  }, [run]);
  useEffect(() => { if (run && left === 0 && Date.now() >= run.ends) void submit(); }, [left, run, submit]);

  async function start() {
    setBusy(true); setErr('');
    try {
      const r = await post<{ attempt: number; duration_min: number; questions: { id: number; prompt: string; options: string[] }[] }>(`/api/lms/tests/${item.id}/start`, {});
      setRun({ ...r, ends: Date.now() + r.duration_min * 60_000 }); setLeft(r.duration_min * 60); setAnswers({}); setAt(0); setReview(null);
    } catch (x) { setErr(x instanceof Error ? x.message : 'Could not start'); }
    setBusy(false);
  }

  if (review) {
    const pct = review.total ? Math.round((review.score / review.total) * 100) : 0;
    return (
      <>
        <div className="lscore glass">
          <div className="lscore__ring" style={{ '--p': pct } as CSSProperties}><b>{pct}%</b></div>
          <div>
            <strong>{review.score} out of {review.total} correct</strong>
            <span>{pct >= 80 ? 'Excellent. You are board-ready on this chapter.' : pct >= 50 ? 'Good base. Read the explanations below for the ones you missed.' : 'Go through the explanations below, revise the chapter notes, then try again.'}</span>
          </div>
          <button className="btn btn--glass btn--sm" onClick={start} disabled={busy}>Try again</button>
        </div>
        <ol className="qreview">{review.questions.map((x, n) => (
          <li key={x.id} className={`panel glass ${x.chosen === x.answer ? 'is-right' : 'is-wrong'}`}>
            <p className="qprompt"><b>Q{n + 1}.</b> {x.prompt}</p>
            <ul>{x.options.map((o, k) => <li key={k} className={k === x.answer ? 'is-answer' : k === x.chosen ? 'is-chosen' : ''}>{String.fromCharCode(65 + k)}. {o}{k === x.answer ? ' ✓' : k === x.chosen ? ' ✗ your answer' : ''}</li>)}</ul>
            {x.chosen === null && <p className="tiny muted">Not answered.</p>}
            {x.explanation && <div className="qexp"><Md text={x.explanation} /></div>}
          </li>
        ))}</ol>
      </>
    );
  }

  if (!run) return (
    <div className="panel glass ltest">
      <div className="ltest__facts">
        <div><b>{item.questions ?? 0}</b><span>questions</span></div>
        <div><b>{item.duration_min}</b><span>minutes</span></div>
        <div><b>+1</b><span>per correct answer, no negative marking</span></div>
      </div>
      {item.body && <Md text={item.body} />}
      {err && <p className="msg msg--err" role="alert">{err}</p>}
      <button className="btn btn--lg" onClick={start} disabled={busy || !item.questions}>{busy ? 'Starting…' : item.attempts?.length ? 'Take the test again' : 'Start the test'}</button>
      {!!item.attempts?.length && (
        <div className="ltest__past"><h3>Your attempts</h3>
          <ul>{item.attempts.map((a) => (
            <li key={a.id}><span>{fmtDate(a.submitted_at.replace(' ', 'T') + 'Z', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span><b>{a.score}/{a.total}</b>
              <button className="btn btn--ghost btn--sm" onClick={() => api<LReview>(`/api/lms/attempts/${a.id}`).then(setReview).catch((e) => setErr(e.message))}>See answers</button></li>
          ))}</ul>
        </div>
      )}
    </div>
  );

  const qn = run.questions[at];
  const answered = Object.keys(answers).length;
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
  return (
    <div className="lrun">
      <div className="lrun__bar glass">
        <span className={`ltimer ${left < 60 ? 'is-low' : ''}`} aria-live="off">⏱ {mm}:{ss}</span>
        <span>{answered} of {run.questions.length} answered</span>
        <button className="btn btn--sm" disabled={busy} onClick={() => (answered < run.questions.length ? confirm(`${run.questions.length - answered} questions are not answered. Submit anyway?`) : true) && submit()}>{busy ? 'Submitting…' : 'Submit test'}</button>
      </div>
      <div className="panel glass">
        <p className="qprompt"><b>Q{at + 1}.</b> {qn.prompt}</p>
        <div className="qopts" role="radiogroup" aria-label={`Question ${at + 1}`}>
          {qn.options.map((o, k) => (
            <label key={k} className={answers[qn.id] === k ? 'is-on' : ''}>
              <input type="radio" name={`q${qn.id}`} checked={answers[qn.id] === k} onChange={() => setAnswers({ ...answers, [qn.id]: k })} />
              <span className="qopts__k">{String.fromCharCode(65 + k)}</span><span>{o}</span>
            </label>
          ))}
        </div>
        <div className="actions" style={{ justifyContent: 'space-between' }}>
          <button className="btn btn--glass btn--sm" disabled={at === 0} onClick={() => setAt(at - 1)}>← Previous</button>
          {answers[qn.id] !== undefined && <button className="btn btn--ghost btn--sm" onClick={() => { const a = { ...answers }; delete a[qn.id]; setAnswers(a); }}>Clear answer</button>}
          {at < run.questions.length - 1 ? <button className="btn btn--sm" onClick={() => setAt(at + 1)}>Next →</button> : <button className="btn btn--sm" disabled={busy} onClick={() => submit()}>Submit test</button>}
        </div>
      </div>
      <nav className="qpal glass" aria-label="Jump to question">
        {run.questions.map((x, n) => <button key={x.id} aria-current={n === at ? 'true' : undefined} className={answers[x.id] !== undefined ? 'is-done' : ''} onClick={() => setAt(n)}>{n + 1}</button>)}
      </nav>
      {err && <p className="msg msg--err" role="alert">{err}</p>}
    </div>
  );
}

/* ---------- academy: course builder ---------- */
type BItem = LOutline & { course_id: number; position: number; video_url: string | null; body: string | null; questions: number };
type BCourse = LCourse & { published: boolean; sort: number; learners: number; items: BItem[] };
type BOrder = { id: number; amount_paise: number; status: string; created_at: string; paid_at: string | null; pay_ref: string | null; name: string; email: string; title: string };
type BQuestion = { prompt: string; options: string[]; answer: number; explanation: string };

function CourseBuilder() {
  const [data, setData] = useState<{ courses: BCourse[]; orders: BOrder[] } | null>(null);
  const [tab, setTab] = useState<'courses' | 'orders'>('courses');
  const [sel, setSel] = useState<number | 'new' | null>(null);
  const [itemEdit, setItemEdit] = useState<BItem | 'new' | null>(null);
  const [qsFor, setQsFor] = useState<BItem | null>(null);
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const load = useCallback(() => api<{ courses: BCourse[]; orders: BOrder[] }>('/api/lms/admin').then(setData).catch((e) => setErr(e.message)), []);
  useEffect(() => void load(), [load]);
  const done = (m: string) => { setMsg(m); setErr(''); void load(); };
  const fail = (x: unknown) => { setErr(x instanceof Error ? x.message : 'Could not save'); setMsg(''); };

  if (!data) return <p className="muted">{err || 'Loading…'}</p>;
  const course = typeof sel === 'number' ? data.courses.find((c) => c.id === sel) : undefined;

  async function saveCourse(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      const r = await post<{ id: number }>('/api/lms/admin/courses', {
        id: course?.id, slug: f.slug || undefined, kind: f.kind, title: f.title, tagline: f.tagline, description: f.description, grade: f.grade, subject: f.subject,
        price: Number(f.price) || 0, mrp: Number(f.mrp) || 0, validity_days: Number(f.validity_days) || 0, cover_url: f.cover_url, published: f.published === 'on', sort: Number(f.sort) || 0,
      });
      setSel(r.id); done('Course saved.');
    } catch (x) { fail(x); }
  }
  async function saveItem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!course || !itemEdit) return;
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      await post('/api/lms/admin/items', { id: itemEdit === 'new' ? undefined : itemEdit.id, course_id: course.id, kind: f.kind, title: f.title, video_url: f.video_url || '', body: f.body || '', duration_min: Number(f.duration_min) || 0, free_preview: f.free_preview === 'on' });
      setItemEdit(null); done('Lesson saved.');
    } catch (x) { fail(x); }
  }
  async function grantAccess(e: FormEvent<HTMLFormElement>, revoke: boolean) {
    e.preventDefault();
    if (!course) return;
    const form = e.currentTarget.form || e.currentTarget;
    const email = String(new FormData(form as HTMLFormElement).get('email') || '');
    try { await post('/api/lms/admin/grant', { email, course_id: course.id, revoke }); (form as HTMLFormElement).reset(); done(revoke ? `Access removed for ${email}.` : `${email} can now open ${course.title}.`); }
    catch (x) { fail(x); }
  }

  if (qsFor) return <QuestionEditor item={qsFor} onClose={() => { setQsFor(null); void load(); }} />;

  const Head = (
    <div className="pagehead">
      <div><h1 className="display">Course builder</h1><p>Make online courses and test series. Students buy them on the site or you give access here.</p></div>
      <div className="tabs glass" role="tablist">
        <button role="tab" aria-selected={tab === 'courses'} onClick={() => setTab('courses')}>Courses ({data.courses.length})</button>
        <button role="tab" aria-selected={tab === 'orders'} onClick={() => setTab('orders')}>Orders ({data.orders.filter((o) => o.status === 'paid').length} paid)</button>
      </div>
    </div>
  );
  const Flash = <>{msg && <p className="msg msg--ok">{msg}</p>}{err && <p className="msg msg--err" role="alert">{err}</p>}</>;

  if (tab === 'orders') return (
    <>{Head}{Flash}
      {data.orders.length === 0 ? <Empty><p>No orders yet. They appear here when a student starts a payment.</p></Empty> : (
        <div className="tablewrap glass"><table className="table">
          <thead><tr><th>Date</th><th>Student</th><th>Course</th><th>Amount</th><th>Status</th><th>Payment ref</th></tr></thead>
          <tbody>{data.orders.map((o) => (
            <tr key={o.id}>
              <td className="num">{fmtDate(o.created_at.replace(' ', 'T') + 'Z', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
              <td>{o.name}<small className="muted" style={{ display: 'block' }}>{o.email}</small></td>
              <td>{o.title}</td><td className="num">{rupees(o.amount_paise)}</td>
              <td>{o.status === 'paid' ? <span className="chip chip--ok">Paid</span> : <span className="chip">Not paid</span>}</td>
              <td className="num">{o.pay_ref || '—'}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );

  if (sel === null) return (
    <>{Head}{Flash}
      <div className="actions" style={{ marginBottom: 14 }}><button className="btn" onClick={() => { setSel('new'); setMsg(''); }}>New course or test series</button></div>
      {data.courses.length === 0 ? <Empty><p>No courses yet. Start with a free chapter test to bring students in, then a paid course.</p></Empty> : (
        <div className="tablewrap glass"><table className="table">
          <thead><tr><th>Course</th><th>Type</th><th>Price</th><th>Lessons</th><th>Learners</th><th>On site</th><th /></tr></thead>
          <tbody>{data.courses.map((c) => (
            <tr key={c.id}>
              <td><strong>{c.title}</strong><small className="muted" style={{ display: 'block' }}>/learn/{c.slug}</small></td>
              <td>{c.kind === 'tests' ? 'Test series' : 'Course'}</td>
              <td className="num">{price(c)}</td><td className="num">{c.items.length}</td><td className="num">{c.learners}</td>
              <td>{c.published ? <span className="chip chip--ok">Live</span> : <span className="chip chip--warn">Hidden</span>}</td>
              <td><button className="btn btn--sm" onClick={() => { setSel(c.id); setMsg(''); setErr(''); }}>Open</button></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );

  const c = course;
  return (
    <>
      <nav className="crumbs" aria-label="Where you are"><button onClick={() => { setSel(null); setItemEdit(null); }}>Course builder</button><span>›</span><span aria-current="page">{c ? c.title : 'New course'}</span></nav>
      {Flash}
      <form key={c?.id ?? 'new'} className="panel glass form" onSubmit={saveCourse}>
        <div className="panel__head"><h2>{c ? 'Course details' : 'New course or test series'}</h2>{c?.published && <a className="btn btn--ghost btn--sm" href={`/learn/${c.slug}`} target="_blank" rel="noreferrer">See on site</a>}</div>
        <div className="row">
          <label className="field"><span>Type</span><select name="kind" defaultValue={c?.kind ?? 'course'}><option value="course">Course (videos, notes, tests)</option><option value="tests">Test series (tests only)</option></select></label>
          <label className="field"><span>Title</span><input name="title" required minLength={3} maxLength={160} defaultValue={c?.title} placeholder="Class 10 Maths: full board course" /></label>
        </div>
        <label className="field"><span>One-line pitch</span><input name="tagline" maxLength={240} defaultValue={c?.tagline} placeholder="Every NCERT chapter, solved examples and 14 chapter tests" /></label>
        <label className="field"><span>Full description (Markdown: ## heading, - list, **bold**)</span><textarea name="description" maxLength={5000} defaultValue={c?.description} style={{ minHeight: 140 }} /></label>
        <div className="row">
          <label className="field"><span>Class</span><input name="grade" maxLength={40} defaultValue={c?.grade} placeholder="Class 10" /></label>
          <label className="field"><span>Subject</span><input name="subject" maxLength={60} defaultValue={c?.subject} placeholder="Mathematics" /></label>
        </div>
        <div className="row">
          <label className="field"><span>Price (₹, 0 = free)</span><input name="price" type="number" min={0} step="1" defaultValue={c ? c.price_paise / 100 : 0} /></label>
          <label className="field"><span>Cut price shown (₹, optional)</span><input name="mrp" type="number" min={0} step="1" defaultValue={c ? c.mrp_paise / 100 : 0} /></label>
          <label className="field"><span>Access for (days, 0 = forever)</span><input name="validity_days" type="number" min={0} max={3650} defaultValue={c?.validity_days ?? 365} /></label>
        </div>
        <div className="row">
          <label className="field"><span>Cover photo link (optional)</span><input name="cover_url" type="url" maxLength={500} defaultValue={c?.cover_url || ''} placeholder="https://…" /></label>
          <label className="field"><span>Web address</span><input name="slug" maxLength={120} pattern="[a-z0-9-]*" defaultValue={c?.slug} placeholder="made from the title" /></label>
          <label className="field"><span>Order on site</span><input name="sort" type="number" min={0} max={9999} defaultValue={c?.sort ?? 0} /></label>
        </div>
        <label className="check"><input name="published" type="checkbox" defaultChecked={c?.published ?? false} /> Show on site (students can see and buy it)</label>
        <div className="actions">
          <button className="btn">Save course</button>
          {c && <button type="button" className="btn btn--danger" onClick={() => confirm(`Delete ${c.title} and all its lessons?`) && post(`/api/lms/admin/courses/${c.id}`, {}, 'DELETE').then(() => { setSel(null); done('Course deleted.'); }).catch(fail)}>Delete</button>}
        </div>
      </form>

      {c && (
        <section className="panel glass" style={{ marginTop: 16 }}>
          <div className="panel__head"><h2>Lessons and tests ({c.items.length})</h2><button className="btn btn--sm" onClick={() => setItemEdit('new')}>Add lesson or test</button></div>
          {itemEdit && (
            <form key={itemEdit === 'new' ? 'new' : itemEdit.id} className="form bitem" onSubmit={saveItem}>
              <div className="row">
                <label className="field"><span>Type</span><select name="kind" defaultValue={itemEdit === 'new' ? (c.kind === 'tests' ? 'test' : 'video') : itemEdit.kind}><option value="video">Video lesson</option><option value="note">Notes / reading</option><option value="test">Timed test (MCQ)</option></select></label>
                <label className="field"><span>Title</span><input name="title" required maxLength={200} defaultValue={itemEdit === 'new' ? '' : itemEdit.title} placeholder="Euclid's division lemma" /></label>
              </div>
              <div className="row">
                <label className="field"><span>Video link (YouTube unlisted, Vimeo or .mp4)</span><input name="video_url" type="url" maxLength={500} defaultValue={itemEdit === 'new' ? '' : itemEdit.video_url || ''} placeholder="https://youtu.be/…" /></label>
                <label className="field"><span>Test time (minutes)</span><input name="duration_min" type="number" min={0} max={600} defaultValue={itemEdit === 'new' ? 0 : itemEdit.duration_min} /></label>
              </div>
              <label className="field"><span>Notes under the video, or test instructions (Markdown)</span><textarea name="body" maxLength={200000} defaultValue={itemEdit === 'new' ? '' : itemEdit.body || ''} style={{ minHeight: 120 }} /></label>
              <label className="check"><input name="free_preview" type="checkbox" defaultChecked={itemEdit !== 'new' && itemEdit.free_preview} /> Free preview (anyone signed in can open it)</label>
              <div className="actions"><button className="btn btn--sm">Save lesson</button><button type="button" className="btn btn--ghost btn--sm" onClick={() => setItemEdit(null)}>Cancel</button></div>
            </form>
          )}
          {c.items.length === 0 ? <p className="muted">No lessons yet.</p> : (
            <ol className="blist">{c.items.map((x, n) => (
              <li key={x.id}>
                <span className="outline__n">{n + 1}</span>
                <div><strong>{x.title}</strong><small><Icon d={KIND_ICON[x.kind]} />{KIND_LABEL[x.kind]}{x.kind === 'test' ? ` · ${plural(x.questions, 'question')} · ${x.duration_min} min` : ''}{x.free_preview ? ' · Free preview' : ''}</small></div>
                <div className="actions">
                  <button className="btn btn--ghost btn--sm" aria-label="Move up" disabled={n === 0} onClick={() => post(`/api/lms/admin/items/${x.id}/move`, { dir: -1 }).then(load)}>↑</button>
                  <button className="btn btn--ghost btn--sm" aria-label="Move down" disabled={n === c.items.length - 1} onClick={() => post(`/api/lms/admin/items/${x.id}/move`, { dir: 1 }).then(load)}>↓</button>
                  {x.kind === 'test' && <button className="btn btn--sm" onClick={() => setQsFor(x)}>Questions</button>}
                  <button className="btn btn--glass btn--sm" onClick={() => setItemEdit(x)}>Edit</button>
                  <button className="btn btn--danger btn--sm" onClick={() => confirm(`Delete "${x.title}"?`) && post(`/api/lms/admin/items/${x.id}`, {}, 'DELETE').then(() => done('Lesson deleted.')).catch(fail)}>Delete</button>
                </div>
              </li>
            ))}</ol>
          )}
        </section>
      )}

      {c && (
        <form className="panel glass form" style={{ marginTop: 16 }} onSubmit={(e) => grantAccess(e, false)}>
          <h2>Give access by hand</h2>
          <p className="tiny">For students who paid at the centre or by UPI. They need a portal account first. {c.learners} learner{c.learners === 1 ? '' : 's'} so far.</p>
          <div className="row">
            <label className="field"><span>Student's email</span><input name="email" type="email" required maxLength={120} placeholder="student@example.com" /></label>
          </div>
          <div className="actions"><button className="btn btn--sm">Give access</button><button type="button" className="btn btn--danger btn--sm" onClick={(e) => grantAccess(e as unknown as FormEvent<HTMLFormElement>, true)}>Remove access</button></div>
        </form>
      )}
    </>
  );
}

function QuestionEditor({ item, onClose }: { item: BItem; onClose: () => void }) {
  const blank = (): BQuestion => ({ prompt: '', options: ['', '', '', ''], answer: 0, explanation: '' });
  const [list, setList] = useState<BQuestion[] | null>(null);
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  useEffect(() => { api<BQuestion[]>(`/api/lms/admin/items/${item.id}/questions`).then((l) => setList(l.length ? l : [blank()])).catch((e) => setErr(e.message)); }, [item.id]);
  if (!list) return <p className="muted">{err || 'Loading…'}</p>;
  const set = (n: number, patch: Partial<BQuestion>) => setList(list.map((x, k) => (k === n ? { ...x, ...patch } : x)));
  async function save() {
    try { const r = await post<{ saved: number }>(`/api/lms/admin/items/${item.id}/questions`, { questions: list!.map((x) => ({ ...x, options: x.options.map((o) => o.trim()).filter((o, k) => o || k < 2) })) }); setMsg(`${r.saved} questions saved.`); setErr(''); }
    catch (x) { setErr(x instanceof Error ? x.message : 'Could not save'); setMsg(''); }
  }
  return (
    <>
      <nav className="crumbs" aria-label="Where you are"><button onClick={onClose}>Back to the course</button><span>›</span><span aria-current="page">{item.title}: questions</span></nav>
      <div className="pagehead"><div><h1 className="display">{item.title}</h1><p>{list.length} questions · {item.duration_min} minutes · tick the correct option for each.</p></div><button className="btn" onClick={save}>Save all questions</button></div>
      {msg && <p className="msg msg--ok">{msg}</p>}{err && <p className="msg msg--err" role="alert">{err}</p>}
      {list.map((x, n) => (
        <fieldset key={n} className="panel glass form qedit">
          <legend>Question {n + 1}</legend>
          <label className="field"><span>Question</span><textarea value={x.prompt} onChange={(e) => set(n, { prompt: e.target.value })} required style={{ minHeight: 70 }} /></label>
          {x.options.map((o, k) => (
            <div key={k} className="qedit__opt">
              <input type="radio" name={`ans${n}`} checked={x.answer === k} onChange={() => set(n, { answer: k })} aria-label={`Option ${String.fromCharCode(65 + k)} is correct`} />
              <span>{String.fromCharCode(65 + k)}</span>
              <input className="input" value={o} onChange={(e) => set(n, { options: x.options.map((v, j) => (j === k ? e.target.value : v)) })} placeholder={`Option ${String.fromCharCode(65 + k)}`} />
              {x.options.length > 2 && <button type="button" className="btn btn--ghost btn--sm" aria-label="Remove option" onClick={() => set(n, { options: x.options.filter((_, j) => j !== k), answer: x.answer >= k && x.answer > 0 ? x.answer - (x.answer === k ? 0 : 1) : x.answer })}>✕</button>}
            </div>
          ))}
          {x.options.length < 6 && <button type="button" className="btn btn--ghost btn--sm" onClick={() => set(n, { options: [...x.options, ''] })}>+ Option</button>}
          <label className="field"><span>Explanation shown after the test</span><textarea value={x.explanation} onChange={(e) => set(n, { explanation: e.target.value })} style={{ minHeight: 60 }} /></label>
          <div className="actions">
            <button type="button" className="btn btn--ghost btn--sm" disabled={n === 0} onClick={() => { const l = [...list]; [l[n - 1], l[n]] = [l[n], l[n - 1]]; setList(l); }}>Move up</button>
            <button type="button" className="btn btn--danger btn--sm" onClick={() => setList(list.filter((_, k) => k !== n))}>Remove question</button>
          </div>
        </fieldset>
      ))}
      <div className="actions"><button className="btn btn--glass" onClick={() => setList([...list, blank()])}>+ Add question</button><button className="btn" onClick={save}>Save all questions</button></div>
    </>
  );
}
