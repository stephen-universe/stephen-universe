import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import projectDetails from "../../content/data/projects.json";

export const ORANGE = "#e84834";

// Hard-coded filters. Each label must match a tag in projects.json
// (case-insensitive). "All" shows everything.
export const FILTERS = [
  "All",
  "Brand Identity",
  "Logo Design",
  "Product Design",
  "UI/UX",
  "Web Design",
  "Web Development",
  "Art Direction",
  "Packaging",
];

export function matchesFilter(tags = [], active = "All") {
  if (active === "All") return true;
  return tags.some((t) => t.toLowerCase() === active.toLowerCase());
}

function countFor(filter) {
  const projects = Object.values(projectDetails.projects || {});
  if (filter === "All") return projects.length;
  return projects.filter((p) => matchesFilter(p.meta?.tags, filter)).length;
}

/* ------------------------------------------------------------------ */
/* Motion: projects drift in from deep space, and warp out into it.    */
/* Use these as props on a motion element inside <AnimatePresence>.    */
/* ------------------------------------------------------------------ */
export const spaceItemMotion = {
  layout: true,
  initial: { opacity: 0, scale: 0.55, y: 46, filter: "blur(14px)" },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 170, damping: 20 },
  },
  exit: {
    opacity: 0,
    scale: 0.35,
    y: -34,
    filter: "blur(16px)",
    transition: { duration: 0.35, ease: [0.4, 0, 1, 1] },
  },
};

/* Wrapper: renders its child only when the tags match the filter.
   Must sit inside <AnimatePresence mode="popLayout"> in the list. */
export function ProjectFilterItem({ tags, activeTag, children, ...rest }) {
  if (!matchesFilter(tags, activeTag)) return null;
  return (
    <motion.div {...spaceItemMotion} {...rest}>
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Filter bar                                                          */
/* ------------------------------------------------------------------ */
export default function ProjectFilters({ active, onChange }) {
  // Rendered into document.body so no transformed / overflow-hidden
  // ancestor (SmoothScroll, Layouts) can make it scroll with the page.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <>
      <nav className="space-filters" aria-label="Filter projects">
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
      </nav>

      <style jsx global>{`
        /* Fixed to the viewport, centered, just under the header.
           Set --header-height on :root (or edit the 5rem fallback). */
        .space-filters {
          position: fixed;
          top: calc(var(--header-height, 5rem) + 0.75rem);
          left: 50%;
          transform: translateX(-50%);
          z-index: 50;
          width: fit-content;
          max-width: min(92vw, 980px);
          margin: 0;
        }

        /* Solid-enough band behind the pills so titles that scroll up
           beneath the bar stay readable instead of colliding with it. */
        .space-filters::before {
          content: "";
          position: absolute;
          inset: -0.75rem -1.5rem;
          z-index: -1;
          border-radius: 999px;
          background: rgba(6, 6, 12, 0.72);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }

        .space-filters-track {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.45rem;
          padding: 0.5rem 0.6rem;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background:
            radial-gradient(1px 1px at 12% 30%, rgba(255,255,255,0.7), transparent),
            radial-gradient(1px 1px at 38% 75%, rgba(255,255,255,0.5), transparent),
            radial-gradient(1px 1px at 64% 25%, rgba(255,255,255,0.6), transparent),
            radial-gradient(1px 1px at 88% 68%, rgba(255,255,255,0.5), transparent),
            rgba(10, 10, 16, 0.55);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }

        .space-chip {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.4rem 0.85rem;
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

        @media (prefers-reduced-motion: reduce) {
          .space-chip.is-active .space-chip-star { animation: none; }
        }
      `}</style>
    </>,
    document.body
  );
}
