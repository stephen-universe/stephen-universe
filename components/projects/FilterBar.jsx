import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import projectDetails from "../../content/data/projects.json";

export const ORANGE = "#e84834";

/* false = the bar is a normal block above the first project. It takes up
           its own space, scrolls away with the page, and can never cover
           a project title.
   true  = the bar is fixed to the top of the screen and follows you. */
export const FILTER_BAR_PINNED = false;

/* Stacking order. The slide-out nav must sit above the filter bar, so keep
   its z-index higher than these (nav at 1000 or more is safe). */
const BAR_Z_PINNED = 20;

/* ------------------------------------------------------------------ */
/* Hard-coded filter order. A filter only appears if at least one      */
/* project in projects.json actually has that tag, so there are never  */
/* empty filters or "0" counts.                                        */
/* "Web Development" covers both web design and development.           */
/* ------------------------------------------------------------------ */
const PREFERRED_FILTERS = [
  "Brand Identity",
  "Logo Design",
  "Graphic Design",
  "Product Design",
  "UI/UX",
  "Web Development",
  "Art Direction",
  "Packaging",
];

export function matchesFilter(tags = [], active = "All") {
  if (active === "All") return true;
  return tags.some((t) => t.toLowerCase() === active.toLowerCase());
}

const allProjects = Object.values(projectDetails.projects || {});

function countFor(filter) {
  if (filter === "All") return allProjects.length;
  return allProjects.filter((p) => matchesFilter(p.meta?.tags, filter)).length;
}

export const FILTERS = [
  "All",
  ...PREFERRED_FILTERS.filter((tag) => countFor(tag) > 0),
];

/* Positioning is applied inline, not only in the stylesheet, so the bar is
   fixed to the top of the screen even if the CSS below were not applied.
   Adjust `top` if your header is taller or shorter. */
const PINNED_STYLE = {
  position: "fixed",
  top: "clamp(4rem, 8vh, 5.5rem)",
  left: 0,
  right: 0,
  zIndex: BAR_Z_PINNED,
  width: "fit-content",
  maxWidth: "min(92vw, 980px)",
  margin: "0 auto",
  padding: 0,
};

