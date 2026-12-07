/* ------------------------------------------------------------------ */
/* HAT CHARACTERS                                                       */
/*                                                                      */
/* Eight cartoon versions of you, one per skill set, drawn as plain SVG */
/* in the same flat, thick-outline style as your astronaut portrait.    */
/* Each one sits on a faceted gem and pops out of the top of it.        */
/*                                                                      */
/* Every face now follows the portrait: deep warm brown skin, heavy      */
/* lids and a sideways glance, thick brows, a handlebar moustache with   */
/* upturned tips, a full beard and goatee, a sharp fade and a cool blue  */
/* rim light on the shadow side. Each role has its own expression and    */
/* an outfit that fits the job.                                          */
/*                                                                      */
/* To replace one with your own artwork, set `art` on that hat in        */
/* MarvelIntro.jsx. Nothing else needs to change.                        */
/* ------------------------------------------------------------------ */

const OUT = "#140d0b"; // outline
const SKIN = "#7a4333"; // sampled from the portrait
const SHADE = "#4a261e";
const LIGHT = "#9a5a43"; // nose and brow highlight
const HAIR = "#1b1210";
const PAPER = "#f4efe8";
const ORANGE = "#e84834";
const BLUE = "#3a6bff";
const GOLD = "#e8b04b";
const MOUTH = "#a85b4a";
const MOUTH_LINE = "#4a1d17";

export const HAT_IDS = [
  "graphic",
  "brand",
  "product",
  "ux",
  "dev",
  "research",
  "marketer",
  "film",
];

// Gem outlines (0 to 100). Wide at the top so a head always fits.
export const GEM_SHAPES = {
  graphic: "30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30",
  brand: "50,3 92,18 92,60 50,97 8,60 8,18",
  product: "25,6 75,6 98,50 75,94 25,94 2,50",
  ux: "50,3 97,38 79,95 21,95 3,38",
  dev: "10,8 90,8 97,50 50,97 3,50",
  research: "50,3 80,12 96,40 90,75 62,97 38,97 10,75 4,40 20,12",
  marketer: "18,6 82,6 97,32 50,97 3,32",
  film: "22,4 78,4 96,22 96,78 78,96 22,96 4,78 4,22",
};

// Plate colour behind each character: your two site colours, alternating
// so the clothes always contrast with the gem.
export const GEM_PLATE = {
  graphic: BLUE,
  brand: ORANGE,
  product: ORANGE,
  ux: BLUE,
  dev: ORANGE,
  research: BLUE,
  marketer: BLUE,
  film: ORANGE,
};

