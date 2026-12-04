// The featured-projects section (the file that exports InitializeContact)
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SpaceCard from "./spaceCard";
import appData from "../../content/data/home.json";

const MAX_PROJECTS = 3;

export default function InitializeContact() {
  const [isMounted, setIsMounted] = useState(false);
  const scrollerRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    setIsMounted(true); // Component is now in the browser
  }, []);

  if (!isMounted) return null;

  const projects = appData.projectSection.projects.slice(0, MAX_PROJECTS);

  // Small screens: which card is centered in the swipe deck
  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let min = Infinity;
    el.querySelectorAll(".mission-slot").forEach((slot, i) => {
      const dist = Math.abs(slot.offsetLeft + slot.offsetWidth / 2 - mid);
      if (dist < min) {
        min = dist;
        best = i;
      }
    });
    setActive(best);
  };

  const goTo = (i) => {
    const el = scrollerRef.current;
    const slot = el && el.querySelectorAll(".mission-slot")[i];
    if (!slot) return;
    el.scrollTo({
      left: slot.offsetLeft + slot.offsetWidth / 2 - el.clientWidth / 2,
      behavior: "smooth",
    });
  };

  return (
    <>
      <div className="text-animation-container">
        <div className="row">
          <div className="text-animation-border-top"></div>
          <div className="text-animation-text">
            <p>// Case Studies</p>
          </div>
          <div className="text-animation-clock">
            <i className="fa-solid fa-lightbulb" style={{ paddingRight: "0.41rem" }}></i> Discover <br />
            <i className="fa-duotone fa-solid fa-magnifying-glass" style={{ paddingRight: "0.21rem" }}></i> Define <br />
            <i className="fa-solid fa-pencil" style={{ paddingRight: "0.21rem" }}></i> Design <br />
            <i className="fa-solid fa-cloud-arrow-up"></i> Deploy
          </div>

          <div className="project-spacing">
            <div
              className="has-text-centered title"
              style={{ marginBottom: "3rem", marginTop: "3rem" }}
            >
              {appData.projectSection.title}
            </div>

            <div className="mission-grid" ref={scrollerRef} onScroll={handleScroll}>
              <span className="mission-nebula" aria-hidden="true" />
              {projects.map((project, index) => {
                const n = index + 1;
                return (
                  <div key={index} className="mission-slot">
                    <SpaceCard
                      index={index}
                      image={project[`image${n}`]}
                      link={project[`url${n}`]}
                      title={project[`title${n}`] || project.title}
                    />
                  </div>
                );
              })}
            </div>

            {/* Swipe dots (small screens only) */}
            <div className="mission-dots" role="tablist" aria-label="Choose a project">
              {projects.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={active === i}
                  aria-label={`Go to project ${i + 1}`}
                  className={`mission-dot ${active === i ? "is-active" : ""}`}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>

            <div className="has-text-centered" style={{ marginTop: "2rem" }}>
              <button
                data-label="viewed more projects"
                className="button white is-link has-text-centered is-primary"
              >
                <Link href={appData.projectSection.viewAllLink.url}>
                  {appData.projectSection.viewAllLink.text}
                </Link>
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        /* Three "planets": the middle one sits lower, like an orbit */
        .mission-grid {
          position: relative;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: clamp(1.25rem, 3vw, 3rem);
          align-items: start;
          padding: 1rem 0 2rem;
        }

        .mission-slot {
          position: relative;
          z-index: 1;
          min-width: 0;
        }

        .mission-slot:nth-child(3) {
          margin-top: clamp(2rem, 5vw, 4.5rem);
        }

        /* Soft nebula glows behind the cards */
        .mission-nebula {
          position: absolute;
          inset: -10% -6%;
          z-index: 0;
          pointer-events: none;
          background: radial-gradient(
              ellipse 34% 40% at 18% 30%,
              rgba(232, 72, 52, 0.18),
              transparent 70%
            ),
            radial-gradient(
              ellipse 30% 36% at 82% 70%,
              rgba(0, 174, 255, 0.14),
              transparent 70%
            ),
            radial-gradient(
              ellipse 26% 30% at 52% 40%,
              rgba(140, 90, 255, 0.1),
              transparent 70%
            );
          filter: blur(10px);
        }

        .mission-dots {
          display: none;
        }

        /* Small screens: a swipeable deck of cards, one centered at a time */
        @media (max-width: 899px) {
          .mission-grid {
            display: flex;
            gap: 1rem;
            overflow-x: auto;
            overflow-y: hidden;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            margin-inline: -5vw;
            padding: 1.75rem calc((100vw - min(78vw, 24rem)) / 2) 2.25rem;
          }

          .mission-grid::-webkit-scrollbar {
            display: none;
          }

          .mission-nebula {
            display: none;
          }

          .mission-slot {
            flex: 0 0 min(78vw, 24rem);
            scroll-snap-align: center;
          }

          .mission-slot:nth-child(3) {
            margin-top: 0;
          }

          .mission-dots {
            display: flex;
            justify-content: center;
            gap: 0.5rem;
            margin-top: 0.25rem;
          }

          .mission-dot {
            width: 8px;
            height: 8px;
            padding: 0;
            border: 0;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.3);
            cursor: pointer;
            transition: width 0.3s ease, background 0.3s ease;
          }

          .mission-dot.is-active {
            width: 26px;
            background: #e84834;
          }
        }
      `}</style>
    </>
  );
}
