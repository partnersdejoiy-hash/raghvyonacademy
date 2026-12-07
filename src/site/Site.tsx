// Public site, in the style of India's edtech leaders: bright, friendly, card-led and full of trust signals.
// Every claim on it is true; there are no invented results, reviews or student counts.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import './home.css';
import { CONTACT, FALLBACK_COURSES, FAQ, type Course } from './content';
import { INITIAL_COURSES } from '../data/initialData';
import { Icon, MentorArt, PortalArt, WhatsAppGlyph } from './art';
import { LearnPage, OnlineSection, MAIN } from './Learn';

const PHONE = '+91 84487 36983';
/* Real photographs from Unsplash (free licence). They show learning in general, not Raghvyon's own students or staff. */
const ux = (id: string, w: number, h?: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=75`;
const PHOTO = {
  hero: '1692269725911-87697c558be1', // two young girls at a desk in a classroom
  heroSmall: '1758612898701-e2f2958f219d', // young boy writing in a notebook
  teacher: '1511629091441-ee46146481b6', // teacher writing equations on a chalkboard
  family: '1758687126375-e2c1683219e9', // father and son studying together
  reading: '1599689868384-59cb2b01bb21', // child reading at a wooden table
};
/** A photo in a fixed frame, so the layout holds while it loads (or if it never does). */
const Ph = ({ src, alt, className, eager }: { src: string; alt: string; className: string; eager?: boolean }) => (
  <div className={`ph ${className}`}><img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" /></div>
);
const COURSE_PHOTO: Record<string, string> = Object.fromEntries(
  INITIAL_COURSES.map((c) => [c.subject, c.imageUrl.replace('w=600&h=340', 'w=720&h=400')]),
);
const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Raghvyon Academy, ${CONTACT.address}`)}`;
const MAP_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(`Raghvyon Academy, ${CONTACT.address}`)}&output=embed`;

const Mark = ({ size = 30 }: { size?: number }) => (
  <span className="mark" style={{ width: size, height: size }} aria-hidden="true"><i /><i /><i /><i /></span>
);

/* Sections rise in once. Visible by default; hidden only after JS confirms it can reveal them. */
function useReveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { rootMargin: '0px 0px -10% 0px' },
    );
    document.querySelectorAll('[data-in]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

const Section = ({ id, tint, title, sub, children }: { id: string; tint?: boolean; title: ReactNode; sub?: string; children: ReactNode }) => (
  <section id={id} className={`sec ${tint ? 'sec--tint' : ''}`} aria-labelledby={`${id}-t`}>
    <div className="wrap">
      <header className="sec__head" data-in>
        <h2 id={`${id}-t`}>{title}</h2>
        {sub && <p>{sub}</p>}
      </header>
      {children}
    </div>
  </section>
);

/* ---------- top strip + nav ---------- */
// On /learn pages the section links point back to the home page.
const HOME = MAIN ? `${MAIN}/` : location.pathname === '/' ? '' : '/';
const LINKS_RAW = [['#courses', 'Courses'], ['#online', 'Online courses'], ['#why', 'Why Raghvyon'], ['#parents', 'For parents'], ['#admission', 'Admission'], ['#faq', 'FAQs'], ['#contact', 'Contact']];
const LINKS = LINKS_RAW.map(([h, l]) => [HOME + h, l]);
function Header() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="strip">
        <div className="wrap strip__in">
          <span><b>Admissions open</b> for Grades 2 to 12 · First class free</span>
          <a href={CONTACT.phoneHref}>{Icon.phone}<span>{PHONE}</span></a>
        </div>
      </div>
      <header className="nav">
        <div className="wrap nav__in">
          <a className="logo" href="/" aria-label="Raghvyon Academy home"><Mark /><span>Raghvyon<small>Academy</small></span></a>
          <nav className="nav__links" aria-label="Main">{LINKS.map(([h, l]) => <a key={h} href={h}>{l}</a>)}</nav>
          <div className="nav__end">
            <a className="btn btn--ghost" href={`${MAIN}/portal`}>Login</a>
            <a className="btn btn--cta" href={`${HOME}#demo`}>Book free demo</a>
            <button className="nav__burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}><i /><i /><i /></button>
          </div>
        </div>
        <div id="menu" className="menu" hidden={!open} onClick={() => setOpen(false)}>
          {LINKS.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
          <a href={`${MAIN}/portal`}>Student and parent login</a>
          <a className="btn btn--cta" href={`${HOME}#demo`}>Book free demo</a>
        </div>
      </header>
    </>
  );
}