/* ------------------------------------------------------------------ */
/* Filter bar                                                          */
/* ------------------------------------------------------------------ */
export default function FilterBar({ active, onChange }) {
  // Rendered straight into <html> (not <body>), so nothing on <body> or
  // below it (transforms, filters, wrappers) can make it scroll away.
  const [mounted, setMounted] = useState(false);
  const [inherited, setInherited] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    // Outside <body> the bar no longer inherits the site font, so copy it.
    const cs = getComputedStyle(document.body);
    setInherited({
      fontFamily: cs.fontFamily,
      lineHeight: cs.lineHeight,
      color: cs.color,
    });
    setMounted(true);
  }, []);

  // Safety net: if some ancestor of <body> has a transform/filter, CSS
  // "fixed" turns into "absolute" and the bar scrolls away. This measures
  // any drift and cancels it, so the bar always stays where it is placed.
  useEffect(() => {
    if (!FILTER_BAR_PINNED || !mounted) return undefined;
    const el = navRef.current;
    if (!el) return undefined;

    let frame = 0;
    const pin = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.transform = "";
        const wanted = parseFloat(getComputedStyle(el).top) || 0;
        const drift = wanted - el.getBoundingClientRect().top;
        if (Math.abs(drift) > 0.5) {
          el.style.transform = `translate3d(0, ${drift}px, 0)`;
        }
      });
    };

    pin();
    window.addEventListener("scroll", pin, { passive: true });
    window.addEventListener("resize", pin);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", pin);
      window.removeEventListener("resize", pin);
    };
  }, [mounted]);

  if (!mounted) return null;

  const content = (
    <>
      <div
        ref={navRef}
        role="group"
        className={`space-filters ${FILTER_BAR_PINNED ? "is-pinned" : "is-static"}`}
        data-bar="filterbar-html-portal-v5"
        style={FILTER_BAR_PINNED ? { ...PINNED_STYLE, ...(inherited || {}) } : undefined}
        aria-label="Filter projects"
      >
        <div className="space-filters-track">
          {FILTERS.map((filter) => {
            const isActive = active === filter;
            return (
              <motion.button
                key={filter}
                type="button"
                className={`space-chip ${isActive ? "is-active" : ""}`}
                onClick={() => onChange(filter)}
                aria-pressed={isActive}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.93 }}
                transition={{ type: "spring", stiffness: 400, damping: 24 }}
              >
                {isActive && (
                  <motion.span
                    layoutId="space-chip-orbit"
                    className="space-chip-glow"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}

                {isActive && (
                  <motion.span
                    key={`pulse-${filter}`}
                    className="space-chip-pulse"
                    initial={{ scale: 0.8, opacity: 0.7 }}
                    animate={{ scale: 1.7, opacity: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  />
                )}

                <span className="space-chip-star" aria-hidden="true" />
                <span className="space-chip-label">{filter}</span>
                <span className="space-chip-count">{countFor(filter)}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <style jsx global>{`
        .space-filters {
          width: fit-content;
          max-width: min(92vw, 980px);
          margin: 0 auto;
          padding: 0;
        }

        /* Normal block above the first project: scrolls with the page.
           No z-index on purpose, so the slide-out nav always paints over it. */
        .space-filters.is-static {
          position: relative;
          z-index: auto;
          margin: 0 auto 2.5rem;
        }

        /* Fixed to the top of the screen (when FILTER_BAR_PINNED = true) */
        .space-filters.is-pinned {
          position: fixed;
          z-index: ${BAR_Z_PINNED};
          top: clamp(4rem, 8vh, 5.5rem);
          left: 0;
          right: 0;
        }

        .space-filters-track {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.35rem;
          padding: 0.35rem 0.5rem;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background:
            radial-gradient(1px 1px at 12% 30%, rgba(255,255,255,0.7), transparent),
            radial-gradient(1px 1px at 38% 75%, rgba(255,255,255,0.5), transparent),
            radial-gradient(1px 1px at 64% 25%, rgba(255,255,255,0.6), transparent),
            radial-gradient(1px 1px at 88% 68%, rgba(255,255,255,0.5), transparent),
            rgba(10, 10, 16, 0.78);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }

        .space-chip {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.3rem 0.75rem;
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 999px;
          background: transparent;
          color: rgba(255, 255, 255, 0.72);
          font-family: inherit;
          font-size: clamp(0.68rem, 0.85vw, 0.82rem);
          letter-spacing: 0.04em;
          cursor: pointer;
          white-space: nowrap;
          transition: color 0.25s, border-color 0.25s;
        }

        .space-chip:hover {
          color: #fff;
          border-color: rgba(232, 72, 52, 0.7);
        }

        .space-chip.is-active {
          color: #fff;
          border-color: ${ORANGE};
        }

        .space-chip-glow {
          position: absolute;
          inset: 0;
          z-index: 0;
          border-radius: 999px;
          background: radial-gradient(
            ellipse at 50% 0%,
            rgba(232, 72, 52, 0.55),
            rgba(232, 72, 52, 0.18) 70%
          );
          box-shadow: 0 0 18px rgba(232, 72, 52, 0.55),
            inset 0 0 8px rgba(232, 72, 52, 0.35);
        }

        .space-chip-pulse {
          position: absolute;
          inset: 0;
          z-index: 0;
          border-radius: 999px;
          border: 1px solid ${ORANGE};
          pointer-events: none;
        }

        .space-chip-star,
        .space-chip-label,
        .space-chip-count {
          position: relative;
          z-index: 1;
        }

        .space-chip-star {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.5);
          transition: background 0.25s, box-shadow 0.25s;
        }

        .space-chip.is-active .space-chip-star {
          background: #fff;
          box-shadow: 0 0 8px 2px rgba(255, 255, 255, 0.85);
          animation: space-twinkle 1.8s ease-in-out infinite;
        }

        .space-chip-count {
          font-size: 0.62rem;
          opacity: 0.55;
          font-variant-numeric: tabular-nums;
        }

        @keyframes space-twinkle {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.7); }
        }

        /* Small screens: one compact swipeable row instead of wrapping */
        @media (max-width: 768px) {
          .space-filters {
            max-width: 94vw;
          }

          .space-filters-track {
            flex-wrap: nowrap;
            justify-content: flex-start;
            overflow-x: auto;
            scrollbar-width: none;
            -webkit-overflow-scrolling: touch;
          }

          .space-filters-track::-webkit-scrollbar {
            display: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .space-chip.is-active .space-chip-star { animation: none; }
        }
      `}</style>
    </>
  );

  return FILTER_BAR_PINNED
    ? createPortal(content, document.documentElement)
    : content;
}
