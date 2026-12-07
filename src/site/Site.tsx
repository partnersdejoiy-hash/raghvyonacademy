// Public site. One motif runs it: the academy's mark, the (a+b)² square split into a², ab, ab and b².
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import './home.css';
import { CONTACT, FALLBACK_COURSES, FAQ, PICTURES, pictureUrl, type Course } from './content';

const BLOCK_COLOURS = ['var(--c-a2)', 'var(--c-ab)', 'var(--c-ba)', 'var(--c-b2)'];
const PHONE = '+91 84487 36983';
const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Raghvyon Academy, ${CONTACT.address}`)}`;

/** The mark at any size: four blocks, a² top-left. `n` shows only the first n blocks (used to "build" it). */
function Blocks({ n = 4, labels = false, className = '' }: { n?: number; labels?: boolean; className?: string }) {
  const names = ['a²', 'ab', 'ab', 'b²'];
  return (
    <span className={`blocks ${className}`} aria-hidden="true">
      {names.map((t, i) => (
        <i key={i} style={{ background: i < n ? BLOCK_COLOURS[i] : 'transparent' }}>{labels && i < n ? t : null}</i>
      ))}
    </span>
  );
}

const Wordmark = () => (
  <a className="wordmark" href="/" aria-label="Raghvyon Academy home">
    <Blocks className="blocks--mark" /> <span>Raghvyon</span>
  </a>
);

function Pic({ k, w, className = '', eager = false }: { k: string; w: number; className?: string; eager?: boolean }) {
  return <img className={className} src={pictureUrl(k, w)} alt={PICTURES[k].alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

/* Sections rise in, part by part, once. Content is visible by default; the class is only added when JS runs. */
function useReveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { rootMargin: '0px 0px -12% 0px' },
    );
    document.querySelectorAll('[data-in]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/* ---------- nav ---------- */
const LINKS = [
  ['#subjects', 'Subjects'],
  ['#method', 'Method'],
  ['#admissions', 'Admissions'],
  ['#questions', 'Questions'],
];
function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="bar">
      <Wordmark />
      <nav className="bar__links" aria-label="Main">
        {LINKS.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
      </nav>
      <div className="bar__end">
        <a className="bar__signin" href="/portal">Sign in</a>
        <a className="btn btn--sm" href="#demo">Book a free demo</a>
        <button className="bar__menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>{open ? 'Close' : 'Menu'}</button>
      </div>
      <div id="menu" className={`menu ${open ? 'is-open' : ''}`} hidden={!open} onClick={() => setOpen(false)}>
        {LINKS.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
        <a href="/portal">Sign in</a>
        <a href="#visit">Call or WhatsApp</a>
      </div>
    </header>
  );
}

/* ---------- hero ---------- */
function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__copy">
        <h1 id="hero-title" className="display hero__title">The why<br />comes first</h1>
        <p className="hero__lede">
          Live classes for Grades 2 to 12 in maths, science and English, for CBSE, ICSE and US schools. One mentor, from Dakshinpuri, New Delhi, to students in India and the US.
        </p>
        <div className="hero__actions">
          <a className="btn btn--lg" href="#demo">Book a free demo class</a>
          <a className="link" href={CONTACT.whatsapp}>or WhatsApp {PHONE}</a>
        </div>
        <p className="hero__note">First class free. No card, no entrance test.</p>
      </div>
      <Blocks className="hero__shape" labels />
    </section>
  );
}

