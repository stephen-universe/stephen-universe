import { useRef, useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRouter } from "next/router";
import Head from "next/head";
import projectDetails from "../../../content/data/projects.json";

const ORANGE = "#e84834";
const TOOLS_PER_ROW = 5;
const ROLE_MAX_CHARS = 24;

/* ------------------------------------------------------------------ */
/* THEMING                                                              */
/* Every project reads meta.theme from projects.json. Anything a theme  */
/* leaves out falls back to DEFAULT_THEME (the orange Nexa look).       */
/*                                                                      */
/*  mode     "light" | "dark" | "alternate" (dark/light slides)         */
/*  layout   "right" | "left" | "alternate"  (where slide images sit)   */
/*  mockup   "auto" | "float" | "none" | browser | laptop | card ...    */
/*  chrome   top-right "Case Study 01/09" strip + eyebrow labels        */
/*  stripe   hazard stripe along the bottom edge                        */
/*  caps     uppercase titles                                           */
/*  muted    optional secondary text color on dark slides               */
/*  fx       { kind, colors, opacity, shape } animated background       */
/*           kinds: blobs | stripes | grid | rings | waves              */
/*                  velvet | social | network                           */
/* ------------------------------------------------------------------ */
const DEFAULT_THEME = {
  mode: "light",
  short: "",
  ink: "#141414",
  paper: "#f9f9f9",
  accentDark: ORANGE,
  accentLight: ORANGE,
  display: "inherit",
  body: "inherit",
  layout: "alternate",
  mockup: "auto",
  chrome: false,
  stripe: false,
  caps: false,
  fx: {
    kind: "blobs",
    colors: [ORANGE, "#ff8a5c", "#ffb199"],
    opacity: 0.4,
  },
};

/* ------------------------------------------------------------------ */
/* Tool icon sources, tried in order until one loads:                   */
/*  1. Your own file: /public/images/tools/<key>.svg (or /public/images)  */
/*  2. Devicon CDN                                                      */
/*  3. Simple Icons CDN                                                 */
/*  4. A small initials badge (the full name never shows as text)       */
/* ------------------------------------------------------------------ */
const dev = (name) => [
  `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${name}/${name}-original.svg`,
  `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${name}/${name}-plain.svg`,
];
const simple = (slug) => `https://cdn.simpleicons.org/${slug}`;

const TOOLS = {
  "next.js": { key: "nextjs", sources: [...dev("nextjs"), simple("nextdotjs")], badge: "Nx" },
  react: { key: "react", sources: [...dev("react"), simple("react")], badge: "Re" },
  typescript: { key: "typescript", sources: [...dev("typescript"), simple("typescript")], badge: "Ts" },
  "tailwind css": { key: "tailwindcss", sources: [...dev("tailwindcss"), simple("tailwindcss")], badge: "Tw" },
  supabase: { key: "supabase", sources: [...dev("supabase"), simple("supabase")], badge: "Sb" },
  tinacms: { key: "tinacms", sources: [simple("tina")], badge: "Ti" },
  javascript: { key: "javascript", sources: [...dev("javascript"), simple("javascript")], badge: "Js" },
  figma: { key: "figma", sources: [...dev("figma"), simple("figma")], badge: "Fi" },
  framer: { key: "framer", sources: [...dev("framermotion"), simple("framer")], badge: "Fr" },
  notion: { key: "notion", sources: [...dev("notion"), simple("notion")], badge: "No" },
  "adobe photoshop": { key: "photoshop", sources: [...dev("photoshop")], badge: "Ps" },
  "adobe illustrator": { key: "illustrator", sources: [...dev("illustrator")], badge: "Ai" },
  "adobe indesign": { key: "indesign", sources: [...dev("indesign")], badge: "Id" },
  "adobe after effects": { key: "aftereffects", sources: [...dev("aftereffects")], badge: "Ae" },
  "adobe xd": { key: "xd", sources: [...dev("xd")], badge: "Xd" },
};

// Short names resolve to the full entry.
const TOOL_ALIASES = {
  photoshop: "adobe photoshop",
  illustrator: "adobe illustrator",
  indesign: "adobe indesign",
  "after effects": "adobe after effects",
  xd: "adobe xd",
};

function lookupTool(name) {
  const k = String(name).toLowerCase().trim();
  return TOOLS[TOOL_ALIASES[k] || k] || null;
}

// Largest title size that still fits the longest word inside its column.
function titleFit(title, caps) {
  const longest = Math.max(1, ...String(title).split(/\s+/).map((w) => w.length));
  return `${(86 / (longest * (caps ? 0.64 : 0.56))).toFixed(1)}cqi`;
}

const BULLET_RE = /^(?:[•●▪◦*-]|\d+[.)])\s+/;

// Placeholder text in the JSON that should never be shown on the page.
const PLACEHOLDER_RE = /not specified|retain the tools|supplied json/i;

function cleanBullet(line) {
  return line.replace(/^\s*(?:[•●▪◦*-]|\d+[.)])\s*/, "").trim();
}

// Any file type: videos render as <video>, everything else (jpg, png,
// webp, avif, svg, gif) renders as <img>, so GIFs animate normally.
function isVideoSrc(src = "") {
  return /\.(mp4|webm|mov|m4v|ogv|ogg)(\?|#|$)/i.test(String(src));
}

// onZoom (optional) makes an image click-to-enlarge.
function MediaFile({ src, alt = "", controls = false, onZoom, onMeta }) {
  if (!src) return null;

  if (isVideoSrc(src)) {
    return (
      <video
        src={src}
        controls={controls}
        muted
        loop
        autoPlay
        playsInline
        aria-label={alt || undefined}
        onLoadedMetadata={(e) => onMeta && onMeta(e.target.videoWidth, e.target.videoHeight)}
      />
    );
  }

  if (onZoom) {
    return (
      <img
        src={src}
        alt={alt}
        className="zoomable"
        ref={(el) => el && el.complete && el.naturalWidth && onMeta && onMeta(el.naturalWidth, el.naturalHeight)}
        onLoad={(e) => onMeta && onMeta(e.target.naturalWidth, e.target.naturalHeight)}
        tabIndex={0}
        role="button"
        title="Click to enlarge"
        onClick={() => onZoom({ src, alt })}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onZoom({ src, alt });
          }
        }}
      />
    );
  }

  return <img src={src} alt={alt} />;
}

// Breaks text into lines of at most `max` characters (spaces and
// punctuation included), splitting only between words when possible.
function wrapLines(text, max = ROLE_MAX_CHARS) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";

  words.forEach((rawWord) => {
    let word = rawWord;

    while (word.length > max) {
      if (line) {
        lines.push(line);
        line = "";
      }
      lines.push(word.slice(0, max));
      word = word.slice(max);
    }

    const next = line ? `${line} ${word}` : word;

    if (next.length <= max) {
      line = next;
    } else {
      lines.push(line);
      line = word;
    }
  });

  if (line) lines.push(line);
  return lines;
}

// Used for slide descriptions where formatted lists may be appropriate.
function renderFormattedText(value) {
  if (!value) return null;

  const lines = String(value).replace(/\\n/g, "\n").split("\n");
  const blocks = [];
  let paragraph = [];
  let bullets = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(
        <p key={`p-${blocks.length}`} className="project-copy-paragraph">
          {paragraph.join(" ")}
        </p>
      );
      paragraph = [];
    }
  };

  const flushBullets = () => {
    if (bullets.length) {
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="project-copy-list">
          {bullets.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      );
      bullets = [];
    }
  };

  lines.forEach((line) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushBullets();
    } else if (BULLET_RE.test(trimmed)) {
      flushParagraph();
      bullets.push(cleanBullet(trimmed));
    } else {
      flushBullets();
      paragraph.push(trimmed);
    }
  });

  flushParagraph();
  flushBullets();

  return blocks;
}

// Goals, Challenges, Solutions: every bullet keeps its bullet and sits on
// its own line.
function renderSectionList(value) {
  if (!value) return null;

  const rawLines = String(value)
    .replace(/\\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const isList =
    rawLines.length > 1 || rawLines.some((line) => BULLET_RE.test(line));

  if (!isList) {
    return <p className="section-plain-text">{cleanBullet(rawLines[0])}</p>;
  }

  return (
    <ul className="section-list">
      {rawLines.map((line, index) => (
        <li key={index}>{cleanBullet(line)}</li>
      ))}
    </ul>
  );
}

function splitDescription(description = "") {
  const source = String(description || "").replace(/\\n/g, "\n");

  const labels =
    /(?:^|\n)\s*(MY ROLE|CORE CHALLENGE|CHALLENGE|SOLUTION|TOOLS(?:\s*&\s*TECHNOLOGIES)?)\s*:?\s*/gim;

  const matches = [...source.matchAll(labels)];
  const sections = {};

  matches.forEach((match, index) => {
    const label = match[1].toLowerCase().replace(/\s+/g, " ");
    const valueStart = match.index + match[0].length;
    const valueEnd =
      index + 1 < matches.length ? matches[index + 1].index : source.length;

    sections[label] = source.slice(valueStart, valueEnd).trim();
  });

  const intro = matches.length
    ? source.slice(0, matches[0].index).trim()
    : source.trim();

  const roleText = (sections["my role"] || "").replace(/\s+/g, " ").trim();
  const toolsText = sections["tools"] || sections["tools & technologies"] || "";

  const tools = PLACEHOLDER_RE.test(toolsText)
    ? []
    : toolsText
        .split(/\n|;|,/)
        .map(cleanBullet)
        .map((item) => item.replace(/[.\s]+$/, ""))
        .filter(Boolean);

  return {
    intro,
    role: PLACEHOLDER_RE.test(roleText) ? "" : roleText,
    tools,
  };
}

/* ------------------------------------------------------------------ */
/* Small inline icons for the Goals / Challenges / Solutions labels     */
/* ------------------------------------------------------------------ */

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

function TargetIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.4" />
    </svg>
  );
}

function MountainIcon() {
  return (
    <svg {...iconProps}>
      <path d="M2.5 20 9.5 7l4.2 7.6 2.1-3.2L21.5 20Z" />
    </svg>
  );
}

function BulbIcon() {
  return (
    <svg {...iconProps}>
      <path d="M9.5 18h5M10.5 21h3" />
      <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.2 1.1 2.2h5c0-1 .5-1.7 1.1-2.2A6 6 0 0 0 12 3Z" />
    </svg>
  );
}

const LABEL_ICONS = {
  Goals: TargetIcon,
  Challenges: MountainIcon,
  Solutions: BulbIcon,
};