/* ---------- hero ---------- */
function Hero() {
  return (
    <section className="hero">
      <div className="wrap hero__in">
        <div className="hero__copy">
          <span className="pill">{Icon.board} CBSE · ICSE · US curriculum</span>
          <h1>Understand it once, <em>score in it forever.</em></h1>
          <p>Live classes in Maths, Science, English and more for Grades 2 to 12. Concepts first, with one mentor who knows your child, from Dakshinpuri, New Delhi to homes in India and the US.</p>
          <div className="hero__cta">
            <a className="btn btn--cta btn--lg" href={`${HOME}#demo`}>Book a free demo class {Icon.arrow}</a>
            <a className="btn btn--wa btn--lg" href={CONTACT.whatsapp}><WhatsAppGlyph /> WhatsApp us</a>
          </div>
          <ul className="hero__ticks">
            {['First class free', 'No payment to book', 'Online and at the centre'].map((t) => <li key={t}>{Icon.check}{t}</li>)}
          </ul>
        </div>
        <div className="hero__art hero__photos">
          <Ph className="hero__img" src={ux(PHOTO.hero, 900, 1000)} alt="Two schoolgirls studying together at a classroom desk" eager />
          <Ph className="hero__img2" src={ux(PHOTO.heroSmall, 420, 420)} alt="A boy writing in his notebook" />
          <div className="float float--a"><span className="live" />Live class · Maths, Grade 8</div>
          <div className="float float--b"><b>(a+b)²</b> = a² + 2ab + b²</div>
          <div className="float float--c">{Icon.shield}<span>Leave approved<br /><small>by parent, in the portal</small></span></div>
        </div>
      </div>
    </section>
  );
}

/* ---------- facts band (all true) ---------- */
function Facts() {
  const facts = [
    ['2–12', 'Grades taught'],
    ['7', 'Subjects'],
    ['2019', 'Teaching since'],
    ['India + US', 'Students from'],
    ['₹0', 'For the first class'],
  ];
  return (
    <div className="wrap">
      <ul className="facts" data-in>
        {facts.map(([n, l]) => <li key={l}><strong>{n}</strong><span>{l}</span></li>)}
      </ul>
    </div>
  );
}