const star = (cx, cy, R, r) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r : R;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(2)},${(cy + Math.sin(a) * rad).toFixed(2)}`);
  }
  return pts.join(" ");
};

/* ---------------- expressions ---------------- */

const EYE_Y = 43.6;
const EYE_L = 42.5;
const EYE_R = 57.5;

const white = (cx, rx, ry) => (
  <ellipse cx={cx} cy={EYE_Y} rx={rx} ry={ry} fill="#f4ece4" stroke={OUT} strokeWidth="1" />
);
const pupil = (cx, dx = 0, dy = 0, r = 1.6) => (
  <g>
    <circle cx={cx + dx} cy={EYE_Y + dy} r={r} fill="#2b150e" />
    <circle cx={cx + dx + 0.5} cy={EYE_Y + dy - 0.6} r=".5" fill="#fff" />
  </g>
);
const lid = (cx, w = 3.8, lift = 3) => (
  <path
    d={`M${cx - w},${EYE_Y - 0.2} Q${cx},${EYE_Y - lift} ${cx + w},${EYE_Y - 0.2}`}
    fill="none"
    stroke={OUT}
    strokeWidth="1.6"
  />
);

const EYES = {
  /* the portrait's look: heavy lids, glancing to the side */
  glance: (
    <g>
      {white(EYE_L, 3.5, 1.9)}
      {white(EYE_R, 3.5, 1.9)}
      {pupil(EYE_L, -1.5, 0.15, 1.5)}
      {pupil(EYE_R, -1.5, 0.15, 1.5)}
      {lid(EYE_L)}
      {lid(EYE_R)}
    </g>
  ),
  wide: (
    <g>
      {white(EYE_L, 3.8, 3)}
      {white(EYE_R, 3.8, 3)}
      {pupil(EYE_L, 0, 0, 1.9)}
      {pupil(EYE_R, 0, 0, 1.9)}
      {lid(EYE_L, 3.8, 3.6)}
      {lid(EYE_R, 3.8, 3.6)}
    </g>
  ),
  squint: (
    <g>
      {white(EYE_L, 3.5, 1.3)}
      {white(EYE_R, 3.5, 1.3)}
      {pupil(EYE_L, 0.4, 0, 1.15)}
      {pupil(EYE_R, 0.4, 0, 1.15)}
      {lid(EYE_L, 3.8, 2)}
      {lid(EYE_R, 3.8, 2)}
    </g>
  ),
  up: (
    <g>
      {white(EYE_L, 3.5, 2.3)}
      {white(EYE_R, 3.5, 2.3)}
      {pupil(EYE_L, 0.9, -0.9, 1.6)}
      {pupil(EYE_R, 0.9, -0.9, 1.6)}
      {lid(EYE_L, 3.8, 3.2)}
      {lid(EYE_R, 3.8, 3.2)}
    </g>
  ),
  /* one eye shut, as if framing a shot */
  wink: (
    <g>
      {white(EYE_L, 3.5, 2.1)}
      {pupil(EYE_L, -1.2, 0.1, 1.6)}
      {lid(EYE_L, 3.8, 3.2)}
      <path d="M53.8,43.6 Q57.5,46.6 61.2,43.6" fill="none" stroke={OUT} strokeWidth="1.8" />
    </g>
  ),
};

const BROW_PATH = {
  cool: "M37.2,39.2 C40,36.8 44.2,36.6 47.8,38.8 M52.2,38.2 C55.8,36.2 60,36.4 62.8,38.6",
  raised: "M37.5,39.2 C40,37.2 44,37 47.6,38.8 M52.4,36 C56,32.6 60,32.8 62.8,35.4",
  up: "M37.5,36.4 C40,33.4 44,33.2 47.6,35.4 M52.4,35.4 C56,33.2 60,33.4 62.5,36.4",
  focus: "M37.5,36.4 C40.6,37.4 44.4,38.6 47.8,40.2 M52.2,40.2 C55.6,38.6 59.4,37.4 62.5,36.4",
  soft: "M37.5,38.6 C40,36.2 44,36 47.6,37.8 M52.4,37.8 C56,36 60,36.2 62.5,38.6",
};

const MOUTHS = {
  smile: (
    <path d="M45.4,61.6 Q50,65.8 54.6,61.6 Q50,63 45.4,61.6 Z" fill={MOUTH} stroke={MOUTH_LINE} strokeWidth=".8" />
  ),
  smirk: (
    <path d="M45.8,62.4 Q50,63.8 54,62.2 Q56.4,60.8 57.4,59.2 Q52,62.8 45.8,62.4 Z" fill={MOUTH} stroke={MOUTH_LINE} strokeWidth=".8" />
  ),
  grin: (
    <g>
      <path d="M44,60.8 Q50,60.2 56,60.8 Q55.6,67.6 50,68 Q44.4,67.6 44,60.8 Z" fill="#fff" stroke={MOUTH_LINE} strokeWidth=".9" />
      <path d="M45.6,64.4 Q50,66.8 54.4,64.4 Q54,67.6 50,68 Q46,67.6 45.6,64.4 Z" fill={MOUTH} />
      <path d="M44.4,62.6 L55.6,62.6" stroke={MOUTH_LINE} strokeWidth=".5" />
    </g>
  ),
  o: (
    <ellipse cx="50" cy="63.6" rx="2.1" ry="2.8" fill={MOUTH_LINE} stroke="#2a110d" strokeWidth=".8" />
  ),
  flat: <path d="M45.8,62.4 Q50,62.8 54.2,62" fill="none" stroke={MOUTH_LINE} strokeWidth="1.4" />,
  hmm: <path d="M46,62.6 Q49,62.2 52,63 Q54.2,63.4 55.2,61.6" fill="none" stroke={MOUTH_LINE} strokeWidth="1.4" />,
};

/* ---------------- per-skill costumes ---------------- */

const ROLES = {
  /* Graphic Designer: beret, paint-splattered apron, pencil behind the ear */
  graphic: {
    expr: { eyes: "glance", brows: "raised", mouth: "smirk" },
    shirt: "#3a3f5a",
    under: (
      <g>
        <path d="M36,76 L64,76 L67,101 L33,101 Z" fill="#e9e3d8" stroke={OUT} strokeWidth="1.3" />
        <path d="M43,76 L41,70 M57,76 L59,70" stroke={OUT} strokeWidth="1.3" fill="none" />
        <circle cx="42" cy="86" r="2.6" fill={ORANGE} />
        <circle cx="55" cy="91" r="2.1" fill={BLUE} />
        <circle cx="48" cy="96" r="1.7" fill={GOLD} />
        <circle cx="58" cy="83" r="1.3" fill={ORANGE} />
        <circle cx="39" cy="94" r="1.1" fill={BLUE} />
      </g>
    ),
    headwear: (
      <g>
        <path
          d="M28,29 C26,15 40,10 52,10 C65,10 75,16 72,29 C62,25 38,25 28,29 Z"
          fill={ORANGE}
          stroke={OUT}
          strokeWidth="1.6"
        />
        <path
          d="M28.4,29 C38,25.4 62,25.4 72,29 C71.6,31.6 70.6,32.6 69,33 C60,29.6 40,29.6 31,33 C29.4,32.6 28.6,31.6 28.4,29 Z"
          fill="#b92f20"
          stroke={OUT}
          strokeWidth="1.4"
        />
        <path d="M51,10 L52.5,5.5" stroke={OUT} strokeWidth="2.4" fill="none" />
        <path d="M37,17 C41,14 46,13 50,13" stroke="#ff8a6e" strokeWidth="1.6" fill="none" />
        <g transform="rotate(-24 68 41)">
          <rect x="66.6" y="31" width="2.8" height="11" fill={GOLD} stroke={OUT} strokeWidth=".9" />
          <path d="M66.6,31 L68,27.2 L69.4,31 Z" fill={PAPER} stroke={OUT} strokeWidth=".8" />
        </g>
      </g>
    ),
    prop: (
      <g transform="translate(77 81)">
        <path d="M0,-19 L11.5,2 L0,16 L-11.5,2 Z" fill={PAPER} stroke={OUT} strokeWidth="1.6" />
        <path d="M0,-6 L0,4.5" stroke={OUT} strokeWidth="1.5" fill="none" />
        <circle cx="0" cy="8" r="2.4" fill={OUT} />
        <path d="M-7,16 L7,16 L7,21 L-7,21 Z" fill={GOLD} stroke={OUT} strokeWidth="1.5" />
        <path d="M0,-19 L0,-24" stroke={OUT} strokeWidth="1.6" fill="none" />
        <rect x="-2.6" y="-27.6" width="5.2" height="5.2" fill={PAPER} stroke={OUT} strokeWidth="1.3" />
      </g>
    ),
  },

  /* Brand Designer: tailored blazer, pocket square, gold glasses, a star */
  brand: {
    expr: { eyes: "glance", brows: "soft", mouth: "smirk" },
    shirt: "#1d2547",
    under: (
      <g>
        <path d="M41,73 L50,92 L59,73 Z" fill={PAPER} stroke={OUT} strokeWidth="1.3" />
        <path d="M38,73.5 L49,92 L40,100 L24,100 L22,86 Z" fill="#2a3566" stroke={OUT} strokeWidth="1.3" />
        <path d="M62,73.5 L51,92 L60,100 L76,100 L78,86 Z" fill="#2a3566" stroke={OUT} strokeWidth="1.3" />
        <path d="M30,86 L38,84.6 L37,90 L31,90.6 Z" fill={PAPER} stroke={OUT} strokeWidth="1" />
        <path d="M31,86.4 L34,89 L37,85" fill="none" stroke={ORANGE} strokeWidth="1" />
        <polygon points={star(70, 90, 4.4, 1.9)} fill={GOLD} stroke={OUT} strokeWidth="1" />
      </g>
    ),
    eyewear: (
      <g fill="rgba(255,255,255,.14)" stroke={GOLD} strokeWidth="1.9">
        <circle cx="42.5" cy="43.5" r="6.4" />
        <circle cx="57.5" cy="43.5" r="6.4" />
        <path d="M48.9,42.8 Q50,41.4 51.1,42.8" fill="none" />
        <path d="M36.2,43 L33.2,44.6 M63.8,43 L66.8,44.6" fill="none" />
      </g>
    ),
    prop: (
      <g>
        <polygon points={star(80, 22, 11, 4.6)} fill={GOLD} stroke={OUT} strokeWidth="1.7" />
        <polygon points={star(80, 22, 5.2, 2.2)} fill="#fff2c2" />
        <path d="M93,36 L93,42 M90,39 L96,39" stroke={PAPER} strokeWidth="1.6" fill="none" />
      </g>
    ),
  },

  /* Product Designer: snapback, lanyard with a badge, an isometric cube */
  product: {
    expr: { eyes: "up", brows: "raised", mouth: "hmm" },
    shirt: "#2a3a7a",
    under: (
      <g>
        <path d="M41,74 L47,90 M59,74 L53,90" stroke={ORANGE} strokeWidth="2.2" fill="none" />
        <rect x="43.5" y="86" width="13" height="10" rx="1.8" fill={PAPER} stroke={OUT} strokeWidth="1.2" />
        <circle cx="50" cy="90.4" r="1.9" fill={BLUE} />
        <path d="M46,94 L54,94" stroke="#c9ced8" strokeWidth="1.2" />
      </g>
    ),
    headwear: (
      <g>
        <path
          d="M32,33 C30,17 40,13 50,13 C60,13 70,17 68,33 C60,29.5 40,29.5 32,33 Z"
          fill={BLUE}
          stroke={OUT}
          strokeWidth="1.6"
        />
        <path
          d="M30.5,32 C39,28.6 61,28.6 69.5,32 C70.5,34.8 65,36.4 50,36.4 C35,36.4 29.5,34.8 30.5,32 Z"
          fill="#2447b8"
          stroke={OUT}
          strokeWidth="1.5"
        />
        <circle cx="50" cy="13" r="1.8" fill="#2447b8" stroke={OUT} strokeWidth="1.2" />
        <polygon points="50,18.5 54.6,21.2 54.6,26.6 50,29.3 45.4,26.6 45.4,21.2" fill={PAPER} stroke={OUT} strokeWidth="1.2" />
      </g>
    ),
    prop: (
      <g strokeLinejoin="round">
        <path d="M77,64 L90,71.5 L77,79 L64,71.5 Z" fill="#9db9ff" stroke={OUT} strokeWidth="1.5" />
        <path d="M64,71.5 L77,79 L77,95 L64,87.5 Z" fill={BLUE} stroke={OUT} strokeWidth="1.5" />
        <path d="M90,71.5 L77,79 L77,95 L90,87.5 Z" fill="#2447b8" stroke={OUT} strokeWidth="1.5" />
      </g>
    ),
  },

  /* UX Designer: cardigan, sticky notes, thick frames, a wireframe window */
  ux: {
    expr: { eyes: "wide", brows: "up", mouth: "smile" },
    shirt: "#2f3550",
    under: (
      <g>
        <path d="M38,73.5 L47,100 L24,100 L22,86 Z" fill="#2f6f73" stroke={OUT} strokeWidth="1.3" />
        <path d="M62,73.5 L53,100 L76,100 L78,86 Z" fill="#2f6f73" stroke={OUT} strokeWidth="1.3" />
        <circle cx="48" cy="86" r="1.3" fill={PAPER} />
        <circle cx="48" cy="93" r="1.3" fill={PAPER} />
        <rect x="26" y="84" width="9" height="9" fill={GOLD} stroke={OUT} strokeWidth="1" transform="rotate(-8 30 88)" />
        <rect x="64" y="90" width="8" height="8" fill="#ff9db8" stroke={OUT} strokeWidth="1" transform="rotate(7 68 94)" />
      </g>
    ),
    eyewear: (
      <g fill="rgba(255,255,255,.14)" stroke={OUT} strokeWidth="2.1">
        <rect x="36.6" y="39.2" width="11.4" height="9.6" rx="2.2" />
        <rect x="52" y="39.2" width="11.4" height="9.6" rx="2.2" />
        <path d="M48,43 L52,43" fill="none" />
        <path d="M36.6,42 L33.2,43.6 M63.4,42 L66.8,43.6" fill="none" />
      </g>
    ),
    prop: (
      <g>
        <rect x="58" y="65" width="33" height="29" rx="3.5" fill={PAPER} stroke={OUT} strokeWidth="1.5" />
        <path d="M58,72 L91,72" stroke={OUT} strokeWidth="1.3" fill="none" />
        <circle cx="62.2" cy="68.6" r="1.1" fill={ORANGE} />
        <circle cx="66" cy="68.6" r="1.1" fill={GOLD} />
        <circle cx="69.8" cy="68.6" r="1.1" fill={BLUE} />
        <rect x="61" y="75" width="11" height="9" rx="1.2" fill="#9db9ff" stroke={OUT} strokeWidth="1" />
        <rect x="75" y="75" width="13" height="3" rx="1" fill="#c9ced8" />
        <rect x="75" y="80.5" width="9" height="3" rx="1" fill="#c9ced8" />
        <rect x="61" y="87" width="27" height="4" rx="1.2" fill="#c9ced8" />
        <path
          d="M80,80 L80,92.5 L83.2,89.6 L86,95.6 L88.4,94.5 L85.7,88.7 L90,88.5 Z"
          fill={ORANGE}
          stroke={OUT}
          strokeWidth="1.3"
        />
      </g>
    ),
  },

  /* Web Developer: headphones, hoodie, a code window and a coffee */
  dev: {
    expr: { eyes: "squint", brows: "focus", mouth: "flat" },
    shirt: "#161a33",
    under: (
      <g>
        <path d="M31,84 C33,72 42,70 50,77 C58,70 67,72 69,84 L60,90 L40,90 Z" fill="#242a52" stroke={OUT} strokeWidth="1.3" />
        <path d="M45,80 L44,93 M55,80 L56,93" stroke={PAPER} strokeWidth="1.3" fill="none" />
        <circle cx="44" cy="94" r="1.5" fill={PAPER} stroke={OUT} strokeWidth=".8" />
        <circle cx="56" cy="94" r="1.5" fill={PAPER} stroke={OUT} strokeWidth=".8" />
      </g>
    ),
    headwear: (
      <g>
        <path d="M32,45 C28,12 72,12 68,45" fill="none" stroke={OUT} strokeWidth="5.2" />
        <path d="M32,45 C28,12 72,12 68,45" fill="none" stroke="#cfd3dc" strokeWidth="3" />
        <rect x="24.5" y="39" width="10" height="16" rx="4" fill="#2c3258" stroke={OUT} strokeWidth="1.5" />
        <rect x="26.6" y="42" width="5.8" height="10" rx="2.6" fill="none" stroke="#59a2ff" strokeWidth="1.4" />
        <rect x="65.5" y="39" width="10" height="16" rx="4" fill="#2c3258" stroke={OUT} strokeWidth="1.5" />
        <rect x="67.6" y="42" width="5.8" height="10" rx="2.6" fill="none" stroke="#59a2ff" strokeWidth="1.4" />
      </g>
    ),
    prop: (
      <g>
        <rect x="59" y="65" width="33" height="27" rx="5.5" fill="#10142c" stroke="#59a2ff" strokeWidth="1.8" />
        <path d="M70,72 L64.5,78.5 L70,85" fill="none" stroke="#59a2ff" strokeWidth="2.4" />
        <path d="M81,72 L86.5,78.5 L81,85" fill="none" stroke="#59a2ff" strokeWidth="2.4" />
        <path d="M78,70.5 L73,86.5" fill="none" stroke={ORANGE} strokeWidth="2.4" />
        <path d="M17,84 L17,96 Q17,99 20,99 L28,99 Q31,99 31,96 L31,84 Z" fill={PAPER} stroke={OUT} strokeWidth="1.5" />
        <path d="M31,87 Q36,87 36,91 Q36,95 31,95" fill="none" stroke={OUT} strokeWidth="1.6" />
        <path d="M21,80 Q19,77 21,74 M26,80 Q24,77 26,74" stroke={PAPER} strokeWidth="1.3" fill="none" />
      </g>
    ),
  },

  /* Researcher: lab coat, tinted lenses, a magnifying glass and a flask */
  research: {
    expr: { eyes: "wide", brows: "up", mouth: "o" },
    shirt: "#eceef3",
    under: (
      <g>
        <path d="M43,73 L50,87 L57,73 Z" fill="#3a3f5a" stroke={OUT} strokeWidth="1.3" />
        <path d="M38,73.5 L47,100 M62,73.5 L53,100" stroke={OUT} strokeWidth="1.3" fill="none" />
        <rect x="64" y="86" width="12" height="9" rx="1.6" fill="none" stroke={OUT} strokeWidth="1.2" />
        <path d="M68,86 L68,82 M72,86 L72,83.5" stroke={ORANGE} strokeWidth="1.8" fill="none" />
      </g>
    ),
    eyewear: (
      <g fill="rgba(143,176,255,.3)" stroke={OUT} strokeWidth="2">
        <circle cx="42.5" cy="43.5" r="6.8" />
        <circle cx="57.5" cy="43.5" r="6.8" />
        <path d="M49.2,42.6 Q50,41.6 50.8,42.6" fill="none" />
        <path d="M35.8,43 L33,44.6 M64.2,43 L67,44.6" fill="none" />
      </g>
    ),
    prop: (
      <g>
        <path d="M79,83 L90,96" stroke={OUT} strokeWidth="6.4" fill="none" />
        <path d="M79,83 L90,96" stroke={GOLD} strokeWidth="3.4" fill="none" />
        <circle cx="72" cy="75" r="11.5" fill="rgba(190,220,255,.5)" stroke={OUT} strokeWidth="3" />
        <circle cx="72" cy="75" r="9.6" fill="none" stroke={PAPER} strokeWidth="1.2" />
        <path d="M65.5,72 C66.5,68.5 69,66.6 72,66.2" stroke={PAPER} strokeWidth="1.8" fill="none" />
        <path d="M22,76 L22,84 L16,98 Q15,101 18,101 L32,101 Q35,101 34,98 L28,84 L28,76 Z" fill="rgba(190,220,255,.45)" stroke={OUT} strokeWidth="1.5" />
        <path d="M17.4,95 L32.6,95 L34,98.4 Q35,101 32,101 L18,101 Q15,101 16,98.4 Z" fill="#4be3a1" stroke={OUT} strokeWidth="1" />
        <rect x="21" y="73" width="8" height="4" rx="1" fill={OUT} />
      </g>
    ),
  },

  /* Marketer: headset, bold shirt with a growth chart, and a megaphone */
  marketer: {
    expr: { eyes: "wide", brows: "up", mouth: "grin" },
    shirt: ORANGE,
    under: (
      <g>
        <path d="M41,73 Q50,82 59,73" fill="none" stroke={OUT} strokeWidth="1.3" />
        <rect x="42" y="88" width="4.4" height="8" fill={PAPER} stroke={OUT} strokeWidth=".9" />
        <rect x="48" y="84" width="4.4" height="12" fill={PAPER} stroke={OUT} strokeWidth=".9" />
        <rect x="54" y="80" width="4.4" height="16" fill={PAPER} stroke={OUT} strokeWidth=".9" />
      </g>
    ),
    headwear: (
      <g>
        <path d="M32.5,45 C28.5,13 71.5,13 67.5,45" fill="none" stroke={OUT} strokeWidth="5" />
        <path d="M32.5,45 C28.5,13 71.5,13 67.5,45" fill="none" stroke="#2c3258" strokeWidth="2.8" />
        <rect x="24.5" y="39" width="10" height="16" rx="4" fill={PAPER} stroke={OUT} strokeWidth="1.5" />
        <rect x="65.5" y="39" width="10" height="16" rx="4" fill={PAPER} stroke={OUT} strokeWidth="1.5" />
        <path d="M70.5,54 C71,64 66,68 57,67.5" fill="none" stroke={OUT} strokeWidth="2.6" />
        <circle cx="56" cy="67.4" r="3" fill={OUT} />
        <circle cx="55.2" cy="66.6" r="1" fill="#59a2ff" />
      </g>
    ),
    prop: (
      <g strokeLinejoin="round">
        <path d="M58,74 L58,86 L65,86 L81,95 L81,65 L65,74 Z" fill={PAPER} stroke={OUT} strokeWidth="1.6" />
        <path d="M65,74 L65,86" stroke={OUT} strokeWidth="1.4" fill="none" />
        <path d="M81,65 C85,65 87,71 87,80 C87,89 85,95 81,95 Z" fill={GOLD} stroke={OUT} strokeWidth="1.6" />
        <path d="M62,86 L64,96 L70,96 L68,90" fill={BLUE} stroke={OUT} strokeWidth="1.4" />
        <path d="M91,71 Q95,80 91,89" fill="none" stroke={GOLD} strokeWidth="2.2" />
      </g>
    ),
  },

  /* Filmmaker: beanie, camera strap, one eye shut, a clapperboard */
  film: {
    expr: { eyes: "wink", brows: "focus", mouth: "smirk" },
    shirt: "#26262c",
    under: (
      <g>
        <path d="M41,73 Q50,82 59,73" fill="none" stroke="#55555e" strokeWidth="1.5" />
        <path d="M40,74 L24,86" stroke={ORANGE} strokeWidth="2.4" fill="none" />
      </g>
    ),
    headwear: (
      <g>
        <path d="M33,29 C31,10 69,10 67,29 Z" fill="#2f3550" stroke={OUT} strokeWidth="1.6" />
        <path d="M31.4,29 L68.6,29 L69.4,36 C60,32.6 40,32.6 30.6,36 Z" fill={ORANGE} stroke={OUT} strokeWidth="1.6" />
        <path d="M40,29.6 L39.6,35 M46,29.6 L45.8,34.4 M52,29.6 L52,34.4 M58,29.6 L58.4,34.4 M64,29.6 L64.6,35" stroke="#b92f20" strokeWidth="1.2" fill="none" />
        <circle cx="50" cy="10" r="3.4" fill={ORANGE} stroke={OUT} strokeWidth="1.4" />
      </g>
    ),
    prop: (
      <g strokeLinejoin="round">
        <rect x="58" y="77" width="33" height="19" rx="1.5" fill="#26262c" stroke={OUT} strokeWidth="1.6" />
        <path d="M63,84 L84,84 M63,89 L80,89" stroke={PAPER} strokeWidth="1.3" fill="none" />
        <g transform="rotate(-13 58 77)">
          <rect x="58" y="69" width="33" height="8" rx="1.2" fill={PAPER} stroke={OUT} strokeWidth="1.6" />
          <path d="M63,69 L67,69 L64,77 L60,77 Z M72,69 L76,69 L73,77 L69,77 Z M81,69 L85,69 L82,77 L78,77 Z" fill={OUT} />
        </g>
        <rect x="12" y="80" width="23" height="15" rx="3" fill="#1b1b22" stroke={OUT} strokeWidth="1.5" />
        <circle cx="23.5" cy="87.5" r="5" fill="#2b3a6a" stroke={OUT} strokeWidth="1.4" />
        <circle cx="23.5" cy="87.5" r="2" fill="#59a2ff" />
        <rect x="15" y="77" width="7" height="3" rx="1" fill={ORANGE} stroke={OUT} strokeWidth="1" />
      </g>
    ),
  },
};

/* ---------------- the shared head and shoulders ---------------- */

const TORSO = "M9,103 C9,86 22,77 38,73 L62,73 C78,77 91,86 91,103 Z";
const HEAD =
  "M33,40 C33,28 40,24 50,24 C60,24 67,28 67,40 L67,52 C67,62 60,69 50,69 C40,69 33,62 33,52 Z";

/**
 * One version of you. Draws in a 0 to 100 box. Pass `clipId` to trim the
 * shoulders to a gem shape (the head, hat and prop are allowed to pop out).
 */
export function Character({ id, clipId }) {
  const role = ROLES[id];
  if (!role) return null;
  const expr = role.expr || { eyes: "glance", brows: "cool", mouth: "smile" };

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <g clipPath={clipId ? `url(#${clipId})` : undefined}>
        <path d={TORSO} fill={role.shirt} stroke={OUT} strokeWidth="1.7" />
        <path d="M50,73 L91,73 L91,103 L58,103 Z" fill="rgba(0,0,0,.18)" />
        {role.under}
      </g>

      {/* neck */}
      <path d="M43,63 L43,74 Q50,80.5 57,74 L57,63 Z" fill="#693a2b" stroke={OUT} strokeWidth="1.4" />

      {/* ears */}
      <circle cx="32.8" cy="47" r="3.3" fill={SKIN} stroke={OUT} strokeWidth="1.3" />
      <circle cx="67.2" cy="47" r="3.3" fill={SKIN} stroke={OUT} strokeWidth="1.3" />

      {/* head, with the portrait's hard light and shadow split */}
      <path d={HEAD} fill={SKIN} />
      <path d="M52.5,24 L57,36 L51.5,48 L55,70 L70,70 L70,24 Z" fill={SHADE} opacity=".6" clipPath="url(#hc-head)" />
      {/* cool blue rim light on the shadow side, like the visor glow */}
      <path d="M66,33 C67.4,43 67,52 63.6,62" fill="none" stroke="#5b8cff" strokeWidth="1.4" opacity=".6" clipPath="url(#hc-head)" />
      {/* warm highlight across the brow and cheek */}
      <path d="M38,31 C42,28.6 47,28.2 51,29" fill="none" stroke={LIGHT} strokeWidth="2" opacity=".55" />
      <path d="M36.4,52 C37,56 38.6,59 41,61" fill="none" stroke={LIGHT} strokeWidth="1.6" opacity=".4" />
      <path d={HEAD} fill="none" stroke={OUT} strokeWidth="1.7" />

      {/* beard, jawline and goatee */}
      <path
        d="M33,48 C33.5,61 40,70 50,70 C60,70 66.5,61 67,48 C65,55 61,61.6 50,62.2 C39,61.6 35,55 33,48 Z"
        fill={HAIR}
      />
      <path d="M44,62.5 C47,64.4 53,64.4 56,62.5 L53.4,72.6 C51.8,74.2 48.2,74.2 46.6,72.6 Z" fill={HAIR} />
      <path d="M33.6,52 C35,58 38.4,64 44,67" fill="none" stroke="#3a2420" strokeWidth=".9" opacity=".7" />

      {/* mouth, then the handlebar moustache over it */}
      {MOUTHS[expr.mouth]}
      <path
        d="M50,56.4 C46.5,53.8 41.5,54 39,57.2 C37.4,59.2 38.8,61.6 41,60.4 C43.6,58.9 46.6,59.9 50,59.1 C53.4,59.9 56.4,58.9 59,60.4 C61.2,61.6 62.6,59.2 61,57.2 C58.5,54 53.5,53.8 50,56.4 Z"
        fill={HAIR}
        stroke={OUT}
        strokeWidth=".8"
      />
      {/* upturned handlebar tips */}
      <path d="M39,57.6 C36,58 34,55.6 35,52.8 M61,57.6 C64,58 66,55.6 65,52.8" fill="none" stroke={OUT} strokeWidth="3.4" />
      <path d="M39,57.6 C36,58 34,55.6 35,52.8 M61,57.6 C64,58 66,55.6 65,52.8" fill="none" stroke={HAIR} strokeWidth="2.1" />

      {/* nose */}
      <path d="M47.4,52.8 C48.6,55.4 51.4,55.4 52.6,52.8" fill="none" stroke={OUT} strokeWidth="1.3" />
      <path d="M50.8,45.5 C51.8,49 52.2,50.6 51.9,52.4" fill="none" stroke={LIGHT} strokeWidth="1.4" opacity=".8" />

      {/* eyes and brows follow this role's expression */}
      {EYES[expr.eyes]}
      <path d={BROW_PATH[expr.brows]} fill="none" stroke={OUT} strokeWidth="3.3" />

      {role.eyewear}

      {/* crisp fade haircut */}
      <path
        d="M33,41 C31,27 40,21 50,21 C60,21 69,27 67,41 C64.6,34.4 58.4,31.4 50,31.4 C41.6,31.4 35.4,34.4 33,41 Z"
        fill={HAIR}
        stroke={OUT}
        strokeWidth="1.2"
      />
      <path d="M38,27 C42,24.4 46,23.6 50,23.6" fill="none" stroke="#3a2c26" strokeWidth="1.4" />

      {role.headwear}
      {role.prop}
    </g>
  );
}