/* ---------- what every child gets ---------- */
const POINTS: [string, string][] = [
  ['The reason first', 'Every topic opens with a question or a drawing. The formula comes once the idea is clear.'],
  ['A diagnostic first class', 'The free demo shows what your child knows. Every class after it is paced from there.'],
  ['Small batch or one-to-one', 'A few students of one grade, or a plan built around one child.'],
  ['One mentor, Grade 2 to 12', 'The same teacher, teaching since 2019, not a rotating panel.'],
  ['CBSE, ICSE and US', 'Each idea explained the way your child’s board and school expect it.'],
  ['India and US hours', 'Classes in your local after-school or weekend time, from home.'],
  ['Homework in Google Classroom', 'Assignments and notes stay in your child’s own Google account.'],
  ['Attendance you can see', 'A monthly calendar of every class, for the student and the parent.'],
  ['Leave that parents approve', 'Students ask for leave in the portal. You say yes or no there.'],
];
function Gets() {
  return (
    <section className="gets section" aria-labelledby="gets-title">
      <figure className="gets__pic" data-in>
        <Pic k="mathematics" w={1100} />
        <figcaption>{PICTURES.mathematics.credit}</figcaption>
      </figure>
      <div className="gets__body">
        <h2 id="gets-title" className="display h2" data-in>What every child gets</h2>
        <ul className="gets__points">
          {POINTS.map(([t, d], i) => (
            <li key={t} data-in style={{ '--d': `${(i % 3) * 70}ms`, '--dot': BLOCK_COLOURS[i % 3 === 2 ? 3 : i % 3] } as CSSProperties}>
              <strong>{t}</strong>
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- the live square: (a+b)² ---------- */
function Square() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const s = a + b;
  return (
    <section className="square section" id="method" aria-labelledby="square-title">
      <div className="square__copy" data-in>
        <h2 id="square-title" className="display h2">Build <span className="math">(a+b)²</span> yourself</h2>
        <p className="lead">Most students memorise a² + 2ab + b². Ours build it. Move a and b and watch the square split into one a², two ab and one b². That is the first ten minutes of a Raghvyon maths class, and how every subject is taught.</p>
        <div className="square__controls">
          <label><span>a = {a}</span><input type="range" min={1} max={9} value={a} onChange={(e) => setA(+e.target.value)} aria-label="Length a" /></label>
          <label><span>b = {b}</span><input type="range" min={1} max={9} value={b} onChange={(e) => setB(+e.target.value)} aria-label="Length b" /></label>
        </div>
        <p className="square__sum" aria-live="polite">
          ({a}+{b})² = <b className="t-a2">{a * a}</b> + <b className="t-ab">{a * b}</b> + <b className="t-ab2">{a * b}</b> + <b className="t-b2">{b * b}</b> = {s * s}
        </p>
      </div>
      <div className="square__stage" data-in>
        <div className="square__grid" style={{ gridTemplateColumns: `${a}fr ${b}fr`, gridTemplateRows: `${a}fr ${b}fr` }} role="img" aria-label={`A square of side ${s} split into ${a * a}, ${a * b}, ${a * b} and ${b * b}`}>
          <i className="t-a2">a²<small>{a}×{a}</small></i>
          <i className="t-ab">ab<small>{a}×{b}</small></i>
          <i className="t-ab2">ab<small>{b}×{a}</small></i>
          <i className="t-b2">b²<small>{b}×{b}</small></i>
        </div>
      </div>
    </section>
  );
}

/* ---------- subjects ---------- */
const PIC_FOR: Record<string, string> = {
  Mathematics: 'mathematics', Science: 'science', English: 'english', 'Spoken English': 'spoken-english',
  'Social Studies': 'social-studies', 'Computer & Skills': 'computer-skills', 'Exam Preparation': 'exam-prep',
};
const picFor = (c: Course) => PIC_FOR[c.subject] || c.slug;
function Subjects({ courses }: { courses: Course[] }) {
  const [i, setI] = useState(0);
  const c = courses[Math.min(i, courses.length - 1)];
  return (
    <section className="subjects section" id="subjects" aria-labelledby="subjects-title">
      <div className="subjects__stage" data-in>
        <span className="subjects__disc" style={{ background: BLOCK_COLOURS[i % 4] }} aria-hidden="true" />
        {courses.map((x, j) => PICTURES[picFor(x)] && (
          <img key={x.slug} className={`subjects__pic ${j === i ? 'is-on' : ''}`} src={pictureUrl(picFor(x), 900)} alt={j === i ? PICTURES[picFor(x)].alt : ''} loading={j === 0 ? 'eager' : 'lazy'} decoding="async" />
        ))}
        <div className="subjects__fact">
          <strong>{c.grade_level}</strong>
          <span>{c.description}</span>
          <a className="link" href="#demo" data-subject={c.subject}>Book a demo in {c.subject}</a>
        </div>
      </div>
      <div className="subjects__list" data-in>
        <h2 id="subjects-title" className="subjects__title">Seven subjects</h2>
        <div role="tablist" aria-label="Subjects">
          {courses.map((x, j) => (
            <button key={x.slug} role="tab" aria-selected={j === i} className={j === i ? 'is-on' : ''} onClick={() => setI(j)} onMouseEnter={() => setI(j)}>
              {x.subject}
            </button>
          ))}
        </div>
        <p className="credit">Picture: {PICTURES[picFor(c)]?.credit}</p>
      </div>
    </section>
  );
}

/* ---------- admissions: the mark builds itself ---------- */
const STEPS = [
  ['Book the free demo', 'Fill the form or WhatsApp us. We call within a day to fix a time that suits you.'],
  ['Sit the diagnostic class', 'A full lesson with the mentor that also shows what your child knows and where the gaps are.'],
  ['Pick a batch, hear the fee', 'We suggest a small batch or one-to-one, share timings and the fee, and answer every question.'],
  ['Start, with portal logins', 'Your child gets a login for classes, homework, attendance and leave. So do you.'],
];
function Admissions() {
  return (
    <section className="steps section" id="admissions" aria-labelledby="steps-title">
      <h2 id="steps-title" className="display h2 steps__title" data-in>From demo to day one</h2>
      <ol className="steps__row">
        {STEPS.map(([t, d], i) => (
          <li key={t} data-in style={{ '--d': `${i * 80}ms` } as CSSProperties}>
            <div className="steps__tile" style={{ background: BLOCK_COLOURS[i] }}>
              <Blocks n={i + 1} className="steps__mark" />
            </div>
            <h3>{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- the mentor ---------- */
function Mentor() {
  return (
    <section className="mentor section" id="mentor" aria-labelledby="mentor-title">
      <div className="mentor__panel">
        <h2 id="mentor-title" className="display h2 mentor__title" data-in>One mentor<br />since 2019</h2>
        <div className="mentor__text">
          <div data-in>
            <h3>Two curricula, one way of teaching</h3>
            <p>Our lead mentor has taught Indian board students and American students for seven years, so the same idea is explained the way CBSE, ICSE or a US classroom expects it. Every class ends with a short note on what went right and one thing to fix.</p>
          </div>
          <div data-in style={{ '--d': '90ms' } as CSSProperties}>
            <h3>Three ways to study</h3>
            <p>A small online batch of one grade. One-to-one, built around one child, for catching up or a board exam. Or, for families in South Delhi, sessions at the centre at J-393, Dakshinpuri.</p>
          </div>
          <a className="btn" href="#demo" data-in style={{ '--d': '160ms' } as CSSProperties}>Meet the mentor in a free class</a>
        </div>
        <figure className="mentor__pic">
          <Pic k="delhi" w={1200} />
          <figcaption>{PICTURES.delhi.credit}, a short ride from Dakshinpuri</figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ---------- questions ---------- */
function Questions() {
  return (
    <section className="faq section" id="questions" aria-labelledby="faq-title">
      <h2 id="faq-title" className="display h2 faq__title" data-in>Questions parents ask</h2>
      <div className="faq__list" data-in>
        {FAQ.map((f, i) => (
          <details key={f.q} name="faq" open={i === 0}>
            <summary>{f.q}<span className="plus" aria-hidden="true" /></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* ---------- demo form, cut like a coupon ---------- */
const SLOTS = ['Weekday evening, India time', 'Weekend morning, India time', 'Weekday, US time', 'Weekend, US time'];
function Demo({ courses }: { courses: Course[] }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const subjectRef = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    const f = (e: Event) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-subject]');
      if (a && subjectRef.current) subjectRef.current.value = a.dataset.subject || '';
    };
    document.addEventListener('click', f);
    return () => document.removeEventListener('click', f);
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState('sending');
    setMsg('');
    try {
      const res = await fetch('/api/demo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `Could not send. Please call ${PHONE}.`);
      setState('sent');
      setMsg(`Thank you. We will call ${data.phone} within a day to confirm the demo.`);
      form.reset();
    } catch (err) {
      setState('error');
      setMsg(err instanceof Error ? err.message : `Could not send. Please call ${PHONE}.`);
    }
  }
  return (
    <section className="coupon-wrap section" id="demo" aria-labelledby="demo-title">
      <div className="coupon" data-in>
        <div className="coupon__side">
          <h2 id="demo-title" className="display h2">Your free<br />demo class</h2>
          <p>Tell us who is learning and when suits you. We call within a day to fix the slot. A full lesson, not a sales call.</p>
        </div>
        <form className="coupon__form" onSubmit={submit}>
          <label><span className="sr">Your name</span><input name="parent_name" required minLength={2} maxLength={80} autoComplete="name" placeholder="Your name" /></label>
          <label><span className="sr">Student’s name</span><input name="student_name" required maxLength={80} placeholder="Student’s name" /></label>
          <label><span className="sr">Grade</span><input name="student_grade" maxLength={40} placeholder="Grade, e.g. Grade 7" /></label>
          <label><span className="sr">Subject</span>
            <select name="subject" defaultValue="" ref={subjectRef}>
              <option value="">Subject: not sure yet</option>
              {courses.map((c) => <option key={c.slug} value={c.subject}>{c.subject}</option>)}
            </select>
          </label>
          <label><span className="sr">Phone or WhatsApp</span><input name="phone" type="tel" required maxLength={20} autoComplete="tel" placeholder="Phone or WhatsApp" /></label>
          <label><span className="sr">Email (optional)</span><input name="email" type="email" maxLength={120} autoComplete="email" placeholder="Email (optional)" /></label>
          <label className="full"><span className="sr">When suits you</span>
            <select name="preferred_time_slot" defaultValue="">
              <option value="">Any time works</option>
              {SLOTS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="full"><span className="sr">Anything we should know</span><textarea name="message" maxLength={600} rows={3} placeholder="Your city, the board, what feels hard right now" /></label>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="coupon__submit full" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Book the free demo'}</button>
          <p className={`coupon__msg full ${state}`} role="status">{msg}</p>
        </form>
      </div>
    </section>
  );
}

/* ---------- talk to a person ---------- */
function Visit() {
  return (
    <section className="talk section" id="visit" aria-labelledby="talk-title">
      <figure className="talk__side talk__side--pic">
        <Pic k="social-studies" w={700} />
      </figure>
      <div className="talk__main" data-in>
        <h2 id="talk-title" className="display h2">Talk to a person</h2>
        <p>Call or WhatsApp {PHONE}, write to {CONTACT.email}, or visit the centre at {CONTACT.address}.</p>
        <div className="talk__actions">
          <a className="btn btn--ink" href={CONTACT.whatsapp}>WhatsApp</a>
          <a className="btn btn--ink" href={CONTACT.phoneHref}>Call {PHONE}</a>
          <a className="link" href={MAPS} target="_blank" rel="noreferrer">Open the centre in Maps</a>
        </div>
      </div>
      <div className="talk__side talk__side--flat" aria-hidden="true" />
    </section>
  );
}

/* ---------- footer: the name built from blocks ---------- */
const HEIGHTS = [100, 78, 92, 64, 86, 72, 96, 82];
function Footer() {
  const credits = ['mathematics', 'delhi', 'social-studies', ...Object.values(PIC_FOR).filter((k) => !['mathematics', 'social-studies'].includes(k))];
  return (
    <footer className="foot">
      <div className="foot__name" aria-label="Raghvyon">
        {'RAGHVYON'.split('').map((l, i) => (
          <span key={i} style={{ height: `${HEIGHTS[i]}%`, background: BLOCK_COLOURS[i % 4] }} aria-hidden="true">{l}</span>
        ))}
      </div>
      <div className="foot__cols">
        <div><h4>Learn</h4>{LINKS.map(([h, l]) => <a key={h} href={h}>{l}</a>)}</div>
        <div><h4>Students</h4><a href="/portal">Sign in</a><a href="#demo">Book a demo</a></div>
        <div><h4>Legal</h4><a href="/privacy">Privacy policy</a><a href="/terms">Terms of service</a></div>
        <div className="foot__contact"><h4>Centre</h4><a href={CONTACT.phoneHref}>{PHONE}</a><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><a href={MAPS} target="_blank" rel="noreferrer">{CONTACT.address}</a></div>
      </div>
      <p className="foot__credits">
        Pictures, public domain via Wikimedia Commons, showing the world of each subject, not the academy: {credits.map((k) => PICTURES[k].credit).join('; ')}.
      </p>
      <div className="foot__last">
        <span>© {new Date().getFullYear()} Raghvyon Academy, New Delhi</span>
        <a className="btn btn--sm" href="#demo">Book a free demo</a>
      </div>
    </footer>
  );
}

/* ---------- phones: call or book is always one tap away ---------- */
function QuickBar() {
  return (
    <div className="quick" aria-label="Quick contact">
      <a href={CONTACT.whatsapp}>WhatsApp</a>
      <a href={CONTACT.phoneHref}>Call</a>
      <a className="quick__demo" href="#demo">Free demo</a>
    </div>
  );
}

export default function Site() {
  const [courses, setCourses] = useState<Course[]>(FALLBACK_COURSES);
  useEffect(() => {
    fetch('/api/courses').then((r) => (r.ok ? r.json() : null)).then((rows) => Array.isArray(rows) && rows.length && setCourses(rows)).catch(() => {});
  }, []);
  useReveal();
  return (
    <div className="rv">
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Gets />
        <Square />
        <Subjects courses={courses} />
        <Admissions />
        <Mentor />
        <Questions />
        <Demo courses={courses} />
        <Visit />
      </main>
      <Footer />
      <QuickBar />
    </div>
  );
}