function LabeledContent({ label, value }) {
  if (!value) return null;

  const Icon = LABEL_ICONS[label];

  return (
    <div className="labeled-block">
      <span className="labeled-icon" style={{ color: `var(--accent, ${ORANGE})` }}>
        {Icon && <Icon />}
      </span>

      <h3 className="brief-subtitle">{label}:</h3>

      <div className="section-copy">{renderSectionList(value)}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tools: icons only, up to TOOLS_PER_ROW per row.                      */
/* Name shows as alt text, and as a tooltip on hover / focus / click.   */
/* ------------------------------------------------------------------ */

function ToolIcon({ tool }) {
  const entry = lookupTool(tool);
  const sources = entry
    ? [
        `/images/tools/${entry.key}.svg`,
        `/images/${entry.key}.svg`,
        ...entry.sources,
      ]
    : [];

  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Click/tap toggles the name; tapping elsewhere closes it.
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const exhausted = index >= sources.length;
  const badge = entry?.badge || tool.replace(/^adobe\s+/i, "").slice(0, 2);

  return (
    <button
      type="button"
      ref={ref}
      className={`tool-tile ${open ? "is-open" : ""}`}
      onClick={() => setOpen((v) => !v)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      aria-label={tool}
    >
      {exhausted ? (
        <span className="tool-badge" aria-hidden="true">
          {badge}
        </span>
      ) : (
        <img
          key={sources[index]}
          className="tool-icon"
          src={sources[index]}
          alt={tool}
          loading="lazy"
          onError={() => setIndex((i) => i + 1)}
        />
      )}
      <span className="tool-tip" role="tooltip">
        {tool}
      </span>
    </button>
  );
}

function ToolList({ tools }) {
  if (!tools?.length) return null;

  const rows = [];
  for (let i = 0; i < tools.length; i += TOOLS_PER_ROW) {
    rows.push(tools.slice(i, i + TOOLS_PER_ROW));
  }

  return (
    <div className="tool-icon-list">
      {rows.map((row, rowIndex) => (
        <div className="tool-icon-row" key={rowIndex}>
          {row.map((tool) => (
            <ToolIcon tool={tool} key={tool} />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mockup frames: wrap each slide image so it looks presentation-ready. */
/* Choose one per slide with "mockup" in projects.json, per project     */
/* with meta.theme.mockup, or let the slide title pick it ("auto").     */
/* Values: browser | laptop | sketch | card | desk | float | none       */
/* ------------------------------------------------------------------ */
const MOCKUP_RULES = [
  [/website|production showcase|portal|booking/i, "laptop"],
  [/prototyp|interface|design system|screens|app\b|wireframe/i, "browser"],
  [/sketch|exploration|ideation/i, "sketch"],
  [/logo|identity|color|colour|typograph|palette|formats|variations/i, "card"],
  [/stationery|kit|materials|packaging|merchandise/i, "desk"],
];

function pickMockup(section, src, theme) {
  if (section.mockup) return section.mockup;
  if (isVideoSrc(src)) return "float";
  if (theme.mockup && theme.mockup !== "auto") return theme.mockup;
  const hit = MOCKUP_RULES.find(([re]) => re.test(section.title || ""));
  return hit ? hit[1] : "float";
}

function hostOf(link) {
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch (e) {
    return "";
  }
}

function Mockup({ type = "float", host = "", ar = 0, children }) {
  const st = ar ? { "--ar": ar } : undefined;
  if (type === "none") return <div className="mk mk-none" style={st}>{children}</div>;

  if (type === "browser") {
    return (
      <div className="mk mk-browser" style={st}>
        <div className="mk-bar" aria-hidden="true">
          <i /> <i /> <i />
          {host && <span className="mk-url">{host}</span>}
        </div>
        {children}
      </div>
    );
  }

  if (type === "laptop") {
    return (
      <div className="mk mk-laptop" style={st}>
        <div className="mk-lid">
          <span className="mk-cam" aria-hidden="true" />
          {children}
        </div>
        <div className="mk-base" aria-hidden="true" />
      </div>
    );
  }

  return <div className={`mk mk-${type}`} style={st}>{children}</div>;
}

// Slide image: sized from its own proportions so it grows to fill the column.
function MediaBox({ section, src, type, host, mediaLeft, onZoom }) {
  const [ar, setAr] = useState(0);
  return (
    <div className={`project-media-column ${mediaLeft ? "is-media-left" : ""}`}>
      <Mockup type={type} host={host} ar={ar}>
        <MediaFile
          src={src}
          alt={section.title}
          controls
          onZoom={onZoom}
          onMeta={(w, h) => w && h && setAr((p) => (Math.abs(p - w / h) > 0.001 ? w / h : p))}
        />
      </Mockup>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FX layer: the animated, scroll-linked background for each project.   */
/* Everything is positioned in % of the layer, so it spreads across     */
/* all slides. CSS keyframes keep it moving; the parent motion.div      */
/* shifts it with the scroll position.                                  */
/* ------------------------------------------------------------------ */
function FxLayer({ fx, count, speed = 0.5 }) {
  const colors = fx.colors && fx.colors.length ? fx.colors : [ORANGE];
  const c = (i) => colors[i % colors.length];
  const style = { "--fxo": fx.opacity ?? 0.4 };

  /* One continuous drawing that spans every slide. W grows with the layer,
     so curves keep their shape however many slides a project has. */
  const screens = 1 + Math.max(count - 1, 0) * speed;
  const W = Math.round(screens * 1600);
  const line = (fn, step = 40) => {
    let d = "";
    for (let x = 0; x <= W + step; x += step) {
      d += `${x ? "L" : "M"}${x} ${fn(x).toFixed(1)}`;
    }
    return d;
  };
  const art = (children) => (
    <div className="fx-layer" style={style}>
      <svg className="fx-art" viewBox={`0 0 ${W} 900`} preserveAspectRatio="none">
        {children}
      </svg>
    </div>
  );
  const stroke = { fill: "none", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" };

  /* Velvet: black-green satin built from plain CSS gradients, no SVG
     filters. The body is one static element whose gradient tile repeats
     across every slide; two thin sheens glide over it with transform only,
     so the browser never repaints or re-blurs anything while it moves.
     Colors: base black, deep green, brand green, pale highlight. */
  if (fx.kind === "velvet") {
    const rgba = (hex, a) => {
      const h = String(hex).replace("#", "");
      const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    };
    const body = [
      /* satin crests: soft, glossy ridges */
      `linear-gradient(104deg, transparent 30%, ${rgba(c(2), 0.1)} 40%, ${rgba(c(3), 0.08)} 43%, transparent 54%)`,
      `linear-gradient(104deg, transparent 62%, ${rgba(c(2), 0.08)} 71%, ${rgba(c(3), 0.05)} 73%, transparent 82%)`,
      /* valleys: deep shadow between folds */
      `linear-gradient(104deg, transparent 44%, ${rgba(c(0), 0.75)} 54%, transparent 66%)`,
      `linear-gradient(104deg, transparent 8%, ${rgba(c(0), 0.6)} 18%, transparent 30%)`,
      /* body of the cloth: deep green pools */
      `radial-gradient(ellipse 30% 42% at 30% 28%, ${c(1)} 0%, transparent 72%)`,
      `radial-gradient(ellipse 30% 46% at 70% 72%, ${c(1)} 0%, transparent 72%)`,
      `radial-gradient(ellipse 24% 34% at 50% 50%, ${rgba(c(1), 0.7)} 0%, transparent 70%)`,
    ].join(",");
    const sheen = (a) =>
      `radial-gradient(ellipse 14% 40% at 32% 30%, ${rgba(c(2), a)} 0%, transparent 100%), radial-gradient(ellipse 12% 36% at 76% 70%, ${rgba(c(3), a * 0.6)} 0%, transparent 100%)`;
    return (
      <div className="fx-layer" style={style}>
        <span
          className="fx-velvet-body"
          style={{ backgroundColor: c(0), backgroundImage: body }}
        />
        <span
          className="fx-velvet-sheen"
          style={{ backgroundImage: sheen(0.2), animationDuration: "70s" }}
        />
        <span
          className="fx-velvet-sheen is-reverse"
          style={{ backgroundImage: sheen(0.12), animationDuration: "110s" }}
        />
      </div>
    );
  }

  /* Social: profiles joined across every slide, with messages and hearts. */
  if (fx.kind === "social") {
    const total = Math.ceil(W / 270);
    const at = (i) => [i * 270 + 110, (i % 2 ? 710 : 170) + ((i * 83) % 110) - 55];
    return art(
      Array.from({ length: total }).map((_, i) => {
        const [x, y] = at(i);
        const [nx, ny] = at(i + 1);
        const r = 38 + ((i * 17) % 20);
        const mx = (x + nx) / 2;
        return (
          <g key={i}>
            <path {...stroke} className="fx-dash" stroke={c(0)} strokeWidth="1.5" d={`M${x} ${y}C${mx} ${y} ${mx} ${ny} ${nx} ${ny}`} />
            <g className="fx-breathe" style={{ animationDelay: `${-i * 1.3}s` }}>
              <circle {...stroke} cx={x} cy={y} r={r} stroke={c(i % 3 === 2 ? 1 : 0)} strokeWidth="3" />
              <circle cx={x} cy={y - r * 0.22} r={r * 0.27} fill={c(0)} />
              <path d={`M${x - r * 0.52} ${y + r * 0.62}a${r * 0.52} ${r * 0.48} 0 0 1 ${r * 1.04} 0z`} fill={c(0)} />
              {i % 2 === 0 ? (
                <g transform={`translate(${x + r + 8} ${y - r - 34})`}>
                  <path d="M16 0H92a16 16 0 0 1 16 16V30a16 16 0 0 1-16 16H26L4 60l6-20A16 16 0 0 1 0 30V16A16 16 0 0 1 16 0Z" fill={c(0)} />
                  {[32, 54, 76].map((d) => (
                    <circle key={d} cx={d} cy="23" r="6" fill="#fff" />
                  ))}
                </g>
              ) : (
                <path transform={`translate(${x + r + 14} ${y - r - 12})`} d="M20 36C-12 14 2-8 20 7C38-8 52 14 20 36Z" fill={c(1)} />
              )}
            </g>
          </g>
        );
      })
    );
  }

  /* Network: separate points that become one connected system. */
  if (fx.kind === "network") {
    const cols = Math.ceil(W / 230);
    const pts = Array.from({ length: cols * 3 }).map((_, i) => {
      const col = Math.floor(i / 3);
      const row = i % 3;
      return [col * 230 + 90 + ((i * 67) % 90), 150 + row * 300 + ((i * 113) % 130) - 60];
    });
    return art(
      pts.map(([x, y], i) => {
        const p = x / W;
        const links = [pts[i + 3], i % 3 < 2 ? pts[i + 1] : null].filter(
          (q, j) => q && ((i * 37 + j * 53) % 100) / 100 < p * 1.3
        );
        return (
          <g key={i}>
            {links.map((q, j) => (
              <path key={j} {...stroke} className="fx-dash" stroke={c(j)} strokeWidth="1.2" d={`M${x} ${y}H${(x + q[0]) / 2}V${q[1]}H${q[0]}`} />
            ))}
            <rect x={x - 7} y={y - 7} width="14" height="14" rx="4" fill={c(0)} />
          </g>
        );
      })
    );
  }

  if (fx.kind === "blobs") {
    const total = Math.max(5, Math.round(count * 1.4));
    return (
      <div className="fx-layer" style={style}>
        {Array.from({ length: total }).map((_, i) => {
          const size = 26 + ((i * 13) % 22);
          return (
            <span
              key={i}
              className={`fx-blob ${fx.shape === "organic" ? "is-organic" : ""}`}
              style={{
                left: `${((i + 0.5) / total) * 100 + Math.sin(i * 2.3) * 5}%`,
                top: `${8 + ((i * 37) % 70)}%`,
                width: `${size}vmin`,
                height: `${size}vmin`,
                background: `radial-gradient(circle, ${c(i)}, transparent 70%)`,
                animationDuration: `${14 + (i % 4) * 4}s`,
                animationDelay: `${-i * 3}s`,
              }}
            />
          );
        })}
      </div>
    );
  }

  if (fx.kind === "rings") {
    const total = Math.max(4, count);
    return (
      <div className="fx-layer" style={style}>
        {Array.from({ length: total }).map((_, i) => {
          const size = 38 + ((i * 17) % 30);
          return (
            <span
              key={i}
              className="fx-ring"
              style={{
                left: `${((i + 0.5) / total) * 100}%`,
                top: `${15 + ((i * 41) % 60)}%`,
                width: `${size}vmin`,
                height: `${size}vmin`,
                background: `repeating-radial-gradient(circle, transparent 0 14px, ${c(
                  i
                )} 15px 17px)`,
                animationDuration: `${12 + (i % 3) * 5}s`,
                animationDelay: `${-i * 2}s`,
              }}
            />
          );
        })}
      </div>
    );
  }

  if (fx.kind === "stripes") {
    const a = c(0);
    const b = c(1);
    return (
      <div className="fx-layer" style={style}>
        <span
          className="fx-stripes"
          style={{
            background: `repeating-linear-gradient(115deg, ${a} 0 5vw, transparent 5vw 20vw, ${b} 20vw 22vw, transparent 22vw 40vw)`,
          }}
        />
      </div>
    );
  }

  if (fx.kind === "grid") {
    const a = c(0);
    return (
      <div className="fx-layer" style={style}>
        <span
          className="fx-grid"
          style={{
            backgroundImage: `linear-gradient(to right, ${a} 1px, transparent 1px), linear-gradient(to bottom, ${a} 1px, transparent 1px)`,
          }}
        />
      </div>
    );
  }

  /* Water: one green in several tones. Layers roll in opposite directions and
     swell up and down; fine white ripples catch the light. */
  if (fx.kind === "waves") {
    const tiles = Math.ceil(screens) + 1;
    const width = tiles * 1600;
    const crest = (base, amp) => {
      let d = `M0 ${base}`;
      for (let t = 0; t < tiles * 2; t++) {
        const x = t * 800;
        d += `C${x + 130} ${base - amp} ${x + 270} ${base - amp} ${x + 400} ${base}S${x + 670} ${base + amp} ${x + 800} ${base}`;
      }
      return d;
    };
    return (
      <div className="fx-layer" style={style}>
        {[
          { h: 62, base: 60, amp: 42, time: 23, tone: 0.1 },
          { h: 48, base: 56, amp: 36, time: 17, tone: 0.13 },
          { h: 35, base: 54, amp: 34, time: 13, tone: 0.17 },
          { h: 22, base: 52, amp: 30, time: 10, tone: 0.22 },
        ].map((w, i) => (
          <div
            key={i}
            className={`fx-water ${i % 2 ? "is-reverse" : ""}`}
            style={{ height: `${w.h}vh`, width: `${tiles * 200}vw`, animationDuration: `${w.time}s` }}
          >
            <svg className="fx-swell" style={{ animationDelay: `${-i * 1.7}s` }} viewBox={`0 0 ${width} 200`} preserveAspectRatio="none">
              <path d={`${crest(w.base, w.amp)}V260H0Z`} fill={c(0)} fillOpacity={w.tone} />
              <path d={crest(w.base, w.amp)} fill="none" stroke={c(0)} strokeOpacity="0.45" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              <path d={crest(w.base + 22, w.amp * 0.7)} fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

/* ------------------------------------------------------------------ */
/* Logofolio collages. Every slide mixes several marks from meta.logos.  */
/* Each file is inspected once: its empty margins are trimmed and its    */
/* real background is detected (black or white, or the color painted     */
/* into the file). The mark is then always shown on that background, so  */
/* a naming mix-up in the JSON can never put a logo on the wrong ground. */
/* ------------------------------------------------------------------ */
const inspected = new Map();

function inspect(src) {
  if (inspected.has(src)) return inspected.get(src);
  const job = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const k = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * k));
        const h = Math.max(1, Math.round(img.naturalHeight * k));
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        const ctx = cv.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        const px = ctx.getImageData(0, 0, w, h).data;
        const at = (x, y) => (y * w + x) * 4;
        const corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)];
        const clear = corners.filter((i) => px[i + 3] < 40).length >= 3;
        const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
        let bg;
        if (clear) {
          let sum = 0;
          let n = 0;
          for (let i = 0; i < px.length; i += 4) {
            if (px[i + 3] > 128) {
              sum += lum(px[i], px[i + 1], px[i + 2]);
              n++;
            }
          }
          bg = n && sum / n > 140 ? [0, 0, 0] : [255, 255, 255];
        } else {
          bg = [0, 1, 2].map((ch) => Math.round(corners.reduce((a, i) => a + px[i + ch], 0) / 4));
        }
        const empty = (i) =>
          clear
            ? px[i + 3] < 24
            : Math.abs(px[i] - bg[0]) + Math.abs(px[i + 1] - bg[1]) + Math.abs(px[i + 2] - bg[2]) < 40;
        let x0 = w, y0 = h, x1 = -1, y1 = -1;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (!empty(at(x, y))) {
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
          }
        }
        let out = src;
        if (x1 > x0 && y1 > y0) {
          const m = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02);
          const sx = Math.max(0, x0 - m), sy = Math.max(0, y0 - m);
          const sw = Math.min(w, x1 + m + 1) - sx, sh = Math.min(h, y1 + m + 1) - sy;
          const c2 = document.createElement("canvas");
          c2.width = sw;
          c2.height = sh;
          const x2 = c2.getContext("2d");
          x2.fillStyle = `rgb(${bg.join(",")})`;
          if (!clear) x2.fillRect(0, 0, sw, sh);
          x2.drawImage(cv, sx, sy, sw, sh, 0, 0, sw, sh);
          out = c2.toDataURL("image/png");
        }
        resolve({ src: out, bg: `rgb(${bg.join(",")})`, dark: lum(bg[0], bg[1], bg[2]) < 128 });
      } catch (e) {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
  inspected.set(src, job);
  return job;
}

// Returns each logo with .dark (on black) and .light (on white) versions.
function useLogos(list) {
  const key = JSON.stringify(list.map((l) => l.images));
  const [found, setFound] = useState({});

  useEffect(() => {
    let live = true;
    const srcs = list.flatMap((l) => [l.images.black, l.images.white]);
    Promise.all(srcs.map(inspect)).then((res) => {
      if (!live) return;
      const next = {};
      srcs.forEach((s, i) => (next[s] = res[i]));
      setFound(next);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return list.map((l) => {
    const a = found[l.images.black];
    const b = found[l.images.white];
    let dark = { src: l.images.black, bg: "#000", dark: true };
    let light = { src: l.images.white, bg: "#fff", dark: false };
    if (a && b) {
      if (!a.dark && b.dark) {
        dark = b;
        light = a;
      } else {
        dark = a;
        light = b;
      }
    }
    return { ...l, dark, light };
  });
}

const WEIGHTS = [
  { name: "Regular", w: 400 },
  { name: "Medium", w: 500 },
  { name: "Semibold", w: 600 },
];

function Mark({ l, tone, className = "", caption, scale, onZoom }) {
  const v = tone === "w" ? l.light : l.dark;
  return (
    <button
      type="button"
      className={`m ${className}`}
      style={{ background: v.bg, color: v.dark ? "#f4f4f4" : "#111" }}
      aria-label={`Open ${l.title}`}
      onClick={() =>
        onZoom({
          pair: [l.dark, l.light],
          title: l.title,
          description: l.description,
        })
      }
    >
      <span style={{ background: v.bg }}>
        <img
          src={v.src}
          alt={l.title}
          style={{ transform: `scale(${scale * (l.scale || 1)})` }}
        />
      </span>
      {caption && <small>{caption}</small>}
    </button>
  );
}

function Collage({ section, logos: raw, scale = 1, onZoom }) {
  const logos = useLogos(raw);
  const get = (i) => logos[i % logos.length];
  const mark = (i, v = "k", className = "", caption) => (
    <Mark key={`${i}-${v}-${className}`} l={get(i)} tone={v} className={className} caption={caption} scale={scale} onZoom={onZoom} />
  );
  const head = (n, text) => (
    <h4 className="cg-head"><b>{n}</b>{text}</h4>
  );
  const type = section.type;

  if (type === "overview") {
    return (
      <div className="cg cg-overview">
        <div className="ov-copy">
          <h2>Logofolio:<br />Brand Marks</h2>
          <h5>Overview</h5>
          <p>Identity projects across photography, beauty, hospitality, pet care, print, creative services and media.</p>
          <h5>Approach</h5>
          <p>Each mark responds to the character of its business, with a focus on recognition and versatility.</p>
          <h5>Role</h5>
          <p>Identity Design · Logo Design</p>
        </div>
        <div className="ov-marks">{logos.map((l, i) => mark(i, "w", "", `${String(i + 1).padStart(2, "0")} · ${l.title}`))}</div>
      </div>
    );
  }

  if (type === "gallery") {
    return (
      <div className="cg cg-gallery">
        <div className="gl-head">
          <h2>{section.title}</h2>
          <p>Choose a logo to see its black and white versions</p>
        </div>
        <div className="gl-grid">
          {logos.map((l, i) => mark(i, "w", "gl", `${String(i + 1).padStart(2, "0")} · ${l.title}`))}
        </div>
      </div>
    );
  }

  if (type === "index") {
    return (
      <div className="cg cg-index">
        {logos.map((l, i) => mark(i, "k", `ix${i}`, l.title))}
      </div>
    );
  }

  if (type === "mosaic") {
    const rows = [
      [[0, "w"], [6, "k"], [3, "w"], [1, "k"], [7, "w"]],
      [[2, "k"], [4, "w"], [7, "k"], [5, "w"], [0, "k"]],
      [[5, "k"], [1, "w"], [4, "k"], [6, "w"], [2, "w"]],
      [[3, "k"], [7, "w"], [0, "k"], [2, "w"], [6, "k"]],
    ];
    return (
      <div className="cg-mosaic">
        {rows.map((row, r) => (
          <div className="mo-row" key={r}>
            {row.map(([i, v], k) => mark(i, v, `mo${r}${k}`))}
          </div>
        ))}
      </div>
    );
  }

  if (type === "guide") {
    return (
      <div className="cg cg-guide">
        <div className="gd-intro">
          <h2>LOGO<small>PRESENTATION</small></h2>
          <p>A selection of marks shown across presentation, spacing and background use.</p>
        </div>
        <div className="gd-photo"><div className="card3d">{mark(6, "k")}</div></div>
        <div className="gd-box a">{head("01", "Primary mark")}{mark(0, "k")}</div>
        <div className="gd-box b">{head("02", "Alternate mark")}{mark(1, "k")}</div>
        <div className="gd-box c">{head("03", "Clear space")}
          <div className="xgrid">{["a", "b", "c", "d"].map((k) => <em className={k} key={k}>X</em>)}{mark(2, "k")}</div>
        </div>
        <div className="gd-box d">{head("04", "Light background")}<div className="trio">{[3, 4, 5].map((i) => mark(i, "w"))}</div></div>
        <div className="gd-box e">{head("05", "Dark background")}<div className="trio">{[7, 6, 2].map((i) => mark(i, "k"))}</div></div>
      </div>
    );
  }

  if (type === "versions") {
    return (
      <div className="cg cg-versions">
        <div className="vr-main">{mark(1, "w")}</div>
        <div className="vr-label">01. Primary logo</div>
        {[4, 5, 3].map((i, k) => (
          <div className="vr-cell" key={i}>
            {mark(i, "w")}
            <div className="vr-label">{`0${k + 2}. ${get(i).title}`}</div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "angled") {
    const sheet = (title, ids, v, className) => (
      <div className={`sheet ${v === "k" ? "dark" : ""} ${className}`}>
        <h4>{title}</h4>
        <div>{ids.map((i) => mark(i, v))}</div>
      </div>
    );
    return (
      <div className="cg-angled">
        <div className="tilt">
          {sheet("Wordmarks", [0, 1], "w", "s1")}
          {sheet("Our Logos", [2, 6], "k", "s2")}
          {sheet("Hospitality & Care", [3, 4], "w", "s3")}
          {sheet("Creative & Media", [7, 5], "k", "s4")}
          {sheet("Beauty", [1, 2], "w", "s5")}
          {sheet("Selected Marks", [6, 0], "k", "s6")}
        </div>
      </div>
    );
  }

  if (type === "print") {
    return (
      <div className="cg cg-print">
        <header><span>selected logos<br />vol. 1</span><span>identity &amp; logo design<br />collection</span><span>merch &amp; print<br />concepts</span></header>
        <div className="book">
          <div className="page left"><h3>selected<br />brand<br />marks.</h3>{mark(0, "w")}</div>
          <div className="page right">{mark(3, "w")}{mark(5, "w")}<h3>logo<br />collection</h3></div>
        </div>
        <div className="poster-a">{mark(7, "k")}</div>
        <div className="tote">{mark(4, "w")}</div>
        <div className="sticker">{mark(2, "k")}</div>
        <div className="bizcard">{mark(6, "k")}</div>
      </div>
    );
  }

  if (type === "system") {
    return (
      <div className="cg cg-system">
        {[["k", 6], ["w", 1]].map(([v, i]) => (
          <div className={`sy-space ${v}`} key={v}>
            <div className="dash"><i>3X</i><i>3X</i><i>3X</i><i>3X</i>{mark(i, v)}</div>
          </div>
        ))}
        <div className="sy-type">
          <h5>Portfolio typography</h5>
          <h3>Inter Tight</h3>
          <div className="weights">
            {WEIGHTS.map((w) => (
              <div key={w.name} style={{ fontWeight: w.w }}>
                <span>{w.name}</span><b>L</b>
                <p>ABCDEFGHIJKLM<br />NOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz</p>
              </div>
            ))}
          </div>
        </div>
        <div className="sy-kern">
          <h5>Kerning</h5>
          {["VISIONZ", "SEASONS", "WAGGY", "AVX"].map((word) => (
            <div key={word}>
              <span style={{ fontKerning: "none" }}>{word}<small>Unkerned</small></span>
              <span style={{ fontKerning: "normal", letterSpacing: "-0.035em" }}>{word}<small>Tracked and kerned</small></span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

export default function ProjectDetails({ projectData }) {
  const router = useRouter();
  const { slug } = router.query;
  const content = projectData?.project || [];

  // Merge the project's theme over the defaults.
  const rawTheme = projectData?.meta?.theme || {};
  const T = {
    ...DEFAULT_THEME,
    ...rawTheme,
    fx: { ...DEFAULT_THEME.fx, ...(rawTheme.fx || {}) },
  };

  const scrollRef = useRef(null);
  const firstColRef = useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showInstruction, setShowInstruction] = useState(true);
  const [isPortrait, setIsPortrait] = useState(false);
  const [zoom, setZoom] = useState(null);
  const [moreBelow, setMoreBelow] = useState(false);

  // Per-project background from meta.background (image, gif or video).
  // When set, it replaces the generated fx layer.
  const backgroundSrc = projectData?.meta?.background || "";

  // meta.speed is the parallax factor of the fx layer: 1 moves with the
  // slides, below 1 trails behind them.
  const speed = Number(projectData?.meta?.speed) || 0.5;

  // Read-only follower of the existing scroll container. It does not add
  // listeners to it or change how it scrolls; it only lets the background
  // layers move in step with it.
  const { scrollX } = useScroll({ container: scrollRef });
  const baseX = useTransform(scrollX, (value) => -value);
  const fxX = useTransform(scrollX, (value) => -value * speed);

  // Per-slide look: dark/light tint plus the CSS variables the slide uses.
  const slideSkin = (i) => {
    const dark = content[i]?.tone
      ? content[i].tone === "dark"
      : T.mode === "dark" || (T.mode !== "light" && i % 2 === 0);
    return {
      dark,
      bg: dark ? T.ink : T.paper,
      fg: dark ? T.paper : T.ink,
      vars: {
        "--fg": dark ? T.paper : T.ink,
        "--muted": dark ? T.muted || "#B9B4A8" : T.mutedLight || "#4A463E",
        "--accent": dark ? T.accentDark : T.accentLight,
        "--slide-bg": dark ? T.ink : T.paper,
        "--btn-bg": T.btnBg || undefined,
        "--btn-fg": T.btnFg || undefined,
        "--btn-radius": T.btnRadius || "4px",
        "--stripe-a": T.accentDark,
        "--stripe-b": T.stripeB || T.ink,
        "--display": T.display,
        "--title-weight": T.titleWeight || 700,
        "--trim": T.trim || (dark ? T.accentDark : T.accentLight),
        "--mono": T.mono || T.display,
      },
    };
  };

  // Where a slide's image sits. The first slide always keeps the curved
  // media on the right.
  const isMediaLeft = (section, i) => {
    if (i === 0) return false;
    if (section.layout === "media-left") return true;
    if (section.layout === "media-right") return false;
    if (T.layout === "left") return true;
    if (T.layout === "right") return false;
    return i % 2 === 1;
  };

  const uiSkin = slideSkin(Math.min(currentSlide, Math.max(content.length - 1, 0)));

  // Check device orientation
  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(portrait);
    };

    if (typeof window !== "undefined") {
      checkOrientation();
      window.addEventListener("resize", checkOrientation);
      return () => window.removeEventListener("resize", checkOrientation);
    }
  }, []);

  // Esc closes the image viewer
  useEffect(() => {
    if (!zoom) return;
    const onKey = (e) => e.key === "Escape" && setZoom(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  // First slide: show the pulsing arrow only while the left panel has more
  // content below the fold.
  useEffect(() => {
    const el = firstColRef.current;
    if (!el) return undefined;

    const check = () =>
      setMoreBelow(el.scrollHeight - el.scrollTop - el.clientHeight > 12);

    check();
    el.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);

    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(check);
      ro.observe(el);
      Array.from(el.children).forEach((child) => ro.observe(child));
    }

    // Fonts and images can change the height after first paint.
    const timer = setTimeout(check, 600);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(check).catch(() => {});
    }

    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      clearTimeout(timer);
      if (ro) ro.disconnect();
    };
  }, [slug, content.length]);

  const scrollPanelDown = () => {
    const el = firstColRef.current;
    if (el) el.scrollBy({ top: el.clientHeight * 0.8, behavior: "smooth" });
  };

  // ---------------------------------------------------------------
  // HORIZONTAL SCROLL CODE
  // ---------------------------------------------------------------

  // Navigation functions
  const goToSlide = (index) => {
    setShowInstruction(false);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        left: window.innerWidth * index,
        behavior: "smooth",
      });
    }
  };

  const nextSlide = () => {
    if (currentSlide < content.length - 1) {
      goToSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      goToSlide(currentSlide - 1);
    }
  };

  // Scroll handling
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      const slideIndex = Math.round(container.scrollLeft / window.innerWidth);
      setCurrentSlide(slideIndex);
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  // Wheel handling for horizontal scroll. A text panel that still has room
  // to scroll in the wheel's direction scrolls itself first; once it hits
  // the top or bottom, the wheel moves the slides again.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      if (e.deltaY === 0) return;

      const panel = e.target.closest ? e.target.closest(".project-text-column") : null;
      if (panel && panel.scrollHeight > panel.clientHeight + 1) {
        const atTop = panel.scrollTop <= 0;
        const atBottom =
          panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1;
        if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBottom)) return;
      }

      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  // Prevent body scroll
  useEffect(() => {
    const originalBodyStyle = document.body.style.overflow;
    const originalHtmlStyle = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalBodyStyle;
      document.documentElement.style.overflow = originalHtmlStyle;
    };
  }, []);

  // ---------------------------------------------------------------
  // END HORIZONTAL SCROLL CODE
  // ---------------------------------------------------------------

  const goBack = () => {
    router.back();
  };

  return (
    <div
      className={`project-details-shell ${uiSkin.dark ? "tone-dark" : "tone-light"}`}
      style={{
        position: "relative",
        height: "100vh",
        width: "100vw",
        backgroundColor: T.paper,
        "--ink": T.ink,
        "--paper": T.paper,
        "--ui-fg": uiSkin.fg,
        "--ui-bg": uiSkin.bg,
        "--ui-accent": uiSkin.vars["--accent"],
      }}
    >
      {T.fonts && (
        <Head>
          <link rel="stylesheet" href={T.fonts} />
        </Head>
      )}

      {/* Background canvas.
          Layer 1 (base): the dark / light tint of every slide, locked to
          the slides. Layer 2 (fx): animated art that trails the scroll at
          meta.speed, so it drifts across slide boundaries. */}
      <div className="canvas-clip" aria-hidden="true">
        <motion.div
          className="canvas-layer"
          style={{ x: baseX, width: `${content.length * 100}vw` }}
        >
          {content.map((_, i) => (
            <div
              key={i}
              className="canvas-tint"
              style={{ background: slideSkin(i).bg }}
            />
          ))}
        </motion.div>

        <motion.div
          className="canvas-layer"
          style={{
            x: fxX,
            width: `${100 + Math.max(content.length - 1, 0) * speed * 100}vw`,
          }}
        >
          {backgroundSrc ? (
            isVideoSrc(backgroundSrc) ? (
              <video
                src={backgroundSrc}
                muted
                loop
                autoPlay
                playsInline
                style={{ opacity: T.fx.opacity ?? 0.4 }}
              />
            ) : (
              <img src={backgroundSrc} alt="" style={{ opacity: T.fx.opacity ?? 0.4 }} />
            )
          ) : (
            <FxLayer fx={T.fx} count={content.length} speed={speed} />
          )}
        </motion.div>
      </div>

      {/* Portrait mode warning */}
      {isPortrait && (
        <div className="portrait-warning">
          <div>
            <h2 style={{ marginBottom: "1rem" }}>
              For A Better Viewing Experience
            </h2>
            <p>Please rotate your device to landscape mode.</p>
          </div>
        </div>
      )}

      {/* Back Button */}
      <button
        onClick={goBack}
        className="backButton"
        aria-label="Back to previous page"
      >
        Back
      </button>

      {/* Navigation Arrows */}
      {currentSlide > 0 && (
        <button
          onClick={prevSlide}
          className="navArrow leftArrow"
          aria-label="Previous slide"
        >
          ←
        </button>
      )}

      {currentSlide < content.length - 1 && (
        <button
          onClick={nextSlide}
          className="navArrow rightArrow"
          aria-label="Next slide"
          data-label="viewed next slide"
        >
          →
        </button>
      )}

      {/* Pill pagination */}
      <nav
        className={`slide-pagination ${uiSkin.dark ? "is-dark" : ""}`}
        aria-label="Project slide navigation"
      >
        <span className="slide-count" aria-live="polite">
          <span className="slide-count-window">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={currentSlide}
                className="slide-count-current"
                initial={{ y: "70%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-70%", opacity: 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
              >
                {currentSlide + 1}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="slide-count-total">/ {content.length}</span>
        </span>

        <div className="slide-pills">
          {content.map((_, index) => {
            const active = currentSlide === index;

            return (
              <motion.button
                key={`slide-pill-${index}`}
                type="button"
                className="slide-pill"
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={active ? "step" : undefined}
                initial={false}
                animate={{
                  width: active ? 30 : 8,
                  backgroundColor: active
                    ? uiSkin.vars["--accent"]
                    : uiSkin.dark
                    ? "rgba(255, 255, 255, 0.35)"
                    : "rgba(41, 40, 36, 0.24)",
                }}
                whileHover={{ scaleY: 1.5 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
              />
            );
          })}
        </div>
      </nav>

      {/* Slides Container */}
      <motion.div
        ref={scrollRef}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{
          display: "flex",
          overflowX: "scroll",
          overflowY: "hidden",
          scrollSnapType: "mandatory",
          height: "100vh",
          width: "100vw",
          position: "relative",
          zIndex: 1,
        }}
      >
        {content.map((section, i) => {
          const isLogofolio = slug === "logofolio";
          const hasImages = isLogofolio && section.images && !section.type;
          const mediaSrc = !isLogofolio ? section.video || section.image : "";
          const isFirstSlide = i === 0 && !isLogofolio;
          const mediaLeft = isMediaLeft(section, i);

          const parsed = isFirstSlide
            ? splitDescription(section.description)
            : { intro: section.description, role: "", tools: [] };

          // Structured role and tools in meta win over text parsed from
          // the description.
          const metaRole = projectData?.meta?.role || "";
          const metaTools = Array.isArray(projectData?.meta?.tools)
            ? projectData.meta.tools
            : [];
          const roleText = isFirstSlide ? metaRole || parsed.role : "";
          const toolItems = isFirstSlide
            ? metaTools.length > 0
              ? metaTools
              : parsed.tools
            : [];

          const roleLines = roleText ? wrapLines(roleText) : [];

          const skin = slideSkin(i);
          const linkLabel = T.short || projectData?.meta?.title || "project";
          const boardType = section.type || null;

          return (
            <section
              key={i}
              style={{
                flex: "0 0 100vw",
                height: "100vh",
                scrollSnapAlign: "start",
                position: "relative",
                background: "transparent",
                color: skin.fg,
                fontFamily: T.body,
                ...skin.vars,
                display: "flex",
                flexDirection: mediaLeft ? "row-reverse" : "row",
                justifyContent: "space-between",
                alignItems: "center",
                /* Wide side padding keeps content clear of the arrows. */
                padding: "2rem clamp(5.5rem, 8vw, 8.5rem)",
                boxSizing: "border-box",
                gap: "2rem",
              }}
            >
              {T.chrome && (
                <div className="cd-chrome" aria-hidden="true">
                  <span>{T.short || projectData.meta.title} / Case Study</span>
                  <span>
                    {String(i + 1).padStart(2, "0")} /{" "}
                    {String(content.length).padStart(2, "0")}
                  </span>
                </div>
              )}
              {T.stripe && <div className="cd-stripe" aria-hidden="true" />}

              {/* First slide: the project's image or video fills the curve */}
              {isFirstSlide && (
                <div
                  className={`first-slide-media ${
                    mediaSrc ? "" : "first-slide-media-empty"
                  }`}
                >
                  <MediaFile src={mediaSrc} alt={section.title} />
                </div>
              )}

              {boardType && (
                <Collage section={section} logos={projectData.meta.logos || []} scale={projectData.meta.logoScale || 1} onZoom={setZoom} />
              )}

              {/* Text Content */}
              {!boardType && (
              <div
                ref={isFirstSlide ? firstColRef : undefined}
                className={`project-text-column project-text-column-themed ${
                  isFirstSlide ? "project-text-column-first" : ""
                } ${hasImages ? "project-text-column-logos" : ""} ${
                  section.ghost ? "project-text-column-hero" : ""
                }`}
              >
                {section.ghost && (
                  <div className="ghost-num" aria-hidden="true">
                    {section.ghost}
                  </div>
                )}

                {(T.chrome || section.chapter) && (
                  <div className="cd-eyebrow">
                    {section.chapter
                      ? section.chapter
                      : isFirstSlide
                      ? (projectData.meta.tags || []).join(" · ")
                      : String(i + 1).padStart(2, "0")}
                  </div>
                )}

                <h2
                  className={`portfolio-title cd-title ${T.caps ? "is-caps" : ""} ${
                    section.ghost ? "is-hero" : ""
                  }`}
                  style={{ "--title-fit": titleFit(section.title, T.caps) }}
                >
                  {section.title}
                </h2>

                {section.tagline && <p className="cd-tagline">{section.tagline}</p>}

                {section.story && (
                  <blockquote
                    className={`cd-story ${currentSlide === i ? "is-live" : ""}`}
                  >
                    {section.story}
                  </blockquote>
                )}

                <div className="brief-description project-copy">
                  {renderFormattedText(parsed.intro)}
                </div>

                {section.ghost && (
                  <div className="hero-tags">
                    {(projectData.meta.tags || []).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                )}

                {section.showPalette &&
                  Array.isArray(projectData.meta.palette) && (
                    <div className="cd-swatches">
                      {projectData.meta.palette.map((c) => (
                        <span className="cd-swatch" key={c.name}>
                          <i style={{ background: c.color }} />
                          {c.name}
                        </span>
                      ))}
                    </div>
                  )}

                {isFirstSlide && <div className="intro-rule" />}

                {/* Goals, Challenges, Solutions come first */}
                {isFirstSlide && (
                  <div className="gcs-group">
                    <LabeledContent label="Goals" value={section.goals} />
                    <LabeledContent
                      label="Challenges"
                      value={section.challenges}
                    />
                    <LabeledContent
                      label="Solutions"
                      value={section.solutions}
                    />
                  </div>
                )}

                {section.link && (
                  <p className="project-site-link cd-cta">
                    <a
                      data-label={`clicked project link for ${linkLabel}`}
                      href={section.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit Site
                    </a>
                  </p>
                )}

                {/* My Role and Tools sit together at the bottom */}
                {isFirstSlide &&
                  (roleLines.length > 0 || toolItems.length > 0) && (
                    <div className="project-meta-row">
                      {roleLines.length > 0 && (
                        <div className="project-meta-block project-role-block">
                          <h3 className="brief-subtitle">My Role</h3>
                          <div className="section-copy">
                            {roleLines.map((line, index) => (
                              <span className="role-line" key={index}>
                                {line}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {toolItems.length > 0 && (
                        <div className="project-meta-block project-tools-block">
                          <h3 className="brief-subtitle">Tools</h3>
                          <ToolList tools={toolItems} />
                        </div>
                      )}
                    </div>
                  )}

                {/* Pulsing arrow: tells people the left panel scrolls */}
                {isFirstSlide && (
                  <div
                    className={`scroll-cue ${moreBelow ? "is-on" : ""}`}
                    aria-hidden={!moreBelow}
                  >
                    <button
                      type="button"
                      className="scroll-cue-btn"
                      aria-label="Scroll down for more"
                      title="Scroll down for more"
                      tabIndex={moreBelow ? 0 : -1}
                      onClick={scrollPanelDown}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 9l7 7 7-7" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
              )}

              {/* Media Content (slides after the first) */}
              {!isFirstSlide && mediaSrc ? (
                <MediaBox
                  section={section}
                  src={mediaSrc}
                  type={pickMockup(section, mediaSrc, T)}
                  host={hostOf(section.link)}
                  mediaLeft={mediaLeft}
                  onZoom={setZoom}
                />
              ) : hasImages ? (
                <>
                  <div className="logofolio-media-column">
                    <img
                      src={section.images.white}
                      alt={`${section.title} (White)`}
                    />
                  </div>
                  <div className="logofolio-media-column">
                    <img
                      src={section.images.black}
                      alt={`${section.title} (Black)`}
                    />
                  </div>
                </>
              ) : null}

              {/* Instruction Overlay */}
              {i === 0 && showInstruction && (
                <div className="scroll-instruction">
                  Click arrows or scroll horizontally →
                </div>
              )}
            </section>
          );
        })}
      </motion.div>

      {/* Image viewer */}
      <AnimatePresence>
        {zoom && (
          <motion.div
            className="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setZoom(null)}
            role="dialog"
            aria-label={zoom.alt || zoom.title || "Enlarged image"}
          >
            {zoom.pair ? (
              <div className="logo-modal" onClick={(e) => e.stopPropagation()}>
                <h3>{zoom.title}</h3>
                <div className="logo-modal-pair">
                  {zoom.pair.map((v, k) => (
                    <figure key={k}>
                      <img src={v.src} alt={`${zoom.title} on ${v.dark ? "black" : "white"}`} style={{ background: v.bg }} />
                      <figcaption>{v.dark ? "On black" : "On white"}</figcaption>
                    </figure>
                  ))}
                </div>
                {zoom.description && <p>{zoom.description}</p>}
              </div>
            ) : (
              <img src={zoom.src} alt={zoom.alt} />
            )}
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setZoom(null)}
              aria-label="Close enlarged image"
            >
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/*
        "global" is required: scoped styled-jsx styles do not reach elements
        rendered inside child components (ToolList, LabeledContent).
        No scroll or snap rules live in this block.
      */}
      <style jsx global>{`
        /* ---------- Background canvas ---------- */
        .canvas-clip {
          position: absolute;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          overflow: hidden;
          z-index: 0;
          pointer-events: none;
        }

        .canvas-layer {
          position: absolute;
          top: 0;
          left: 0;
          height: 100%;
          will-change: transform;
          display: flex;
        }

        .canvas-tint {
          flex: 0 0 100vw;
          height: 100%;
        }

        .canvas-layer img,
        .canvas-layer video {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        /* ---------- FX art ---------- */
        .fx-layer {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .fx-layer > * {
          position: absolute;
          opacity: var(--fxo, 0.4);
        }

        .fx-blob {
          border-radius: 50%;
          transform: translate(-50%, 0);
          animation: fx-drift 18s ease-in-out infinite alternate;
        }

        .fx-blob.is-organic {
          border-radius: 42% 58% 63% 37% / 41% 44% 56% 59%;
        }

        .fx-ring {
          border-radius: 50%;
          transform: translate(-50%, 0);
          -webkit-mask-image: radial-gradient(circle, #000 38%, transparent 72%);
          mask-image: radial-gradient(circle, #000 38%, transparent 72%);
          animation: fx-pulse 14s ease-in-out infinite alternate;
        }

        .fx-stripes {
          top: -20%;
          left: -10%;
          width: 125%;
          height: 140%;
          animation: fx-sway 24s ease-in-out infinite alternate;
        }

        .fx-grid {
          inset: 0;
          background-size: 6vw 6vw;
          animation: fx-grid 40s linear infinite;
        }

        .fx-wave {
          left: 0;
          bottom: 0;
          width: 100%;
          animation: fx-bob 10s ease-in-out infinite alternate;
        }

        @keyframes fx-drift {
          from { transform: translate(-50%, 0) scale(1); }
          to { transform: translate(calc(-50% + 4vw), -6vh) scale(1.12); }
        }

        @keyframes fx-pulse {
          from { transform: translate(-50%, 0) scale(0.94); }
          to { transform: translate(-50%, -3vh) scale(1.08); }
        }

        @keyframes fx-sway {
          from { transform: translateX(0); }
          to { transform: translateX(-6vw); }
        }

        @keyframes fx-grid {
          from { background-position: 0 0; }
          to { background-position: 6vw 6vw; }
        }

        @keyframes fx-bob {
          from { transform: translateY(0); }
          to { transform: translateY(2.5vh); }
        }

        @media (prefers-reduced-motion: reduce) {
          .fx-blob, .fx-ring, .fx-stripes, .fx-grid, .fx-wave { animation: none; }
        }

        .fx-layer > .fx-art { inset: 0; width: 100%; height: 100%; }
        .fx-flow { animation: fx-flow 13s ease-in-out infinite alternate; }
        .fx-sheen { stroke-dasharray: 360 1500; animation: fx-sheen 15s linear infinite; }
        @keyframes fx-sheen { to { stroke-dashoffset: -1860; } }
        .fx-breathe { animation: fx-breathe 9s ease-in-out infinite alternate; }
        .fx-dash { stroke-dasharray: 7 7; animation: fx-dash 3s linear infinite; }
        .fx-water { position: absolute; left: 0; bottom: 0; animation: fx-water 18s linear infinite; }
        .fx-water.is-reverse { animation-direction: reverse; }
        .fx-water svg { display: block; width: 100%; height: 100%; overflow: visible; }
        .fx-swell { animation: fx-swell 5s ease-in-out infinite alternate; }
        @keyframes fx-swell { from { transform: translateY(-9%) scaleY(1.1); } to { transform: translateY(9%) scaleY(0.88); } }

        @keyframes fx-flow { from { transform: translate(-30px, -14px); } to { transform: translate(30px, 18px); } }
        @keyframes fx-breathe { from { transform: translateY(-7px); } to { transform: translateY(7px); } }
        @keyframes fx-dash { to { stroke-dashoffset: -14; } }
        /* one wave tile is 100vw wide */
        @keyframes fx-water { from { transform: translateX(0); } to { transform: translateX(-100vw); } }

        @media (prefers-reduced-motion: reduce) {
          .fx-flow, .fx-breathe, .fx-dash, .fx-water, .fx-swell, .fx-sheen { animation: none !important; }
        }

        .fx-velvet-body { left: 0; top: 0; width: 100%; height: 100%; background-size: 130vw 100%; background-repeat: repeat-x; }
        .fx-velvet-sheen { left: 0; top: 0; height: 100%; width: calc(100% + 100vw); background-size: 100vw 100%; background-repeat: repeat-x; will-change: transform; animation: fx-water 70s linear infinite; }
        .fx-velvet-sheen.is-reverse { animation-direction: reverse; }
        @media (prefers-reduced-motion: reduce) { .fx-velvet-sheen { animation: none !important; } }

        .intro-rule { box-shadow: 0 3px 0 -1px var(--trim); }

        .promo { min-height: 0; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1.25fr 1fr; gap: 10px; }
        .pm { margin: 0; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 0.4rem; padding: 0.8rem; border-radius: 14px; background: linear-gradient(#26262a, #0d0d0f); overflow: hidden; }
        .pm figcaption { font-family: var(--mono); font-size: 0.66rem; color: #cfcfcf; }
        .pm img { width: 100%; height: 100%; object-fit: contain; }
        .pm-board { grid-column: span 2; }
        .pm-sign { flex: 1; min-height: 0; width: 82%; padding: 8px; box-sizing: border-box; background: #fff; border: 6px solid #3a3a40; box-shadow: 0 0 40px rgba(255, 255, 255, 0.18); }
        .pm-tote { position: relative; flex: 1; min-height: 0; aspect-ratio: 0.85; margin-top: 22px; padding: 12%; box-sizing: border-box; background: #fff; border-radius: 3px 3px 10px 10px; }
        .pm-tote::before { content: ""; position: absolute; left: 27%; right: 27%; bottom: 100%; height: 22px; border: 5px solid #e9e6df; border-bottom: 0; border-radius: 30px 30px 0 0; }
        .pm-sticker { flex: 1; min-height: 0; aspect-ratio: 1; padding: 8%; box-sizing: border-box; border-radius: 50%; background: var(--ink, #000); border: 6px solid #fff; transform: rotate(-9deg); }

        .lightbox:has(.logo-modal) { background: rgba(10, 10, 10, 0.72); }
        .logo-modal { position: relative; width: min(92vw, 980px); max-height: 92vh; overflow: auto; padding: 1.8rem 2rem 1.5rem; border-radius: 18px; background: #fff; color: #111; cursor: default; box-shadow: 0 40px 90px rgba(0, 0, 0, 0.5); }
        .logo-modal h3 { margin: 0 0 1rem; font-size: clamp(1.3rem, 2.3vw, 2rem); font-weight: 600; letter-spacing: -0.02em; color: #111; }
        .logo-modal-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .logo-modal-pair figure { margin: 0; overflow: hidden; border: 1px solid #d9d9d9; border-radius: 10px; }
        .logo-modal .logo-modal-pair img { display: block; width: 100%; max-width: none; max-height: none; aspect-ratio: 4 / 3; padding: 9%; box-sizing: border-box; object-fit: contain; border-radius: 0; }
        .logo-modal figcaption { padding: 0.5rem 0.8rem; border-top: 1px solid #d9d9d9; background: #fff; color: #111; font-family: monospace; font-size: 0.7rem; }
        .logo-modal p { max-width: 68ch; margin: 1rem 0 0; font-size: 0.88rem; line-height: 1.5; color: #333; }

        .cg-mosaic .mo-row:nth-child(n + 4) { display: none; }

        .cg-gallery { grid-template-rows: auto 1fr; gap: 2.2vh; color: #14181a; }
        .gl-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 2rem; }
        .project-details-shell .gl-head h2 { margin: 0; font-size: clamp(1.8rem, 3.4vw, 3.2rem); font-weight: 600; letter-spacing: -0.035em; line-height: 1; color: #14181a; }
        .gl-head p { margin: 0; font-family: var(--mono); font-size: 0.72rem; color: var(--accent); }
        .gl-grid { min-height: 0; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 1fr); gap: 1px; background: #14181a; border: 1px solid #14181a; }
        .gl-grid .m { position: relative; cursor: pointer; }
        .gl-grid .m small { font-family: var(--mono); font-size: 0.66rem; border-top-color: rgba(128, 128, 128, 0.35); }
        .gl-grid .m::after { content: "View both versions ↗"; position: absolute; top: 0.7rem; right: 0.8rem; padding: 0.2rem 0.55rem; border-radius: 999px; background: #14181a; color: #fff; font-family: var(--mono); font-size: 0.62rem; opacity: 0; transition: opacity 0.2s; }
        .gl-grid .m:hover::after, .gl-grid .m:focus-visible::after { opacity: 1; }
        .gl-grid .m img { transition: transform 0.35s ease; }
        .gl-grid .m:hover img { transform: scale(1.06) !important; }

        /* ---------- UI chrome follows the current slide's tone ---------- */
        .project-details-shell.tone-dark .backButton {
          color: var(--ui-fg) !important;
        }

        .project-details-shell.tone-dark .navArrow {
          background: var(--ui-fg) !important;
          color: var(--ui-bg) !important;
          border-color: var(--ui-fg) !important;
        }

        /* ---------- Columns ---------- */
        .project-text-column,
        .project-media-column,
        .logofolio-media-column {
          position: relative;
          z-index: 1;
        }

        .project-text-column {
          container-type: inline-size;
          width: 22%;
          min-width: 180px;
          max-height: 84vh;
          overflow-y: auto;
          overflow-x: hidden;
          padding-right: 0.5rem;
          flex-shrink: 0;
        }

        .project-text-column-themed {
          width: 28%;
        }

        .project-text-column-themed.project-text-column-first,
        .project-text-column-first {
          width: 37%;
          min-width: 260px;
          height: 84vh;
          max-height: 84vh;
          display: flex;
          flex-direction: column;
        }

        .project-text-column-themed.project-text-column-logos {
          width: 22%;
        }

        /* Media fills whatever width the text column leaves behind, so the
           image is as large as the slide allows. */
        .project-media-column {
          flex: 1 1 0;
          height: 84vh;
          min-width: 0;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .project-media-column { container-type: size; }

        .project-media-column .mk {
          width: min(
            calc((100cqw - 1.5rem) / var(--wf, 1)),
            calc((100cqh - var(--ey, 0px) - 1.5rem) * var(--ar, 1.5) + var(--ex, 0px))
          );
          max-width: none;
          max-height: none;
        }

        .project-media-column .mk img,
        .project-media-column .mk video {
          display: block;
          width: 100%;
          height: auto;
          max-width: none;
          max-height: none;
          object-fit: contain;
          border-radius: 12px;
          background: transparent;
        }

        .project-media-column > img,
        .project-media-column > video {
          box-shadow: 0 30px 50px -28px rgba(20, 18, 15, 0.55);
        }

        .project-media-column video {
          background: #000;
        }

        .project-media-column img.zoomable {
          cursor: zoom-in;
        }

        .project-media-column img.zoomable:focus-visible {
          outline: 2px solid var(--accent, ${ORANGE});
          outline-offset: 3px;
        }

        .logofolio-media-column {
          width: 36%;
          height: 75vh;
          min-width: 0;
          display: flex;
          justify-content: center;
          align-items: center;
          flex-shrink: 1;
        }

        .logofolio-media-column img {
          width: 100%;
          height: auto;
          max-height: 100%;
          object-fit: contain;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.22);
          background: #fff;
        }

        /* ---------- Image viewer ---------- */
        .lightbox {
          position: fixed;
          inset: 0;
          z-index: 200;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2.5vh 2.5vw;
          background: rgba(10, 10, 10, 0.88);
          cursor: zoom-out;
        }

        .lightbox img {
          max-width: 95vw;
          max-height: 92vh;
          width: auto;
          height: auto;
          object-fit: contain;
          border-radius: 8px;
        }

        .lightbox-close {
          position: absolute;
          top: 1.2rem;
          right: 1.4rem;
          padding: 0.45rem 1rem;
          border: 1px solid rgba(255, 255, 255, 0.5);
          border-radius: 999px;
          background: transparent;
          color: #fff;
          font-size: 0.8rem;
          cursor: pointer;
        }

        .lightbox-pair {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          cursor: default;
        }

        .lightbox-pair-imgs {
          display: flex;
          gap: 1rem;
          justify-content: center;
        }

        .lightbox-pair-imgs img {
          max-width: 46vw;
          max-height: 66vh;
        }

        .lightbox-cap {
          max-width: 62ch;
          color: #f1f1f1;
          text-align: center;
          font-size: 0.9rem;
          line-height: 1.45;
        }

        .lightbox-cap b {
          display: block;
          margin-bottom: 0.3rem;
          font-size: 1.05rem;
        }

        .lightbox-cap p {
          margin: 0;
          color: #cfcfcf;
        }

        /* ---------- Logofolio collages ---------- */
        .cg { position: relative; z-index: 1; width: 100%; height: 81vh; min-width: 0; display: grid; --line: rgba(128, 128, 128, 0.38); }
        .m { display: flex; flex-direction: column; width: 100%; height: 100%; min-width: 0; min-height: 0; padding: 0; border: 0; color: inherit; font: inherit; text-align: left; cursor: zoom-in; overflow: hidden; }
        .m > span { position: relative; flex: 1; min-height: 0; width: 100%; }
        .m img { position: absolute; inset: 0; width: 100%; height: 100%; padding: 7%; box-sizing: border-box; object-fit: contain; }
        .m.on-k, .m.on-k img { background: #000; }
        .m.on-w, .m.on-w img { background: #fff; }
        .m small { padding: 0.5rem 0.7rem; border-top: 1px solid var(--line); font-size: 0.7rem; }
        .m:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }

        .cg-overview { grid-template-columns: 0.55fr 2.45fr; gap: 2vw; color: #14181a; }
        .ov-copy { align-self: center; }
        .project-details-shell .ov-copy h2 { margin: 0 0 4vh; font-size: clamp(1.5rem, 2.7vw, 2.8rem); font-weight: 600; line-height: 1; text-transform: uppercase; color: #14181a; }
        .ov-copy h5 { margin: 2.4vh 0 0.2rem; font-size: 0.95rem; font-style: italic; font-weight: 500; }
        .ov-copy p { margin: 0; font-size: clamp(0.68rem, 0.85vw, 0.86rem); line-height: 1.45; }
        .ov-marks { min-height: 0; display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(4, 1fr); column-gap: 2vw; }
        .ov-marks .m { padding: 2px 0; border-bottom: 1px solid #b9b9b9; }
        .ov-marks .m:nth-child(n + 7) { border-bottom: 0; }

        .cg-index { grid-template-columns: repeat(5, 1fr); grid-template-rows: 1fr 1fr; border: solid var(--line); border-width: 1px 0 0 1px; }
        .cg-index .m { border: solid var(--line); border-width: 0 1px 1px 0; }
        .cg-index .ix0 { grid-row: span 2; }
        .cg-index .ix7 { grid-column: span 2; }

        section:has(.cg-mosaic, .cg-angled) .cd-chrome { padding: 0.45rem 0.8rem; background: #000; color: #fff; }

        .cg-mosaic { position: absolute; inset: 0; z-index: 0; display: flex; flex-direction: column; justify-content: center; gap: 1.2vw; background: #2d2d2f; overflow: hidden; }
        .mo-row { display: flex; gap: 1.2vw; flex: 0 0 36vh; width: 154vw; margin-left: -27vw; }
        .mo-row:nth-child(even) { margin-left: -17vw; }
        .mo-row .m { flex: 1; }
        .mo-row:nth-child(2) .m:nth-child(3), .mo-row:nth-child(3) .m:nth-child(2) { flex: 1.7; }

        .cg-guide { grid-template-columns: repeat(6, 1fr); grid-template-rows: 0.95fr 1.15fr 1fr; gap: 1px; background: #2c2c2e; border: 1px solid #2c2c2e; color: #f3efe8; }
        .cg-guide > div { min-width: 0; min-height: 0; background: #000; }
        .gd-intro { grid-column: span 2; display: flex; flex-direction: column; justify-content: center; padding: 1.5vw; }
        .project-details-shell .gd-intro h2 { margin: 0; font-size: clamp(1.8rem, 3.4vw, 3.4rem); font-weight: 400; letter-spacing: 0.18em; line-height: 1; color: #f3efe8; }
        .gd-intro h2 small { display: block; font-size: 0.4em; letter-spacing: 0.42em; }
        .gd-intro p { margin: 1rem 0 0; font-size: 0.75rem; opacity: 0.65; }
        .gd-photo { grid-column: span 4; display: grid; place-items: center; overflow: hidden; perspective: 900px; background: radial-gradient(circle at 70% 20%, #55555a, #111 70%) !important; }
        .card3d { width: 52%; height: 78%; transform: rotateX(24deg) rotateZ(-14deg); box-shadow: -30px 40px 50px rgba(0, 0, 0, 0.75); border: 1px solid #3a3a3e; }
        .gd-box { grid-column: span 2; display: flex; flex-direction: column; padding: 0.8vw 1vw; }
        .gd-box.d, .gd-box.e { grid-column: span 3; }
        .gd-box > .m { flex: 1; }
        .cg-head { display: flex; gap: 0.7rem; align-items: center; margin: 0 0 0.5rem; font-size: 0.65rem; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; }
        .cg-head::after { content: ""; flex: 1; height: 1px; background: #444; }
        .xgrid { position: relative; flex: 1; min-height: 0; display: grid; grid-template: 11% 1fr 11% / 9% 1fr 9%; border: 1px solid #555; }
        .xgrid .m { grid-area: 2 / 2; outline: 1px solid #555; }
        .xgrid em { display: grid; place-items: center; font-size: 0.6rem; font-style: normal; border: 1px solid #555; }
        .xgrid .a { grid-area: 1 / 1; } .xgrid .b { grid-area: 1 / 3; } .xgrid .c { grid-area: 3 / 1; } .xgrid .d { grid-area: 3 / 3; }
        .trio { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.8vw; }
        .trio .m { border: 1px solid #444; }

        .cg-versions { grid-template-columns: repeat(3, 1fr); grid-template-rows: 1.7fr auto 1fr; color: #151515; }
        .vr-main { grid-column: 1 / -1; min-height: 0; padding: 1vh 24%; }
        .cg-versions > .vr-label { grid-column: 1 / -1; }
        .vr-label { padding: 0.6rem 1rem; border-top: 1.5px solid #222; border-bottom: 1.5px solid #222; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; }
        .vr-cell { min-height: 0; display: flex; flex-direction: column; }
        .vr-cell + .vr-cell { border-left: 1.5px solid #222; }
        .vr-cell .m { flex: 1; }

        .cg-angled { position: absolute; inset: 0; z-index: 0; overflow: hidden; background: #e9e9e5; }
        .tilt { position: absolute; top: -26vh; left: -8vw; width: 118vw; height: 150vh; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: 1fr 1fr; gap: 2.4vw; transform: rotate(-11deg); }
        .sheet { display: flex; flex-direction: column; min-height: 0; padding: 1.4vw; background: #fff; color: #111; box-shadow: 0 20px 40px -20px rgba(0, 0, 0, 0.4); }
        .sheet.dark { background: #000; color: #fff; }
        .sheet h4 { margin: 0 0 1vh; font-size: 1rem; letter-spacing: 0.14em; text-transform: uppercase; }
        .sheet > div { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 1vw; }
        .sheet.s2, .sheet.s5 { transform: translateY(9vh); }

        .cg-print { grid-template-columns: 1fr 1fr 1fr 1fr; grid-template-rows: auto 1.5fr 1fr; gap: 1.2vw; color: #fff; }
        .cg-print header { grid-column: 1 / -1; display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 600; line-height: 1.1; }
        .cg-print > div { min-width: 0; min-height: 0; }
        .book { grid-column: 1 / 4; grid-row: 2 / 4; display: grid; grid-template-columns: 1fr 1fr; padding: 3vh 5vw; perspective: 1500px; background: radial-gradient(circle at 50% 30%, #2b2f2b, #080a08 75%); }
        .page { min-width: 0; min-height: 0; display: flex; flex-direction: column; padding: 1.4vw; background: #fff; color: #111; }
        .page.left { transform: rotateY(9deg); transform-origin: right; box-shadow: inset -30px 0 30px -24px rgba(0, 0, 0, 0.35); }
        .page.right { transform: rotateY(-9deg); transform-origin: left; box-shadow: inset 30px 0 30px -24px rgba(0, 0, 0, 0.35); }
        .page h3 { margin: 0; font-size: clamp(1.2rem, 2.6vw, 2.6rem); font-weight: 600; line-height: 0.92; letter-spacing: -0.05em; color: #111; }
        .page .m { flex: 1; }
        .poster-a { grid-column: 4; grid-row: 2; padding: 0.7vw; background: #000; border: 1px solid #333; }
        .tote { position: absolute; right: 12.5%; bottom: 0; width: 12%; height: 28%; padding: 0.6vw; background: #fff; border-radius: 3px 3px 12px 12px; }
        .tote::before { content: ""; position: absolute; bottom: 100%; left: 25%; right: 25%; height: 26px; border: 5px solid #ddd9d0; border-bottom: 0; border-radius: 40px 40px 0 0; }
        .sticker { position: absolute; right: 0; bottom: 13%; width: 11vw; height: 11vw; padding: 1.3vw; box-sizing: border-box; border-radius: 50%; background: #000; border: 5px solid #fff; transform: rotate(-10deg); }
        .bizcard { position: absolute; right: 1%; bottom: 0; width: 10vw; height: 10vh; border: 1px solid #555; background: #000; transform: rotate(7deg); }

        .cg-system { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1.05fr; color: #fff; }
        .sy-space { min-height: 0; display: grid; place-items: center; background: #000; border: 1px solid #333; }
        .sy-space.w { background: #fff; color: #222; }
        .dash { position: relative; width: 74%; height: 78%; border: 1px dashed #888; }
        .dash i { position: absolute; font-size: 0.62rem; font-style: normal; }
        .dash i:nth-child(1) { top: -1.4em; left: 50%; } .dash i:nth-child(2) { bottom: -1.4em; left: 50%; }
        .dash i:nth-child(3) { left: -2.2em; top: 45%; } .dash i:nth-child(4) { right: -2.2em; top: 45%; }
        .sy-type, .sy-kern { min-height: 0; padding: 2.4vh 1.5vw 0 0; overflow: hidden; }
        .sy-kern { padding-left: 2vw; }
        .cg-system h5 { margin: 0 0 0.6vh; font-size: 0.72rem; font-weight: 500; color: var(--accent); }
        .sy-type h3 { margin: 0 0 1vh; font-size: clamp(1.6rem, 3.2vw, 3rem); font-weight: 600; line-height: 1; color: #fff; }
        .weights > div { display: grid; grid-template-columns: 5.5rem 3rem 1fr; align-items: center; border-top: 1px solid #444; height: 8.4vh; font-size: 0.75rem; }
        .weights b { font-size: 6vh; font-weight: inherit; line-height: 1; }
        .weights p { margin: 0; font-size: min(1.8vh, 0.85vw); line-height: 1.25; }
        .sy-kern > div { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; border-top: 1px solid #444; padding: 0.8vh 0; }
        .sy-kern span { font-size: min(4.4vh, 2.4vw); font-weight: 600; line-height: 1; }
        .sy-kern small { display: block; margin-top: 0.3vh; font-size: 0.6rem; font-weight: 400; letter-spacing: 0; opacity: 0.55; }

        /* Big title with a ghost number behind it */
        .project-text-column-themed.project-text-column-hero {
          width: 64%;
          max-height: none;
          overflow: visible;
        }

        .ghost-num {
          position: absolute;
          top: -0.1em;
          left: -0.05em;
          z-index: -1;
          font-family: var(--display);
          font-weight: 600;
          font-size: clamp(9rem, 22vw, 20rem);
          line-height: 0.8;
          letter-spacing: -0.06em;
          color: var(--fg);
          opacity: 0.07;
          pointer-events: none;
          user-select: none;
        }

        .project-details-shell .portfolio-title.cd-title.is-hero {
          font-size: clamp(3.4rem, 9vw, 8.5rem) !important;
          font-weight: 500;
          letter-spacing: -0.045em;
          line-height: 0.9 !important;
          margin: 0 0 1.4rem !important;
        }

        .hero-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-top: 1.1rem;
        }

        .hero-tags span {
          padding: 0.25rem 0.8rem;
          border: 1px solid color-mix(in srgb, var(--fg) 35%, transparent);
          border-radius: 999px;
          font-family: var(--mono);
          font-size: 0.72rem;
        }

        /* Story line shown beside each slide's copy */
        .cd-story {
          margin: 0 0 0.9rem;
          padding-left: 0.9rem;
          border-left: 3px solid var(--accent);
          font-family: var(--display);
          font-size: clamp(1.05rem, 1.55vw, 1.55rem);
          font-weight: 700;
          line-height: 1.2;
          color: var(--accent);
        }

        .cd-story.is-live {
          animation: story-in 0.9s ease 0.15s both;
        }

        @keyframes story-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: none; }
        }

        @media (prefers-reduced-motion: reduce) {
          .cd-story.is-live { animation: none; }
        }

        /* ---------- First slide: media fills the curved area ---------- */
        .first-slide-media {
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          width: 56vw;
          z-index: 0;
          overflow: hidden;
          pointer-events: none;
          border-top-left-radius: 38% 55%;
          border-bottom-left-radius: 50% 45%;
          background: var(--ink, #141414);
        }

        .first-slide-media img,
        .first-slide-media video {
          display: block !important;
          width: 100% !important;
          height: 100% !important;
          max-width: none !important;
          max-height: none !important;
          object-fit: cover !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          background: transparent !important;
        }

        /* Shown only when the first slide has no image or video yet */
        .first-slide-media-empty {
          background: radial-gradient(
              circle at 94% 6%,
              var(--accent, ${ORANGE}),
              transparent 38%
            ),
            radial-gradient(
              circle at 72% 100%,
              var(--accent, ${ORANGE}),
              transparent 42%
            ),
            var(--ink, #141414);
        }

        /* ---------- Type ---------- */
        .project-details-shell .project-copy {
          font-size: clamp(0.78rem, 1vw, 1rem) !important;
          line-height: 1.4;
          color: var(--fg, #292824);
        }

        .project-copy-paragraph {
          margin: 0 0 0.45rem;
        }

        .project-copy-list {
          margin: 0.2rem 0 0.45rem;
          padding-left: 1rem;
        }

        .project-copy-list li {
          margin: 0 0 0.22rem;
          padding-left: 0.1rem;
        }

        .intro-rule {
          width: 3.5rem;
          height: 2px;
          margin: 0.4rem 0 0.9rem;
          background: var(--accent, ${ORANGE});
          flex-shrink: 0;
        }

        /* Labels: accent color, larger than the section text */
        .project-details-shell .brief-subtitle {
          color: var(--accent, ${ORANGE}) !important;
          font-size: clamp(0.8rem, 0.98vw, 1rem) !important;
          font-weight: 700;
          line-height: 1.2;
          margin: 0 !important;
          padding: 0 !important;
          text-transform: none;
          letter-spacing: 0;
        }

        /* Section text: smaller than labels */
        .project-details-shell .section-copy,
        .project-details-shell .section-plain-text {
          font-size: clamp(0.66rem, 0.8vw, 0.86rem) !important;
          line-height: 1.4 !important;
          font-weight: 400;
          color: var(--fg, #292824);
        }

        .project-details-shell .section-plain-text {
          margin: 0 !important;
          padding: 0 !important;
          text-indent: 0;
        }

        /* Bullets: each item keeps its bullet and sits on its own line */
        .project-details-shell .section-list {
          margin: 0 !important;
          padding: 0 0 0 1rem !important;
          list-style: disc !important;
        }

        .project-details-shell .section-list li {
          display: list-item !important;
          margin: 0 0 0.2rem !important;
          padding: 0 0 0 0.1rem !important;
          font-size: inherit !important;
          line-height: inherit !important;
        }

        .project-details-shell .section-list li::marker {
          color: var(--accent, ${ORANGE});
        }

        /* ---------- Goals / Challenges / Solutions ---------- */
        .gcs-group {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .labeled-block {
          display: grid;
          grid-template-columns: 1.3rem 1fr;
          column-gap: 0.7rem;
          row-gap: 0.15rem;
          align-items: start;
        }

        .labeled-icon {
          grid-row: 1 / span 2;
          width: 1.3rem;
          height: 1.3rem;
          display: block;
          margin-top: 0.05rem;
        }

        .labeled-icon svg {
          width: 100%;
          height: 100%;
          display: block;
        }

        /* ---------- My Role | Tools row ---------- */
        .project-meta-row {
          margin-top: auto;
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          gap: 0.6rem 1.1rem;
          padding-top: 0.8rem;
        }

        .project-meta-block {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        /* Each block takes only the space it needs */
        .project-role-block,
        .project-tools-block {
          flex: 0 0 auto;
        }

        .project-meta-block + .project-meta-block {
          border-left: 1px solid currentColor;
          border-left-color: color-mix(in srgb, var(--fg) 35%, transparent);
          padding-left: 1.1rem;
        }

        /* Role: never more than 24 characters per line */
        .role-line {
          display: block;
          white-space: nowrap;
        }

        /* Tools: icons only, up to 5 per row */
        .tool-icon-list {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .tool-icon-row {
          display: flex;
          flex-wrap: nowrap;
          align-items: center;
          gap: 0.5rem;
        }

        .tool-tile {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 auto;
          width: clamp(1.5rem, 1.9vw, 2rem);
          height: clamp(1.5rem, 1.9vw, 2rem);
          padding: 0.28rem;
          box-sizing: border-box;
          border: 0;
          border-radius: 0.45rem;
          background: #fff;
          box-shadow: 0 1px 6px rgba(0, 0, 0, 0.12);
          cursor: pointer;
          font-family: inherit;
        }

        .tool-tile:focus-visible {
          outline: 2px solid var(--accent, ${ORANGE});
          outline-offset: 2px;
        }

        .tool-tile img.tool-icon {
          display: block !important;
          width: 100% !important;
          height: 100% !important;
          max-width: 100% !important;
          max-height: 100% !important;
          object-fit: contain !important;
          padding: 0 !important;
          margin: 0 !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          background: transparent !important;
        }

        .tool-badge {
          font-size: clamp(0.5rem, 0.62vw, 0.65rem);
          font-weight: 700;
          color: var(--accent, ${ORANGE});
          line-height: 1;
        }

        /* Name only on hover, keyboard focus, or click/tap */
        .tool-tip {
          position: absolute;
          bottom: calc(100% + 6px);
          left: 50%;
          transform: translate(-50%, 4px);
          padding: 0.25rem 0.55rem;
          border-radius: 999px;
          background: rgba(20, 20, 20, 0.92);
          color: #fff;
          font-size: 0.65rem;
          line-height: 1.2;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.15s, transform 0.15s;
          z-index: 5;
        }

        .tool-tile:hover .tool-tip,
        .tool-tile:focus-visible .tool-tip,
        .tool-tile.is-open .tool-tip {
          opacity: 1;
          transform: translate(-50%, 0);
        }

        /* ---------- Scroll cue: pulsing arrow on the first slide ---------- */
        /* Sticks to the bottom of the scrolling left panel, takes no space,
           and fades out once the person reaches the end. Colors come from the
           project's own accent so it matches the art direction. */
        .scroll-cue {
          position: sticky;
          bottom: 0;
          flex: 0 0 0;
          height: 0;
          align-self: stretch;
          z-index: 6;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.35s ease;
        }

        .scroll-cue.is-on {
          opacity: 1;
        }

        .scroll-cue-btn {
          position: absolute;
          left: 50%;
          bottom: 0.6rem;
          width: 2.6rem;
          height: 2.6rem;
          margin-left: -1.3rem;
          display: grid;
          place-items: center;
          padding: 0;
          border: 1.5px solid var(--accent, ${ORANGE});
          border-radius: 50%;
          background: color-mix(in srgb, var(--slide-bg, #000) 82%, transparent);
          color: var(--accent, ${ORANGE});
          cursor: pointer;
          pointer-events: none;
          -webkit-backdrop-filter: blur(6px);
          backdrop-filter: blur(6px);
          animation: cue-bob 1.6s ease-in-out infinite;
        }

        .scroll-cue.is-on .scroll-cue-btn {
          pointer-events: auto;
        }

        .scroll-cue-btn::after {
          content: "";
          position: absolute;
          inset: -1.5px;
          border: 1.5px solid var(--accent, ${ORANGE});
          border-radius: 50%;
          pointer-events: none;
          animation: cue-ring 1.6s ease-out infinite;
        }

        .scroll-cue-btn svg {
          width: 1.1rem;
          height: 1.1rem;
          display: block;
        }

        .scroll-cue-btn:focus-visible {
          outline: 2px solid var(--accent, ${ORANGE});
          outline-offset: 3px;
        }

        @keyframes cue-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(6px); }
        }

        @keyframes cue-ring {
          0% { transform: scale(1); opacity: 0.7; }
          100% { transform: scale(1.8); opacity: 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          .scroll-cue-btn,
          .scroll-cue-btn::after { animation: none; }
        }

        /* ---------- Art direction details ---------- */
        .cd-chrome {
          position: absolute;
          z-index: 2;
          top: 1.4rem;
          right: clamp(5.5rem, 8vw, 8.5rem);
          display: flex;
          gap: 1.4rem;
          font-family: var(--mono, var(--display));
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--muted);
        }

        .cd-stripe {
          position: absolute;
          z-index: 2;
          left: 0;
          right: 0;
          bottom: 0;
          height: 12px;
          background: repeating-linear-gradient(
            135deg,
            var(--stripe-a) 0 14px,
            var(--stripe-b) 14px 28px
          );
        }

        .cd-eyebrow {
          font-family: var(--display);
          font-size: 0.9rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--accent);
          margin-bottom: 0.4rem;
        }

        .project-details-shell .portfolio-title.cd-title {
          font-family: var(--display) !important;
          font-weight: var(--title-weight, 700);
          font-size: min(clamp(1.9rem, 3.6vw, 3.4rem), var(--title-fit, 99rem)) !important;
          overflow-wrap: break-word;
          line-height: 0.98 !important;
          letter-spacing: -0.02em;
          color: var(--fg) !important;
          text-shadow: none !important;
          margin: 0 0 0.5rem !important;
        }

        .project-details-shell .portfolio-title.cd-title.is-caps {
          text-transform: uppercase;
          line-height: 0.95 !important;
          letter-spacing: 0;
        }

        .cd-tagline {
          margin: 0 0 0.9rem;
          font-family: var(--display);
          font-size: clamp(1rem, 1.5vw, 1.5rem);
          font-weight: 600;
          line-height: 1.1;
          color: var(--accent);
        }

        .project-details-shell .project-copy-paragraph:nth-child(n + 2) {
          color: var(--muted);
        }

        .cd-swatches {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem 1rem;
          margin: 0.6rem 0 0.4rem;
        }

        .cd-swatch {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font-family: var(--display);
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        .cd-swatch i {
          width: 1.5rem;
          height: 1.5rem;
          border-radius: 50%;
          border: 1px solid rgba(128, 128, 128, 0.6);
        }

        /* Themed "Visit Site" button: colors, font and corners come from
           each project's theme (btnBg, btnFg, btnRadius override them). */
        .project-site-link.cd-cta {
          margin-top: 0.9rem;
        }

        .project-site-link.cd-cta a {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0.7rem 1.4rem;
          border-radius: var(--btn-radius, 4px);
          background: var(--btn-bg, var(--accent));
          color: var(--btn-fg, var(--slide-bg));
          font-family: var(--display);
          font-size: 0.95rem;
          font-weight: 700;
          letter-spacing: 0.16em;
          line-height: 1;
          text-decoration: none;
          text-transform: uppercase;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .project-site-link.cd-cta a::after {
          content: "\\2192";
          transition: transform 0.2s ease;
        }

        .project-site-link.cd-cta a:hover,
        .project-site-link.cd-cta a:focus-visible {
          transform: translateY(-2px);
          box-shadow: 0 10px 22px -10px var(--btn-bg, var(--accent));
        }

        .project-site-link.cd-cta a:hover::after,
        .project-site-link.cd-cta a:focus-visible::after {
          transform: translateX(4px);
        }

        /* ---------- Mockup frames ---------- */
        .mk {
          position: relative;
          max-width: 100%;
          max-height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          min-height: 0;
          transition: transform 0.55s cubic-bezier(0.2, 0.8, 0.2, 1),
            box-shadow 0.55s ease;
        }

        /* Only the device frames tilt; flat images stay square so they
           stay as large and as readable as possible. */
        .mk-browser,
        .mk-laptop {
          --tilt: -5deg;
          transform: perspective(1400px) rotateY(var(--tilt)) rotateX(2deg);
        }

        .is-media-left .mk-browser,
        .is-media-left .mk-laptop {
          --tilt: 5deg;
        }

        .mk-browser:hover,
        .mk-laptop:hover {
          transform: perspective(1400px) rotateY(0deg) rotateX(0deg)
            translateY(-4px);
        }

        /* --ex / --ey: the frame's own width and height around the image */
        .mk-browser { --ey: 32px; }
        .mk-laptop { --ex: 20px; --ey: 40px; --wf: 1.12; }
        .mk-card, .mk-desk { --ex: 52px; --ey: 52px; }
        .mk-sketch { --ex: 44px; --ey: 44px; }

        /* Browser window */
        .mk-browser {
          border-radius: 12px;
          overflow: hidden;
          background: #1b1a18;
          box-shadow: 0 34px 60px -24px rgba(20, 18, 15, 0.55),
            0 0 0 1px rgba(20, 18, 15, 0.35);
        }

        .project-media-column .mk-browser img,
        .project-media-column .mk-browser video {
          border-radius: 0;
          background: #fff;
        }

        .mk-bar {
          display: flex;
          align-items: center;
          align-self: stretch;
          gap: 6px;
          flex: 0 0 auto;
          height: 32px;
          padding: 0 12px;
          background: #1b1a18;
        }

        .mk-bar i {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #ff5f57;
        }

        .mk-bar i:nth-child(2) { background: #febc2e; }
        .mk-bar i:nth-child(3) { background: #28c840; }

        .mk-url {
          margin-left: 10px;
          padding: 3px 14px;
          border-radius: 999px;
          background: #2b2926;
          color: #cfc9bc;
          font-size: 0.62rem;
          letter-spacing: 0.02em;
        }

        /* Laptop */
        .mk-laptop {
          filter: drop-shadow(0 34px 34px rgba(20, 18, 15, 0.35));
        }

        .mk-lid {
          position: relative;
          box-sizing: border-box;
          padding: 16px 10px 10px;
          border-radius: 14px 14px 4px 4px;
          background: #0d0d0f;
          box-shadow: inset 0 0 0 1px #2a2a2e;
        }

        .mk-cam {
          position: absolute;
          top: 6px;
          left: 50%;
          width: 5px;
          height: 5px;
          margin-left: -2.5px;
          border-radius: 50%;
          background: #2d2d33;
        }

        .project-media-column .mk-lid img {
          border-radius: 3px;
          background: #fff;
        }

        .mk-base {
          position: relative;
          width: 112%;
          height: 14px;
          margin-top: -1px;
          border-radius: 0 0 16px 16px;
          background: linear-gradient(#d9dce0, #9ea3a9);
        }

        .mk-base::before {
          content: "";
          position: absolute;
          top: 0;
          left: 50%;
          width: 18%;
          height: 5px;
          margin-left: -9%;
          border-radius: 0 0 8px 8px;
          background: #b3b7bd;
        }

        /* Sketch on paper with tape */
        .mk-sketch {
          padding: 22px;
          background: #f7f3ea;
          border-radius: 3px;
          transform: rotate(-1.6deg);
          box-shadow: 0 26px 46px -22px rgba(20, 18, 15, 0.5),
            0 0 0 1px rgba(20, 18, 15, 0.08);
        }

        .mk-sketch:hover { transform: rotate(0deg) translateY(-4px); }

        .mk-sketch::before,
        .mk-sketch::after {
          content: "";
          position: absolute;
          top: -10px;
          width: 74px;
          height: 22px;
          background: rgba(245, 197, 24, 0.7);
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
        }

        .mk-sketch::before { left: 18px; transform: rotate(-6deg); }
        .mk-sketch::after { right: 18px; transform: rotate(5deg); }

        /* Brand board card with print crop marks */
        .mk-card {
          padding: 26px;
          background: #fff;
          border-radius: 14px;
          box-shadow: 0 34px 60px -26px rgba(20, 18, 15, 0.5),
            0 0 0 1px rgba(20, 18, 15, 0.08);
        }

        .mk-card::before,
        .mk-card::after {
          content: "";
          position: absolute;
          width: 18px;
          height: 18px;
          border: 0 solid rgba(20, 18, 15, 0.45);
        }

        .mk-card::before { top: 8px; left: 8px; border-top-width: 1.5px; border-left-width: 1.5px; }
        .mk-card::after { bottom: 8px; right: 8px; border-bottom-width: 1.5px; border-right-width: 1.5px; }

        /* Desk surface */
        .mk-desk {
          padding: 26px;
          border-radius: 16px;
          background: radial-gradient(
              ellipse at 30% 20%,
              rgba(255, 255, 255, 0.1),
              transparent 60%
            ),
            linear-gradient(135deg, #3a3128, #221c16);
          box-shadow: 0 34px 60px -26px rgba(20, 18, 15, 0.6);
        }

        .project-media-column .mk-desk img {
          border-radius: 4px;
          box-shadow: 0 18px 30px -12px rgba(0, 0, 0, 0.6);
        }

        /* Floating image */
        .project-media-column .mk-float img,
        .project-media-column .mk-float video {
          border-radius: 12px;
          box-shadow: 0 40px 60px -28px rgba(20, 18, 15, 0.55);
        }

        @media (prefers-reduced-motion: reduce) {
          .mk { transition: none; }
        }

        /* ---------- Misc ---------- */
        .project-site-link {
          margin-top: 0.55rem;
          font-size: clamp(0.7rem, 0.85vw, 0.9rem);
        }

        .project-site-link a {
          color: var(--accent, ${ORANGE});
          text-decoration: underline;
        }

        .scroll-instruction {
          position: absolute;
          z-index: 3;
          bottom: 1.4rem;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(0, 0, 0, 0.6);
          color: white;
          padding: 0.4rem 0.8rem;
          border-radius: 20px;
          font-size: 0.7rem;
          white-space: nowrap;
          pointer-events: none;
        }

        /* ---------- Pill pagination ---------- */
        .slide-pagination {
          position: absolute;
          z-index: 10;
          right: clamp(5.5rem, 8vw, 8.5rem);
          bottom: 1.4rem;
          display: flex;
          align-items: center;
          gap: 0.85rem;
          padding: 0.45rem 0.9rem;
          border: 1px solid rgba(41, 40, 36, 0.12);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.78);
          backdrop-filter: blur(12px);
        }

        .slide-pagination.is-dark {
          border-color: rgba(255, 255, 255, 0.18);
          background: rgba(16, 16, 18, 0.7);
        }

        .slide-count {
          display: inline-flex;
          align-items: baseline;
          gap: 0.3rem;
          font-size: 0.7rem;
          letter-spacing: 0.06em;
          font-variant-numeric: tabular-nums;
          color: #292824;
          white-space: nowrap;
        }

        .slide-pagination.is-dark .slide-count {
          color: #f4f2ef;
        }

        .slide-count-window {
          position: relative;
          display: inline-block;
          overflow: hidden;
          min-width: 0.7rem;
          height: 1.1em;
          line-height: 1.1em;
          text-align: right;
        }

        .slide-count-current {
          display: inline-block;
        }

        .slide-count-total {
          opacity: 0.5;
        }

        .slide-pills {
          display: flex;
          align-items: center;
          gap: 0.3rem;
        }

        .slide-pill {
          position: relative;
          display: block;
          height: 8px;
          min-width: 8px;
          padding: 0;
          border: 0;
          border-radius: 999px;
          cursor: pointer;
        }

        /* Larger invisible hit area */
        .slide-pill::before {
          content: "";
          position: absolute;
          inset: -8px -3px;
        }

        .portrait-warning {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(0, 0, 0, 0.85);
          color: white;
          z-index: 999;
          display: flex;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 2rem;
        }

        @media (max-width: 1000px) {
          .project-text-column-first {
            width: 38%;
            min-width: 220px;
          }

          .first-slide-media {
            width: 58vw;
          }

          .project-meta-row {
            gap: 0.6rem 0.8rem;
          }

          .project-meta-block + .project-meta-block {
            padding-left: 0.8rem;
          }
        }

        @media (max-height: 650px) {
          .project-text-column,
          .project-text-column-first {
            max-height: 78vh;
          }

          .project-text-column-first {
            height: 78vh;
          }

          .gcs-group {
            gap: 0.55rem;
          }
        }
      `}</style>
    </div>
  );
}

export async function getStaticPaths() {
  const projects = projectDetails.projects || {};
  const paths = Object.keys(projects).map((slug) => ({
    params: { slug },
  }));

  return {
    paths,
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const projectData = projectDetails.projects[params.slug] || null;

  return {
    props: {
      projectData,
    },
  };
}
