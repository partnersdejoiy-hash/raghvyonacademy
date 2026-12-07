// Drawn illustrations and icons for the public site. Flat shapes in the site palette, no external assets.
import type { ReactNode } from 'react';

const SKIN = '#f2b48c';
const SKIN_2 = '#d9946b';
const HAIR = '#2b211c';
const NAVY = '#16224a';

/** A student at a desk, learning on a laptop whose screen shows the academy's (a+b)² mark. */
export function HeroArt() {
  return (
    <svg viewBox="0 0 560 520" role="img" aria-label="Illustration of a student in a live online class">
      <circle cx="300" cy="270" r="228" fill="#e7eeff" />
      <circle cx="470" cy="110" r="46" fill="#ffe1cc" />
      <circle cx="96" cy="120" r="22" fill="#d8ff3e" />
      {/* floating maths */}
      <g fill="none" stroke="#2453e8" strokeWidth="5" strokeLinecap="round" opacity="0.55">
        <path d="M70 300h28M84 286v28" />
        <path d="M500 330l18 18M518 330l-18 18" />
      </g>
      <text x="420" y="210" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="34" fill="#2453e8" opacity="0.5">π</text>
      <text x="58" y="220" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="28" fill="#f26a1b" opacity="0.7">x²</text>
      {/* chair */}
      <rect x="70" y="300" width="22" height="150" rx="11" fill="#9db4f5" />
      <rect x="70" y="372" width="120" height="20" rx="10" fill="#9db4f5" />
      <rect x="160" y="390" width="12" height="70" rx="6" fill="#7f99e6" />
      <rect x="84" y="390" width="12" height="70" rx="6" fill="#7f99e6" />
      {/* student */}
      <path d="M104 384c0-70 20-118 68-118s70 48 70 118z" fill="#f26a1b" />
      <path d="M140 300l28 8 26-8" fill="none" stroke="#c9520f" strokeWidth="4" strokeLinecap="round" />
      <rect x="158" y="248" width="26" height="26" rx="8" fill={SKIN_2} />
      <circle cx="172" cy="222" r="38" fill={SKIN} />
      <path d="M134 222c-4-34 18-56 44-54 26 1 40 18 38 40-10-10-30-16-50-12-12 2-22 12-32 26z" fill={HAIR} />
      <path d="M136 214c-10 10-10 30 2 40" fill="none" stroke={HAIR} strokeWidth="10" strokeLinecap="round" />
      <circle cx="194" cy="224" r="3.6" fill={HAIR} />
      <path d="M194 240q8 6 14 0" fill="none" stroke={HAIR} strokeWidth="3" strokeLinecap="round" />
      <circle cx="140" cy="230" r="7" fill={SKIN_2} />
      {/* arm to the laptop */}
      <path d="M200 312c26 18 46 40 82 46" fill="none" stroke="#f26a1b" strokeWidth="26" strokeLinecap="round" />
      <circle cx="292" cy="358" r="13" fill={SKIN} />
      {/* desk */}
      <rect x="196" y="372" width="340" height="18" rx="9" fill={NAVY} />
      <rect x="222" y="390" width="14" height="96" rx="7" fill={NAVY} />
      <rect x="494" y="390" width="14" height="96" rx="7" fill={NAVY} />
      {/* laptop */}
      <path d="M300 362h170l-14-120H314z" fill="#cfd8f5" />
      <rect x="318" y="246" width="134" height="100" rx="6" fill={NAVY} />
      <g transform="translate(355 262)">
        <rect width="38" height="38" fill="#d8ff3e" />
        <rect x="42" width="22" height="38" fill="#a9d4ff" />
        <rect y="42" width="38" height="22" fill="#ffc2d1" />
        <rect x="42" y="42" width="22" height="22" fill="#ffc79e" />
      </g>
      <rect x="288" y="360" width="194" height="12" rx="6" fill="#b7c4ef" />
      {/* books and pencils */}
      <rect x="486" y="334" width="44" height="12" rx="3" fill="#a9d4ff" />
      <rect x="480" y="346" width="52" height="13" rx="3" fill="#ffc2d1" />
      <rect x="484" y="359" width="48" height="13" rx="3" fill="#d8ff3e" />
      <rect x="236" y="330" width="30" height="42" rx="6" fill="#ffc79e" />
      <path d="M244 330l-6-30M252 330l2-34M260 330l8-28" stroke={NAVY} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/** The mentor at a whiteboard, explaining (a+b)² with the four blocks. */
export function MentorArt() {
  return (
    <svg viewBox="0 0 520 460" role="img" aria-label="Illustration of the mentor explaining (a+b)² on a whiteboard">
      <rect x="20" y="30" width="480" height="400" rx="32" fill="#fff4ea" />
      {/* board */}
      <rect x="200" y="70" width="270" height="210" rx="14" fill="#ffffff" stroke={NAVY} strokeWidth="6" />
      <g transform="translate(228 96)">
        <rect width="90" height="90" fill="#d8ff3e" />
        <rect x="96" width="54" height="90" fill="#a9d4ff" />
        <rect y="96" width="90" height="54" fill="#ffc2d1" />
        <rect x="96" y="96" width="54" height="54" fill="#ffc79e" />
        <text x="45" y="54" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="24" fill={NAVY}>a²</text>
        <text x="123" y="54" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="20" fill={NAVY}>ab</text>
        <text x="45" y="130" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="20" fill={NAVY}>ab</text>
        <text x="123" y="130" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="20" fill={NAVY}>b²</text>
      </g>
      <rect x="330" y="280" width="10" height="120" fill={NAVY} />
      <rect x="290" y="396" width="90" height="10" rx="5" fill={NAVY} />
      {/* mentor */}
      <path d="M70 430c0-90 22-150 74-150s74 60 74 150z" fill="#2453e8" />
      <path d="M118 290l26 26 26-26" fill="#fff" />
      <rect x="132" y="250" width="26" height="30" rx="8" fill={SKIN_2} />
      <circle cx="145" cy="222" r="40" fill={SKIN} />
      <path d="M104 224c-6-38 16-62 44-62 30 0 46 22 40 50-14-14-40-20-62-12-10 4-18 12-22 24z" fill={HAIR} />
      <circle cx="122" cy="166" r="18" fill={HAIR} />
      <circle cx="160" cy="224" r="3.6" fill={HAIR} />
      <path d="M156 242q8 6 15 0" fill="none" stroke={HAIR} strokeWidth="3" strokeLinecap="round" />
      <path d="M188 320c20-30 34-60 40-96" fill="none" stroke="#2453e8" strokeWidth="24" strokeLinecap="round" />
      <circle cx="230" cy="214" r="12" fill={SKIN} />
      <path d="M236 206l20-16" stroke="#f26a1b" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

/** A phone showing the parent portal: attendance and a leave request waiting for approval. */
export function PortalArt() {
  const days = [1, 1, 1, 2, 1, 0, 0, 1, 1, 1, 1, 3, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 2, 1, 1];
  const fill = ['#eef1f8', '#bff0cf', '#ffe2a8', '#ffc2d1'];
  return (
    <svg viewBox="0 0 360 520" role="img" aria-label="Illustration of the parent portal on a phone, with an attendance calendar and a leave request">
      <rect x="40" y="10" width="280" height="500" rx="40" fill={NAVY} />
      <rect x="54" y="24" width="252" height="472" rx="30" fill="#ffffff" />
      <rect x="140" y="34" width="80" height="12" rx="6" fill={NAVY} />
      <text x="76" y="86" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="18" fill={NAVY}>Attendance</text>
      <text x="76" y="106" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="12" fill="#5b6478">This month</text>
      {days.map((d, i) => (
        <rect key={i} x={76 + (i % 5) * 42} y={122 + Math.floor(i / 5) * 34} width="34" height="26" rx="7" fill={fill[d]} />
      ))}
      <rect x="70" y="306" width="220" height="132" rx="18" fill="#f3f6ff" />
      <text x="88" y="336" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="14" fill={NAVY}>Leave request</text>
      <text x="88" y="358" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="12" fill="#5b6478">Family function, 1 day</text>
      <rect x="88" y="378" width="88" height="40" rx="12" fill="#1f9d55" />
      <text x="132" y="403" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fontSize="13" fill="#fff">Approve</text>
      <rect x="184" y="378" width="88" height="40" rx="12" fill="#ffffff" stroke="#d5dbea" strokeWidth="2" />
      <text x="228" y="403" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fontSize="13" fill={NAVY}>Decline</text>
      <rect x="70" y="452" width="220" height="24" rx="12" fill="#e7eeff" />
    </svg>
  );
}

/** A desk calendar with one day ringed: the demo slot. */
export function CalendarArt() {
  return (
    <svg className="cal-art" viewBox="0 0 300 170" role="img" aria-label="A calendar with the demo day marked">
      <rect x="20" y="20" width="200" height="140" rx="18" fill="#ffffff" />
      <rect x="20" y="20" width="200" height="38" rx="18" fill="#f26a1b" />
      <rect x="20" y="40" width="200" height="18" fill="#f26a1b" />
      <rect x="60" y="8" width="10" height="26" rx="5" fill={NAVY} />
      <rect x="170" y="8" width="10" height="26" rx="5" fill={NAVY} />
      {Array.from({ length: 15 }, (_, i) => (
        <rect key={i} x={38 + (i % 5) * 36} y={70 + Math.floor(i / 5) * 28} width="26" height="18" rx="5" fill={i === 7 ? '#d8ff3e' : '#e7eeff'} />
      ))}
      <circle cx="123" cy="107" r="21" fill="none" stroke="#16224a" strokeWidth="4" />
      <g transform="translate(238 92)">
        <rect width="34" height="34" fill="#d8ff3e" /><rect x="37" width="20" height="34" fill="#a9d4ff" />
        <rect y="37" width="34" height="20" fill="#ffc2d1" /><rect x="37" y="37" width="20" height="20" fill="#ffc79e" />
      </g>
    </svg>
  );
}

/* ---------- icons: 24px, 1.8 stroke, round ---------- */
const I = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const Icon = {
  maths: <I><path d="M4 4h16v16H4z" /><path d="M8 8h3M9.5 6.5v3M14 8h3M8 15.5l3 3M11 15.5l-3 3M14 16h3M14 18h3" /></I>,
  science: <I><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3" /><path d="M7.5 15h9" /></I>,
  english: <I><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19a2 2 0 0 1 2-2h13M9 7h6M9 11h4" /></I>,
  spoken: <I><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.2-4.6A8 8 0 1 1 21 12z" /><path d="M9 11h.01M12 11h.01M15 11h.01" /></I>,
  social: <I><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></I>,
  computer: <I><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4M9 9l-2 2 2 2M15 9l2 2-2 2" /></I>,
  exam: <I><path d="M9 3h6v3H9z" /><path d="M7 5H5v16h14V5h-2" /><path d="M8.5 13l2.5 2.5L16 10.5" /></I>,
  bulb: <I><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z" /></I>,
  group: <I><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.6" /><path d="M16 14.2c2.8.4 5 2.8 5 5.8" /></I>,
  mentor: <I><circle cx="12" cy="7" r="3.5" /><path d="M5 21c0-3.9 3.1-7 7-7s7 3.1 7 7" /><path d="M9.5 14.5L12 18l2.5-3.5" /></I>,
  shield: <I><path d="M12 3l8 3v6c0 5-3.4 8.4-8 9-4.6-.6-8-4-8-9V6z" /><path d="M8.5 12l2.5 2.5L16 9.5" /></I>,
  clock: <I><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></I>,
  board: <I><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M7 20l2-4M17 20l-2-4M7 9h4M7 12h7" /></I>,
  check: <I><path d="M5 12.5l4.5 4.5L19 7.5" /></I>,
  phone: <I><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></I>,
  pin: <I><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></I>,
  mail: <I><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6l8.5 7 8.5-7" /></I>,
  plus: <I><path d="M12 5v14M5 12h14" /></I>,
  arrow: <I><path d="M5 12h14M13 6l6 6-6 6" /></I>,
  home: <I><path d="M4 11l8-7 8 7v9H4z" /><path d="M10 20v-6h4v6" /></I>,
  laptop: <I><rect x="4" y="5" width="16" height="11" rx="1.5" /><path d="M2 19h20" /></I>,
  user: <I><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></I>,
};

export const WhatsAppGlyph = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
);