/* ---------- courses with class tabs ---------- */
const ICON_FOR: Record<string, ReactNode> = {
  Mathematics: Icon.maths, Science: Icon.science, English: Icon.english, 'Spoken English': Icon.spoken,
  'Social Studies': Icon.social, 'Computer & Skills': Icon.computer, 'Exam Preparation': Icon.exam,
};
const TINTS = ['#e7eeff', '#ffeede', '#e6f8ee', '#fff1c7', '#ffe6ee', '#e9f6ff', '#f0ecff'];
const ACCENTS = ['#2453e8', '#d4560f', '#1a7f46', '#946200', '#c2255c', '#0b6aa0', '#5a3fc4'];
function range(c: Course): [number, number] {
  const n = c.grade_level.match(/\d+/g)?.map(Number) || [];
  if (/age/i.test(c.grade_level) || n.length < 2) return [2, 12];
  return [n[0], n[1]];
}
const TABS: [string, number, number][] = [['All classes', 2, 12], ['Class 2–5', 2, 5], ['Class 6–8', 6, 8], ['Class 9–10', 9, 10], ['Class 11–12', 11, 12]];
function Courses({ courses }: { courses: Course[] }) {
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [, lo, hi] = TABS[tab];
  const shown = useMemo(() => courses.filter((c) => { const [a, b] = range(c); return a <= hi && b >= lo; }), [courses, lo, hi]);
  return (
    <Section id="courses" title={<>Courses for <span className="hl">every class</span></>} sub="Pick your child’s class to see the courses for it. Every course starts with a free demo.">
      <div className="tabs" role="tablist" aria-label="Filter by class" data-in>
        {TABS.map(([l], i) => <button key={l} role="tab" aria-selected={tab === i} className={tab === i ? 'is-on' : ''} onClick={() => setTab(i)}>{l}</button>)}
      </div>
      <div className="courses">
        {shown.map((c) => {
          const k = Math.max(0, courses.indexOf(c)) % TINTS.length;
          const isOpen = open === c.slug;
          return (
            <article key={c.slug} className="course" style={{ '--tint': TINTS[k], '--acc': ACCENTS[k] } as CSSProperties}>
              {COURSE_PHOTO[c.subject] && <Ph className="course__img" src={COURSE_PHOTO[c.subject]} alt="" />}
              <div className="course__top">
                <span className="course__icon">{ICON_FOR[c.subject] || Icon.english}</span>
                <span className="tag">{c.grade_level}</span>
              </div>
              <h3>{c.subject}</h3>
              <p className="course__title">{c.title}</p>
              <ul className="course__points">{c.highlights.slice(0, 3).map((h) => <li key={h}>{Icon.check}{h}</li>)}</ul>
              {isOpen && (
                <div className="course__syl">
                  <b>What we cover</b>
                  <ol>{c.syllabus.map((s) => <li key={s}>{s}</li>)}</ol>
                </div>
              )}
              <div className="course__foot">
                <button className="link" onClick={() => setOpen(isOpen ? null : c.slug)} aria-expanded={isOpen}>{isOpen ? 'Hide syllabus' : 'See syllabus'}</button>
                <a className="btn btn--sm btn--soft" href={`${HOME}#demo`} data-subject={c.subject}>Free demo</a>
              </div>
            </article>
          );
        })}
        <article className="course course--help">
          <h3>Not sure which course?</h3>
          <p>Tell us your child’s class and what feels hard. The mentor will suggest the right course in the free demo.</p>
          <div className="course__foot">
            <a className="btn btn--cta" href={`${HOME}#demo`}>Book free demo</a>
            <a className="btn btn--wa" href={CONTACT.whatsapp}><WhatsAppGlyph /> Ask on WhatsApp</a>
          </div>
        </article>
      </div>
    </Section>
  );
}

/* ---------- why ---------- */
const WHY: [ReactNode, string, string][] = [
  [Icon.bulb, 'Concept first, always', 'Every topic opens with a question, a drawing or a model. Formulas come once the idea is clear, so they are not forgotten.'],
  [Icon.group, 'Small batches or one-to-one', 'A few students of one grade, or a plan built around one child. Every child gets asked, heard and corrected.'],
  [Icon.mentor, 'One mentor, Grade 2 to 12', 'The same teacher, teaching since 2019, who knows how your child thinks. Not a new face every month.'],
  [Icon.board, 'CBSE, ICSE and US', 'Ideas explained the way your child’s board and school expect, with notes after every class.'],
  [Icon.clock, 'Timings that suit you', 'After-school and weekend slots in India and US time zones, online from home or at the centre.'],
  [Icon.shield, 'Parents see everything', 'Attendance, homework and leave requests in one portal. You approve leave, you see every class.'],
];
function Why() {
  return (
    <Section id="why" tint title={<>Why parents choose <span className="hl">Raghvyon</span></>} sub="What every child gets, from the very first class.">
      <div className="why-wrap">
      <figure className="why__photo" data-in>
        <Ph className="why__img" src={ux(PHOTO.teacher, 800, 1100)} alt="A teacher explaining equations on a chalkboard" />
        <figcaption><b>The reason first.</b> Every formula is built on the board before it is used.</figcaption>
      </figure>
      <div className="why">
        {WHY.map(([ic, t, d], i) => (
          <article key={t} className="why__card" data-in style={{ '--d': `${(i % 3) * 70}ms` } as CSSProperties}>
            <span className="why__icon">{ic}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </article>
        ))}
      </div>
      </div>
    </Section>
  );
}

