// The featured-projects section (the file that exports InitializeContact)
import { useEffect, useState } from "react";
import Link from "next/link";
import SpaceCard from "./spaceCard";
import appData from "../../content/data/home.json";

const MAX_PROJECTS = 3;

export default function InitializeContact() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true); // Component is now in the browser
  }, []);

  if (!isMounted) return null;

  const projects = appData.projectSection.projects.slice(0, MAX_PROJECTS);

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

            <div className="mission-grid">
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

            <div className="has-text-centered" style={{ marginTop: "3rem" }}>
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

        @media (max-width: 899px) {
          .mission-grid {
            grid-template-columns: minmax(0, 1fr);
            max-width: 30rem;
            margin: 0 auto;
          }

          .mission-slot:nth-child(3) {
            margin-top: 0;
          }
        }
      `}</style>
    </>
  );
}
