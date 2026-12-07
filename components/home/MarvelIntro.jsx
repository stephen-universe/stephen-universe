"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Head from "next/head";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/* ------------------------------------------------------------------ */
/* MARVEL-STYLE INTRO                                                   */
/*                                                                      */
/*  cold open  ->  4 flip-book beats (2 hats each, speeding up)         */
/*  ->  all 8 gems slam into a ring around your portrait  ->  title     */
/*  ->  the whole intro collapses into the orb hero underneath.         */
/*                                                                      */
/* Usage (pages router):                                                */
/*   <IntroGate name="Your Name">                                       */
/*     {({ introDone }) => <Hero shouldAnimate={introDone} />}          */
/*   </IntroGate>                                                       */
/*                                                                      */
/* The 8 gems are placeholders: swap Gem for your own character art by  */
/* adding an `art` path to a HATS entry (see Gem below).                */
/* ------------------------------------------------------------------ */

// Sampled from the header sky image.
const SKY_TOP = "#040918";
const SKY_MID = "#101329";
const SKY_LOW = "#171d49";
const SKY_BOTTOM = "#272b56";
const ORANGE = "#e84834"; // your site accent, also the blood-moon glow
const BLUE = "#3a6bff";
const INK = SKY_TOP;
const PAPER = "#f3efe8";
const SESSION_KEY = "intro-played";

// Two hats per beat. Each hat gets its own crystal silhouette and prop.
const HATS = [
  {
    id: "graphic",
    label: "Graphic Designer",
    shape: "50,4 92,50 50,96 8,50",
    glyph: ["M12 2l6 10-6 10-6-10z", "M13 12a1 1 0 1 0-2 0a1 1 0 1 0 2 0z", "M12 13v9"],
  },
  {
    id: "brand",
    label: "Brand Designer",
    shape: "50,2 86,38 50,98 14,38",
    glyph: ["M12 2l2.8 6.2 6.7.7-5 4.6 1.4 6.6L12 16.6l-5.9 3.5 1.4-6.6-5-4.6 6.7-.7z"],
  },
  {
    id: "product",
    label: "Product Designer",
    shape: "27,8 73,8 97,50 73,92 27,92 3,50",
    glyph: ["M12 2l9 5v10l-9 5-9-5V7z", "M12 12l9-5", "M12 12L3 7", "M12 12v10"],
  },
  {
    id: "ux",
    label: "UX Designer",
    shape: "50,4 96,38 78,94 22,94 4,38",
    glyph: ["M4 5h6v4H4z", "M14 15h6v4h-6z", "M10 7h2a2 2 0 0 1 2 2v6"],
  },
  {
    id: "dev",
    label: "Web Developer",
    shape: "10,10 90,10 90,55 50,96 10,55",
    glyph: ["M8 6l-6 6 6 6", "M16 6l6 6-6 6", "M14 4l-4 16"],
  },
  {
    id: "research",
    label: "Researcher",
    shape: "50,5 96,90 4,90",
    glyph: ["M16 10a6 6 0 1 0-12 0a6 6 0 1 0 12 0z", "M15 15l6 6"],
  },
  {
    id: "marketer",
    label: "Marketer",
    shape: "30,6 70,6 94,40 50,96 6,40",
    glyph: ["M3 10v4h4l8 5V5L7 10z", "M18 9a4 4 0 0 1 0 6"],
  },
  {
    id: "film",
    label: "Filmmaker",
    shape: "34,4 66,4 96,34 96,66 66,96 34,96 4,66 4,34",
    glyph: ["M3 9h18v11H3z", "M3 9l3-5h4L7 9", "M10 9l3-5h4l-3 5"],
  },
];

const BEATS = [
  { name: "Make it", a: ORANGE, b: BLUE },
  { name: "Shape it", a: BLUE, b: ORANGE },
  { name: "Build it", a: ORANGE, b: BLUE },
  { name: "Share it", a: BLUE, b: ORANGE },
];

// Hard cuts that speed up, like the Marvel flip.
const FRAME_MS = [1000, 1000, 800, 800, 600, 600, 450, 450];