/* ---------- try a concept: live (a+b)² ---------- */
function TryIt() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  return (
    <Section id="method" title={<>Try a Raghvyon <span className="hl">concept</span></>} sub="This is how a maths class begins: build the formula before learning it. Move a and b.">
      <div className="try" data-in>
        <div className="try__panel">
          <label><span>a = <b>{a}</b></span><input type="range" min={1} max={9} value={a} onChange={(e) => setA(+e.target.value)} aria-label="Length a" /></label>
          <label><span>b = <b>{b}</b></span><input type="range" min={1} max={9} value={b} onChange={(e) => setB(+e.target.value)} aria-label="Length b" /></label>
          <p className="try__sum" aria-live="polite">
            ({a} + {b})² = <i className="c1">{a * a}</i> + <i className="c2">{a * b}</i> + <i className="c3">{a * b}</i> + <i className="c4">{b * b}</i> = <b>{(a + b) ** 2}</b>
          </p>
          <p className="try__note">One a², two ab and one b². Once a child sees the four blocks, a² + 2ab + b² never needs to be memorised again.</p>
          <a className="btn btn--cta" href={`${HOME}#demo`} data-subject="Mathematics">Book a free maths demo</a>
        </div>
        <div className="try__stage">
          <div className="try__grid" style={{ gridTemplateColumns: `${a}fr ${b}fr`, gridTemplateRows: `${a}fr ${b}fr` }} role="img" aria-label={`Square of side ${a + b} split into ${a * a}, ${a * b}, ${a * b} and ${b * b}`}>
            <i className="c1">a²<small>{a}×{a}</small></i>
            <i className="c2">ab<small>{a}×{b}</small></i>
            <i className="c3">ab<small>{b}×{a}</small></i>
            <i className="c4">b²<small>{b}×{b}</small></i>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ---------- parents portal ---------- */
function Parents() {
  const items = [
    ['Attendance calendar', 'See every class your child attended, was late for or missed, month by month.'],
    ['Approve leave', 'Your child asks for leave in the portal. You approve or decline it there.'],
    ['Homework in Google Classroom', 'Assignments and notes stay in your child’s own Google account.'],
    ['Your own parent login', 'One login for you, linked to your child, on phone or laptop.'],
  ];
  return (
    <section id="parents" className="sec sec--navy" aria-labelledby="parents-t">
      <div className="wrap parents">
        <div className="parents__copy" data-in>
          <span className="pill pill--dark">For parents</span>
          <h2 id="parents-t">Know how your child is doing, <span className="hl hl--lime">without asking</span></h2>
          <ul className="parents__list">
            {items.map(([t, d]) => <li key={t}><span className="tickbox">{Icon.check}</span><div><b>{t}</b><span>{d}</span></div></li>)}
          </ul>
          <a className="btn btn--lime" href={`${MAIN}/portal`}>Open the parent portal {Icon.arrow}</a>
        </div>
        <div className="parents__art" data-in>
          <Ph className="parents__photo" src={ux(PHOTO.family, 760, 560)} alt="A father and son studying together at home" />
          <div className="parents__phone"><PortalArt /></div>
        </div>
      </div>
    </section>
  );
}

/* ---------- admission steps ---------- */
const STEPS: [ReactNode, string, string][] = [
  [Icon.laptop, 'Book a free demo', 'Fill the form or WhatsApp us. We call within a day to fix a time.'],
  [Icon.board, 'Attend the demo class', 'A full lesson that also shows what your child knows and where the gaps are.'],
  [Icon.user, 'Choose batch and timing', 'Small batch or one-to-one. We share timings and the fee on a short call.'],
  [Icon.home, 'Start learning', 'Your child and you get portal logins. Classes begin the same week.'],
];
function Admission() {
  return (
    <Section id="admission" tint title={<>Admission in <span className="hl">4 easy steps</span></>} sub="No entrance test and no payment before your child has sat a real class with us.">
      <ol className="steps">
        {STEPS.map(([ic, t, d], i) => (
          <li key={t} data-in style={{ '--d': `${i * 80}ms` } as CSSProperties}>
            <span className="steps__n">{i + 1}</span>
            <span className="steps__icon">{ic}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- mentor + modes ---------- */
function Mentor() {
  const modes: [ReactNode, string, string][] = [
    [Icon.laptop, 'Online small batch', 'Live from home, India or US'],
    [Icon.user, 'One-to-one', 'Built around one child'],
    [Icon.pin, 'At the centre', 'J-393, Dakshinpuri, New Delhi'],
  ];
  return (
    <Section id="mentor" title={<>Meet your child’s <span className="hl">mentor</span></>}>
      <div className="mentor">
        <div className="mentor__art" data-in><MentorArt /></div>
        <div className="mentor__copy" data-in>
          <h3>One mentor, seven years, two curricula</h3>
          <p>Our lead mentor has taught Indian board students and American students since 2019, so every idea is explained the way CBSE, ICSE or a US classroom expects it. Classes are calm, questions are welcome, and every class ends with a short note on what went right and one thing to fix.</p>
          <div className="modes">
            {modes.map(([ic, t, d]) => <div key={t} className="mode"><span>{ic}</span><div><b>{t}</b><small>{d}</small></div></div>)}
          </div>
          <a className="btn btn--cta" href={`${HOME}#demo`}>Meet the mentor in a free class</a>
        </div>
      </div>
    </Section>
  );
}

/* ---------- FAQ ---------- */
function Faq() {
  return (
    <Section id="faq" tint title={<>Questions parents <span className="hl">ask us</span></>} sub={`Anything else? WhatsApp ${PHONE} and a person replies.`}>
      <div className="faq" data-in>
        {FAQ.map((f, i) => (
          <details key={f.q} name="faq" open={i === 0}>
            <summary>{f.q}<span className="faq__plus">{Icon.plus}</span></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

/* ---------- demo form ---------- */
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
    <section id="demo" className="sec" aria-labelledby="demo-t">
      <div className="wrap">
        <div className="demo" data-in>
          <div className="demo__side">
            <span className="pill pill--dark">100% free · No payment</span>
            <h2 id="demo-t">Book your child’s free demo class</h2>
            <p>Tell us who is learning and when suits you. We call within a day to fix the slot.</p>
            <ul>
              {['A full live lesson, not a sales call', 'Honest advice on what your child needs', 'Fees shared only after the demo'].map((t) => <li key={t}>{Icon.check}{t}</li>)}
            </ul>
            <Ph className="demo__photo" src={ux(PHOTO.reading, 700, 420)} alt="A child reading at a wooden table" />
            <a className="demo__wa" href={CONTACT.whatsapp}><WhatsAppGlyph /> Prefer WhatsApp? Message {PHONE}</a>
          </div>
          <form className="demo__form" onSubmit={submit}>
            <label><span>Parent’s name *</span><input name="parent_name" required minLength={2} maxLength={80} autoComplete="name" placeholder="e.g. Priya Sharma" /></label>
            <label><span>Student’s name *</span><input name="student_name" required maxLength={80} placeholder="e.g. Aarav" /></label>
            <label><span>Class</span>
              <select name="student_grade" defaultValue="">
                <option value="">Select class</option>
                {Array.from({ length: 11 }, (_, i) => `Grade ${i + 2}`).map((g) => <option key={g}>{g}</option>)}
              </select>
            </label>
            <label><span>Subject</span>
              <select name="subject" defaultValue="" ref={subjectRef}>
                <option value="">Not sure yet</option>
                {courses.map((c) => <option key={c.slug} value={c.subject}>{c.subject}</option>)}
              </select>
            </label>
            <label><span>Mobile or WhatsApp *</span><input name="phone" type="tel" required maxLength={20} autoComplete="tel" placeholder="+91 98xxx xxxxx" /></label>
            <label><span>Email</span><input name="email" type="email" maxLength={120} autoComplete="email" placeholder="Optional" /></label>
            <label className="full"><span>Preferred time</span>
              <select name="preferred_time_slot" defaultValue="">
                <option value="">Any time works</option>
                {SLOTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className="full"><span>Anything we should know</span><textarea name="message" maxLength={600} rows={3} placeholder="Your city, the board, what feels hard right now" /></label>
            <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <button className="btn btn--cta btn--lg full" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Book my free demo'}</button>
            <p className={`demo__msg full ${state}`} role="status">{msg}</p>
          </form>
        </div>
      </div>
    </section>
  );
}

/* ---------- contact ---------- */
function Contact() {
  return (
    <Section id="contact" tint title={<>Visit or <span className="hl">talk to us</span></>}>
      <div className="contact">
        <div className="contact__cards" data-in>
          <a className="ccard" href={CONTACT.phoneHref}><span>{Icon.phone}</span><div><small>Call us</small><b>{PHONE}</b></div></a>
          <a className="ccard ccard--wa" href={CONTACT.whatsapp}><span><WhatsAppGlyph /></span><div><small>WhatsApp</small><b>Chat with us</b></div></a>
          <a className="ccard" href={`mailto:${CONTACT.email}`}><span>{Icon.mail}</span><div><small>Email</small><b>{CONTACT.email}</b></div></a>
          <a className="ccard" href={MAPS} target="_blank" rel="noreferrer"><span>{Icon.pin}</span><div><small>Centre</small><b>{CONTACT.address}</b></div></a>
        </div>
        <div className="contact__map" data-in>
          <iframe title="Map to Raghvyon Academy, Dakshinpuri, New Delhi" src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>
    </Section>
  );
}

/* ---------- footer ---------- */
function Footer({ courses }: { courses: Course[] }) {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot__cta">
          <div><h2>Give your child one free class with us.</h2><p>If it is not right for them, we will tell you honestly.</p></div>
          <div className="foot__cta-btns"><a className="btn btn--cta btn--lg" href={`${HOME}#demo`}>Book free demo</a><a className="btn btn--wa btn--lg" href={CONTACT.whatsapp}><WhatsAppGlyph /> WhatsApp</a></div>
        </div>
        <div className="foot__grid">
          <div className="foot__brand">
            <a className="logo logo--light" href="/"><Mark /><span>Raghvyon<small>Academy</small></span></a>
            <p>Concept-first live classes for Grades 2 to 12. CBSE, ICSE and US curriculum. From Dakshinpuri, New Delhi to students in India and the US.</p>
          </div>
          <div><h4>Courses</h4>{courses.map((c) => <a key={c.slug} href={`${HOME}#courses`}>{c.subject}</a>)}</div>
          <div><h4>Academy</h4><a href={`${HOME}#why`}>Why Raghvyon</a><a href={`${HOME}#parents`}>For parents</a><a href={`${HOME}#admission`}>Admission</a><a href={`${HOME}#faq`}>FAQs</a><a href={`${MAIN}/portal`}>Login</a></div>
          <div><h4>Contact</h4><a href={CONTACT.phoneHref}>{PHONE}</a><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><a href={MAPS} target="_blank" rel="noreferrer">{CONTACT.address}</a></div>
        </div>
        <div className="foot__last">
          <span>© {new Date().getFullYear()} Raghvyon Academy. All rights reserved. Photos: Unsplash.</span>
          <span><a href="/privacy">Privacy policy</a> · <a href="/terms">Terms</a></span>
        </div>
      </div>
    </footer>
  );
}

/* ---------- floating contact ---------- */
function Floaters() {
  return (
    <>
      <a className="wa-float" href={CONTACT.whatsapp} aria-label="WhatsApp us"><WhatsAppGlyph /></a>
      <div className="mbar" aria-label="Quick contact">
        <a href={CONTACT.phoneHref}>{Icon.phone}Call</a>
        <a href={CONTACT.whatsapp}><WhatsAppGlyph />WhatsApp</a>
        <a className="mbar__cta" href={`${HOME}#demo`}>Free demo</a>
      </div>
    </>
  );
}

export default function Site() {
  const [courses, setCourses] = useState<Course[]>(FALLBACK_COURSES);
  useEffect(() => {
    fetch('/api/courses').then((r) => (r.ok ? r.json() : null)).then((rows) => Array.isArray(rows) && rows.length && setCourses(rows)).catch(() => {});
  }, []);
  useReveal();
  const learnSlug = location.pathname.match(/^\/learn\/([\w-]+)/)?.[1];
  const learnIndex = /^\/learn\/?$/.test(location.pathname);
  return (
    <div className="rv">
      <a className="skip" href={`${HOME}#main`}>Skip to content</a>
      <Header />
      <main id="main">
        {learnSlug ? <LearnPage slug={learnSlug} /> : learnIndex ? <OnlineSection page /> : <>
        <Hero />
        <Facts />
        <Courses courses={courses} />
        <OnlineSection />
        <Why />
        <TryIt />
        <Parents />
        <Admission />
        <Mentor />
        <Faq />
        <Demo courses={courses} />
        <Contact />
        </>}
      </main>
      <Footer courses={courses} />
      <Floaters />
    </div>
  );
}