/** A character on its gem, as a standalone SVG. */
export default function GemCharacter({ id, plate, className = "mi-gem" }) {
  const shape = GEM_SHAPES[id];
  const clipId = `hc-gem-${id}`;
  const color = plate || GEM_PLATE[id] || BLUE;

  const pts = shape.split(" ").map((p) => p.split(",").map(Number));
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;

  return (
    <svg viewBox="-10 -14 120 124" className={className} aria-hidden="true" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id={clipId}>
          <polygon points={shape} />
        </clipPath>
        <clipPath id="hc-head">
          <path d={HEAD} />
        </clipPath>
      </defs>

      <polygon points={shape} fill={color} />
      <g clipPath={`url(#${clipId})`}>
        {pts.map(([x, y], i) => {
          const [nx, ny] = pts[(i + 1) % pts.length];
          return (
            <polygon
              key={i}
              points={`${cx},${cy} ${x},${y} ${nx},${ny}`}
              fill={i % 2 ? "rgba(255,255,255,.13)" : "rgba(0,0,0,.16)"}
            />
          );
        })}
        <rect x="0" y="0" width="100" height="40" fill="rgba(255,255,255,.07)" />
      </g>
      <polygon points={shape} fill="none" stroke={OUT} strokeWidth="3.2" strokeLinejoin="round" />

      <Character id={id} clipId={clipId} />
    </svg>
  );
}
