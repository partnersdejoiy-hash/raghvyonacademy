// Online courses and test series on the public site: a section on the home page and a page per course at /learn/<slug>.
// Buying happens in the portal (/portal?buy=<slug>), so one login covers classes, notes and online courses.
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { Icon } from './art';

type LCourse = { id: number; slug: string; kind: 'course' | 'tests'; title: string; tagline: string; description: string; grade: string; subject: string; price_paise: number; mrp_paise: number; validity_days: number; cover_url: string | null };
type LCat = LCourse & { lessons: number; tests: number };
type LOutline = { id: number; kind: 'video' | 'note' | 'test'; title: string; duration_min: number; free_preview: boolean };

const pl = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const inr = (p: number) => `₹${(p / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const priceOf = (c: LCourse) => (c.price_paise ? inr(c.price_paise) : 'Free');
/** On lms.raghvyon.co.in the portal and home sections live on the main domain (one login, one session cookie). */
export const MAIN = location.hostname.startsWith('lms.') ? `${location.protocol}//${location.hostname.slice(4)}` : '';
const buyHref = (c: LCourse) => `${MAIN}/portal?buy=${encodeURIComponent(c.slug)}`;
const KIND = { video: 'Video lesson', note: 'Notes', test: 'Timed test' };
const KIND_ICON = { video: Icon.laptop, note: Icon.english, test: Icon.exam };

const Cover = ({ c }: { c: LCourse }) => (
  <div className={`lc__cover lc__cover--${c.kind}`}>
    {c.cover_url ? <img src={c.cover_url} alt="" loading="lazy" /> : <span aria-hidden="true">{c.kind === 'tests' ? Icon.exam : Icon.laptop}</span>}
    <em>{c.kind === 'tests' ? 'Test series' : 'Online course'}{c.grade ? ` · ${c.grade}` : ''}</em>
  </div>
);

