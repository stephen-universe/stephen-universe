import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import projectDetails from "../../content/data/projects.json";

export const ORANGE = "#e84834";

const PREFERRED_FILTERS = [
  "Brand Identity",
  "Logo Design",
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

export default function FilterBar({ active, onChange }) {
  const [mounted, setMounted] = useState(false);
  const [inherited, setInherited] = useState(null);
  const [barHeight, setBarHeight] = useState(0);
  const navRef = useRef(null);

  useEffect(() => {
    const cs = getComputedStyle(document.body);
    setInherited({
      fontFamily: cs.fontFamily,
      lineHeight: cs.lineHeight,
      color: cs.color,
    });
    setMounted(true);
  }, []);

  // Keep the bar pinned, and measure it so the spacer matches its height
  useEffect(() => {
    if (!mounted) return undefined;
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
        setBarHeight(el.offsetHeight);
      });
    };

    pin();
    window.addEventListener("scroll", pin, { passive: true });
    window.addEventListener("resize", pin);

    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(pin);
      ro.observe(el);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", pin);
      window.removeEventListener("resize", pin);
      if (ro) ro.disconnect();
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <>
      {/* Takes up the space the fixed bar covers, so content starts below it */}
      <div
        aria-hidden="true"
        style={{ height: barHeight ? `${barHeight + 24}px` : "4rem" }}
      />

      {createPortal(
        <>
          <nav
            ref={navRef}
            className="space-filters"
            data-bar="filterbar-html-portal-v5"
            style={inherited || undefined}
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
          </nav>

          <style jsx global>{`
            .space-filters {
              position: fixed;
              z-index: 50;
              top: clamp(4rem, 8vh, 5.5rem);
              left: 0;
              right: 0;
              width: fit-content;
              max-width: min(92vw, 980px);
              margin: 0 auto;
              padding: 0;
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
                rgba(10, 10, 16, 0.96);
              backdrop-filter: blur(14px);
              -webkit-backdrop-filter: blur(14px);
              box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.8);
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
        </>,
        document.documentElement
      )}
    </>
  );
}