const RING_RADIUS = 27; // vmin

/* ------------------------------------------------------------------ */
/* Sky: the same night sky as the header (navy to indigo, soft stars,   */
/* blood moon top right). Positions are seeded so the server and the    */
/* client render identical stars.                                       */
/* ------------------------------------------------------------------ */
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const DOTS = (() => {
  const r = seeded(42);
  return Array.from({ length: 48 }, () => ({
    x: r() * 100,
    y: r() * 94,
    s: 1 + r() * 2.2,
    d: r() * 4,
  }));
})();

const SPARKS = (() => {
  const r = seeded(7);
  return Array.from({ length: 16 }, () => ({
    x: 4 + r() * 92,
    y: 4 + r() * 86,
    s: 10 + r() * 16,
    d: r() * 4,
  }));
})();

function Sky({ reduced }) {
  return (
    <motion.div
      className="mi-sky"
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2 }}
    >
      {DOTS.map((s, i) => (
        <i
          key={`d${i}`}
          className="mi-dot"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${-s.d}s` }}
        />
      ))}
      {SPARKS.map((s, i) => (
        <svg
          key={`s${i}`}
          className="mi-spark"
          viewBox="-1 -1 2 2"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${-s.d}s` }}
        >
          <path d="M0 -1 Q0 0 1 0 Q0 0 0 1 Q0 0 -1 0 Q0 0 0 -1Z" />
        </svg>
      ))}
      <div className="mi-moon-pos">
        <motion.div
          className="mi-moon"
          initial={reduced ? false : { y: "34vh", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Gem: placeholder silhouette. Add `art: "/images/gems/xyz.svg"` to a  */
/* HATS entry to use real character art instead of the polygon.         */
/* ------------------------------------------------------------------ */
function Gem({ hat, tone = SKY_LOW, edge = PAPER }) {
  const id = useId().replace(/:/g, "");

  if (hat.art) {
    return <img className="mi-gem" src={hat.art} alt="" aria-hidden="true" />;
  }

  const pts = hat.shape.split(" ").map((p) => p.split(",").map(Number));

  return (
    <svg viewBox="0 0 100 100" className="mi-gem" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={SKY_BOTTOM} />
          <stop offset="1" stopColor={tone} />
        </linearGradient>
      </defs>
      <polygon
        points={hat.shape}
        fill={`url(#${id})`}
        stroke={edge}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {pts.map(([x, y], i) => (
        <line key={i} x1="50" y1="50" x2={x} y2={y} stroke={edge} strokeOpacity=".16" strokeWidth="1" />
      ))}
      <g
        transform="translate(30 30) scale(1.67)"
        fill="none"
        stroke={edge}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {hat.glyph.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

function FlipPanel({ frame }) {
  const hat = HATS[frame];
  const beatIndex = Math.floor(frame / 2);
  const beat = BEATS[beatIndex];
  const flip = frame % 2 === 1;
  const accent = flip ? beat.b : beat.a;

  return (
    <motion.div
      className="mi-panel"
      initial={{ scale: 1.25, rotate: flip ? 4 : -4, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.04 } }}
      transition={{ duration: 0.16, ease: [0.2, 0.9, 0.2, 1] }}
    >
      <div
        className="mi-panel-glow"
        style={{ background: `radial-gradient(60% 55% at 50% 44%, ${accent}b3, transparent 72%)` }}
      />
      <div
        className="mi-slab"
        style={{
          background: `linear-gradient(${flip ? 245 : 115}deg, transparent 0 38%, ${accent}40 38% 62%, transparent 62% 100%)`,
        }}
      />
      <div className="mi-rays" />
      <div className="mi-tag">
        {String(beatIndex + 1).padStart(2, "0")} / {beat.name}
      </div>
      <div className="mi-count">
        {frame + 1} / {HATS.length}
      </div>
      <motion.div
        className="mi-panel-gem"
        style={{ "--glow": accent }}
        initial={{ scale: 0.4, rotate: -25 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 16 }}
      >
        <Gem hat={hat} />
      </motion.div>
      <div className="mi-label">{hat.label}</div>
    </motion.div>
  );
}

function Portrait({ src }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="mi-portrait">
      {!failed && src ? (
        <img src={src} alt="" onError={() => setFailed(true)} />
      ) : (
        <span className="mi-portrait-fallback">YOU</span>
      )}
    </div>
  );
}

export function MarvelIntro({
  onDone,
  name = "Stephen-Universe",
  tagline = "Eight Gems. Only One Universe.",
  portraitSrc = "/images/og-cartoon.png",
}) {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState("open"); // open | flip | converge | title
  const [frame, setFrame] = useState(0);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onDone && onDone();
  }, [onDone]);

  // Reduced motion: no flashing, just the title card.
  useEffect(() => {
    if (reduced) setStage("title");
  }, [reduced]);

  // The timeline.
  useEffect(() => {
    let t;
    if (stage === "open") {
      t = setTimeout(() => {
        setFrame(0);
        setStage("flip");
      }, 1400);
    } else if (stage === "flip") {
      t = setTimeout(() => {
        if (frame < HATS.length - 1) setFrame((f) => f + 1);
        else setStage("converge");
      }, FRAME_MS[frame]);
    } else if (stage === "converge") {
      t = setTimeout(() => setStage("title"), 2300);
    } else if (stage === "title") {
      t = setTimeout(finish, reduced ? 2200 : 3600);
    }
    return () => clearTimeout(t);
  }, [stage, frame, finish, reduced]);

  // Escape skips, and the page behind stays still.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && finish();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [finish]);

  const converging = stage === "converge" || stage === "title";

  return (
    <motion.div
      className="mi-root"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio intro"
      initial={{ clipPath: "circle(150% at 50% 44%)" }}
      animate={{ clipPath: "circle(150% at 50% 44%)" }}
      exit={{
        clipPath: "circle(0% at 50% 44%)",
        transition: { duration: 0.9, ease: [0.7, 0, 0.2, 1] },
      }}
    >
      <Head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Anton&display=swap"
        />
      </Head>

      <Sky reduced={reduced} />

      {stage === "flip" && (
        <>
          <AnimatePresence initial={false}>
            <FlipPanel key={frame} frame={frame} />
          </AnimatePresence>
          <motion.div
            key={`flash-${frame}`}
            className="mi-flash"
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          />
        </>
      )}

      {converging && (
        <div className="mi-converge">
          <div className="mi-glow" />

          <div className="mi-ring">
            {HATS.map((hat, i) => {
              const a = (i / HATS.length) * Math.PI * 2 - Math.PI / 2;
              return (
                <motion.div
                  key={hat.id}
                  className="mi-ring-gem"
                  initial={
                    reduced
                      ? false
                      : {
                          x: `${Math.cos(a) * 120}vmin`,
                          y: `${Math.sin(a) * 120}vmin`,
                          scale: 0.3,
                          rotate: 180,
                          opacity: 0,
                        }
                  }
                  animate={{
                    x: `${Math.cos(a) * RING_RADIUS}vmin`,
                    y: `${Math.sin(a) * RING_RADIUS}vmin`,
                    scale: 1,
                    rotate: 0,
                    opacity: 1,
                  }}
                  transition={{ duration: 0.9, delay: i * 0.07, ease: [0.2, 0.9, 0.2, 1] }}
                >
                  <div className="mi-unspin">
                    <Gem hat={hat} tone={i % 2 ? BLUE : ORANGE} />
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            className="mi-portrait-wrap"
            initial={reduced ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: reduced ? 0 : 0.9, type: "spring", stiffness: 200, damping: 16 }}
          >
            <Portrait src={portraitSrc} />
          </motion.div>

          {stage === "title" && (
            <motion.div
              className="mi-title"
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <h1>{name}</h1>
              <p>{tagline}</p>
            </motion.div>
          )}
        </div>
      )}

      <button type="button" className="mi-skip" onClick={finish} data-label="skipped intro">
        Skip <span aria-hidden="true">▸▸</span>
      </button>

      <style jsx global>{`
        .mi-root {
          position: fixed;
          inset: 0;
          z-index: 9999;
          overflow: hidden;
          background: linear-gradient(
            180deg,
            ${SKY_TOP} 0%,
            ${SKY_MID} 50%,
            ${SKY_LOW} 88%,
            ${SKY_BOTTOM} 100%
          );
          color: ${PAPER};
          font-family: "Anton", "Impact", "Arial Black", sans-serif;
        }

        .mi-sky {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }

        .mi-dot {
          position: absolute;
          display: block;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.55);
          box-shadow: 0 0 6px rgba(255, 255, 255, 0.35);
          animation: mi-twinkle 3.6s ease-in-out infinite alternate;
        }

        .mi-spark {
          position: absolute;
          display: block;
          transform: translate(-50%, -50%);
          fill: rgba(220, 224, 235, 0.55);
          filter: drop-shadow(0 0 5px rgba(220, 224, 235, 0.5));
          animation: mi-twinkle 4.4s ease-in-out infinite alternate;
        }

        .mi-moon-pos {
          position: absolute;
          left: 76%;
          top: 22%;
          width: max(11.6vw, 64px);
          aspect-ratio: 1 / 1;
          transform: translate(-50%, -50%);
        }

        .mi-moon {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: radial-gradient(
            circle at 36% 30%,
            #b5593a 0%,
            #8d4530 26%,
            #640c24 62%,
            #370b27 100%
          );
          box-shadow: 0 0 5vw rgba(232, 72, 52, 0.35);
        }

        .mi-moon::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 42%, rgba(55, 11, 39, 0.55) 0 8%, transparent 9%),
            radial-gradient(circle at 60% 64%, rgba(55, 11, 39, 0.5) 0 11%, transparent 12%),
            radial-gradient(circle at 68% 28%, rgba(181, 89, 58, 0.4) 0 9%, transparent 10%);
        }

        .mi-panel-glow,
        .mi-slab {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .mi-panel-gem .mi-gem {
          filter: drop-shadow(0 0 3.2vmin color-mix(in srgb, var(--glow, ${ORANGE}) 65%, transparent))
            drop-shadow(0 1.2vmin 0 rgba(4, 9, 24, 0.6));
        }

        .mi-panel {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          overflow: hidden;
        }

        .mi-rays {
          position: absolute;
          inset: -50%;
          background: repeating-conic-gradient(rgba(255, 255, 255, 0.07) 0 5deg, transparent 5deg 10deg);
          -webkit-mask-image: radial-gradient(circle, transparent 12%, #000 70%);
          mask-image: radial-gradient(circle, transparent 12%, #000 70%);
          animation: mi-spin 8s linear infinite;
        }

        .mi-panel-gem {
          position: relative;
          width: min(54vmin, 520px);
          margin-top: -6vh;
        }

        .mi-gem {
          display: block;
          width: 100%;
          height: auto;
          filter: drop-shadow(0 1.2vmin 0 rgba(4, 9, 24, 0.6));
        }

        .mi-label {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 8vh;
          padding: 0 4vw;
          text-align: center;
          text-transform: uppercase;
          font-size: clamp(2.4rem, 9vw, 8rem);
          line-height: 0.95;
          color: ${PAPER};
          text-shadow: 0.05em 0.05em 0 ${INK};
        }

        .mi-tag,
        .mi-count {
          position: absolute;
          top: 5vh;
          font-family: system-ui, sans-serif;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(243, 239, 232, 0.7);
        }

        .mi-tag { left: 6vw; }
        .mi-count { right: 6vw; }

        .mi-flash {
          position: absolute;
          inset: 0;
          z-index: 3;
          background: #fff;
          pointer-events: none;
        }

        .mi-converge {
          position: absolute;
          inset: 0;
        }

        .mi-glow {
          position: absolute;
          left: 50%;
          top: 44%;
          width: 110vmin;
          height: 110vmin;
          margin: -55vmin 0 0 -55vmin;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(232, 72, 52, 0.45),
            rgba(58, 107, 255, 0.28) 45%,
            transparent 70%
          );
          animation: mi-breathe 3s ease-in-out infinite alternate;
        }

        .mi-ring {
          position: absolute;
          inset: 0;
          animation: mi-spin 36s linear infinite;
        }

        .mi-ring-gem {
          position: absolute;
          left: 50%;
          top: 44%;
          width: 13vmin;
          margin: -6.5vmin 0 0 -6.5vmin;
        }

        .mi-unspin {
          animation: mi-spin 36s linear infinite reverse;
        }

        .mi-portrait-wrap {
          position: absolute;
          left: 50%;
          top: 44%;
          width: 30vmin;
          height: 30vmin;
          margin: -15vmin 0 0 -15vmin;
        }

        .mi-portrait {
          width: 100%;
          height: 100%;
          overflow: hidden;
          border-radius: 50%;
          border: 0.6vmin solid ${PAPER};
          background: linear-gradient(135deg, ${ORANGE}, ${BLUE});
          box-shadow: 0 0 6vmin rgba(232, 72, 52, 0.55);
        }

        .mi-portrait img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .mi-portrait-fallback {
          display: grid;
          place-items: center;
          width: 100%;
          height: 100%;
          font-size: 6vmin;
        }

        .mi-title {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 6vh;
          padding: 0 5vw;
          text-align: center;
        }

        .mi-title h1 {
          margin: 0;
          font-size: clamp(2rem, 7vw, 5.5rem);
          font-weight: 400;
          line-height: 1;
          letter-spacing: 0.01em;
          text-transform: uppercase;
          color: ${PAPER};
        }

        .mi-title p {
          margin: 0.6rem 0 0;
          font-family: system-ui, sans-serif;
          font-size: clamp(0.8rem, 1.4vw, 1.1rem);
          font-weight: 600;
          letter-spacing: 0.3em;
          text-transform: uppercase;
          color: ${ORANGE};
        }

        .mi-skip {
          position: absolute;
          z-index: 5;
          right: clamp(1rem, 3vw, 2.5rem);
          bottom: clamp(1rem, 3vh, 2rem);
          padding: 0.6rem 1.1rem;
          border: 1px solid rgba(255, 246, 234, 0.55);
          border-radius: 999px;
          background: rgba(7, 6, 13, 0.5);
          color: ${PAPER};
          font: 600 0.78rem system-ui, sans-serif;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          cursor: pointer;
          backdrop-filter: blur(6px);
        }

        .mi-skip:hover,
        .mi-skip:focus-visible {
          background: ${PAPER};
          color: ${INK};
          outline: none;
        }

        @keyframes mi-spin { to { transform: rotate(360deg); } }
        @keyframes mi-twinkle {
          from { opacity: 0.3; }
          to { opacity: 1; }
        }
        @keyframes mi-breathe {
          from { transform: scale(0.92); opacity: 0.8; }
          to { transform: scale(1.06); opacity: 1; }
        }

        @media (prefers-reduced-motion: reduce) {
          .mi-rays, .mi-ring, .mi-unspin, .mi-glow, .mi-dot, .mi-spark { animation: none; }
        }
      `}</style>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* IntroGate: plays once per browser session, then reveals the page.    */
/* Children can be a function to learn when the intro has finished,     */
/* e.g. to start your Quote's staggered fade at the right moment.       */
/* ------------------------------------------------------------------ */
export default function IntroGate({ children, ...introProps }) {
  // Starts true so the overlay is in the server HTML (no hero flash).
  const [show, setShow] = useState(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) setShow(false);
    } catch (e) {
      /* storage blocked: just play the intro */
    }
  }, []);

  const done = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch (e) {
      /* ignore */
    }
    setShow(false);
  }, []);

  return (
    <>
      {typeof children === "function" ? children({ introDone: !show }) : children}
      <AnimatePresence>
        {show && <MarvelIntro key="intro" onDone={done} {...introProps} />}
      </AnimatePresence>
    </>
  );
}