/** Tiny Markdown for course descriptions: ## headings, - lists, **bold**, paragraphs. */
function Desc({ text }: { text: string }) {
  const bold = (t: string): ReactNode[] => t.split(/\*\*(.+?)\*\*/g).map((s, i) => (i % 2 ? <b key={i}>{s}</b> : <Fragment key={i}>{s}</Fragment>));
  return (
    <div className="lc__desc">
      {text.split(/\n{2,}/).map((block, i) => {
        const lines = block.split('\n');
        if (lines.every((l) => /^\s*[-*] /.test(l))) return <ul key={i}>{lines.map((l, k) => <li key={k}>{Icon.check}<span>{bold(l.replace(/^\s*[-*] /, ''))}</span></li>)}</ul>;
        if (/^#{1,3} /.test(block)) {
          const [head, ...rest] = lines;
          return <Fragment key={i}><h3>{head.replace(/^#+ /, '')}</h3>{rest.length > 0 && <p>{bold(rest.join(' '))}</p>}</Fragment>;
        }
        return <p key={i}>{bold(block)}</p>;
      })}
    </div>
  );
}

export function OnlineSection({ page }: { page?: boolean }) {
  const [list, setList] = useState<LCat[] | null>(null);
  useEffect(() => { fetch('/api/lms/catalog').then((r) => (r.ok ? r.json() : [])).then(setList).catch(() => setList([])); }, []);
  if (list && !list.length && page) return <section className="sec"><div className="wrap lp__missing"><h1>Online courses are coming soon.</h1><a className="btn btn--cta" href={`${MAIN}/#demo`}>Book a free demo class</a></div></section>;
  if (!list?.length) return null; // nothing published yet: the section stays out of the page
  return (
    <section id="online" className={`sec ${page ? "" : "sec--tint"}`} aria-labelledby="online-t">
      <div className="wrap">
        <header className="sec__head">
          {page ? <h1 id="online-t" className="lp__h1">Learn online with <span className="hl">Raghvyon</span></h1> : <h2 id="online-t">Learn online with <span className="hl">Raghvyon</span></h2>}
          <p>Recorded lessons, chapter notes and timed tests by our teachers. Study at your own pace and see exactly where you stand.</p>
        </header>
        <div className="lcs">
          {list.map((c) => (
            <a key={c.id} className="lc" href={`/learn/${c.slug}`}>
              <Cover c={c} />
              <div className="lc__body">
                <h3>{c.title}</h3>
                {c.tagline && <p>{c.tagline}</p>}
                <small>{[c.lessons && pl(c.lessons, 'lesson'), c.tests && pl(c.tests, 'test')].filter(Boolean).join(' · ')}</small>
                <div className="lc__foot">
                  <span className="lc__price"><b>{priceOf(c)}</b>{c.mrp_paise > c.price_paise && <s>{inr(c.mrp_paise)}</s>}</span>
                  <span className="btn btn--sm btn--soft">{c.price_paise ? 'View' : 'Start free'} {Icon.arrow}</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LearnPage({ slug }: { slug: string }) {
  const [d, setD] = useState<{ course: LCourse; items: LOutline[] } | null | undefined>(undefined);
  useEffect(() => {
    fetch(`/api/lms/courses/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : null)).then((x) => {
      setD(x);
      if (x) document.title = `${x.course.title} · Raghvyon Academy`;
    }).catch(() => setD(null));
  }, [slug]);
  if (d === undefined) return <section className="sec"><div className="wrap"><p>Loading…</p></div></section>;
  if (!d) return (
    <section className="sec"><div className="wrap lp__missing">
      <h1>This course is not available.</h1>
      <p>It may have been moved. See all our online courses and test series.</p>
      <a className="btn btn--cta" href={MAIN ? "/learn" : "/#online"}>See online courses</a>
    </div></section>
  );
  const { course: c, items } = d;
  const tests = items.filter((x) => x.kind === 'test').length;
  const free = items.filter((x) => x.free_preview).length;
  return (
    <>
      <section className="lp__hero">
        <div className="wrap lp__in">
          <div className="lp__copy">
            <a className="lp__back" href={MAIN ? "/learn" : "/#online"}>← All online courses</a>
            <span className="pill">{c.kind === 'tests' ? Icon.exam : Icon.laptop} {c.kind === 'tests' ? 'Test series' : 'Online course'}{c.grade ? ` · ${c.grade}` : ''}{c.subject ? ` · ${c.subject}` : ''}</span>
            <h1>{c.title}</h1>
            {c.tagline && <p className="lp__tag">{c.tagline}</p>}
            <ul className="hero__ticks">
              <li>{Icon.check}{[items.length - tests && pl(items.length - tests, 'lesson'), tests && pl(tests, 'timed test')].filter(Boolean).join(', ') || 'Lessons coming soon'}</li>
              <li>{Icon.check}{c.validity_days ? `${c.validity_days} days access` : 'Lifetime access'}</li>
              {free > 0 && <li>{Icon.check}{free} free preview{free > 1 ? 's' : ''}</li>}
            </ul>
          </div>
          <aside className="lp__buy">
            <Cover c={c} />
            <div className="lp__buyin">
              <span className="lc__price lc__price--lg"><b>{priceOf(c)}</b>{c.mrp_paise > c.price_paise && <s>{inr(c.mrp_paise)}</s>}</span>
              <a className="btn btn--cta btn--lg" href={buyHref(c)}>{c.price_paise ? `Buy now for ${priceOf(c)}` : 'Start free'}</a>
              <small>{c.price_paise ? 'Pay securely by UPI, card or netbanking through DEJOIY Pay. The course opens in your Raghvyon portal right after payment.' : 'Sign in or create a free account and start right away.'}</small>
            </div>
          </aside>
        </div>
      </section>
      <section className="sec">
        <div className="wrap lp__grid">
          <div>
            {c.description && <><h2 className="lp__h">About this {c.kind === 'tests' ? 'test series' : 'course'}</h2><Desc text={c.description} /></>}
            <h2 className="lp__h">What is inside</h2>
            <ol className="lp__list">
              {items.map((x, n) => (
                <li key={x.id}>
                  <span className="lp__n">{n + 1}</span>
                  <span className="lp__t">{x.title}<small>{KIND_ICON[x.kind]}{KIND[x.kind]}{x.duration_min ? ` · ${x.duration_min} min` : ''}</small></span>
                  {x.free_preview ? <a className="lp__free" href={buyHref(c)}>Free preview</a> : <span className="lp__lock" aria-label="Opens after purchase">🔒</span>}
                </li>
              ))}
              {items.length === 0 && <li>Lessons are being added.</li>}
            </ol>
          </div>
          <aside className="lp__side">
            <h3>Questions before you buy?</h3>
            <p>Talk to the mentor on WhatsApp, or book a free live demo class first.</p>
            <a className="btn btn--soft" href={`${MAIN}/#demo`}>Book free demo</a>
          </aside>
        </div>
      </section>
    </>
  );
}
