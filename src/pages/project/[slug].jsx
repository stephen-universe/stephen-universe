
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/router";
import projectDetails from "../../../content/data/projects.json";

const ORANGE = "#e84834";

const TOOL_ICONS = {
  "Next.js": "nextdotjs",
  React: "react",
  TypeScript: "typescript",
  "Tailwind CSS": "tailwindcss",
  Supabase: "supabase",
  TinaCMS: "tinacms",
  "Adobe Illustrator": "adobeillustrator",
  "Adobe Photoshop": "adobephotoshop",
  "Adobe InDesign": "adobeindesign",
  "Adobe After Effects": "adobeaftereffects",
  Figma: "figma",
  "Adobe XD": "adobexd",
  Framer: "framer",
  JavaScript: "javascript",
};

function formatBlocks(value) {
  if (!value) return null;

  const lines = String(value)
    .replace(/\\n/g, "\n")
    .split(/\r?\n/);

  const result = [];
  let paragraph = [];
  let bullets = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      result.push(
        <p className="copy-paragraph" key={`p-${result.length}`}>
          {paragraph.join(" ")}
        </p>
      );
    }
    paragraph = [];
  };

  const flushBullets = () => {
    if (bullets.length) {
      result.push(
        <ul className="copy-list" key={`ul-${result.length}`}>
          {bullets.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    }
    bullets = [];
  };

  lines.forEach((line) => {
    const text = line.trim();

    if (!text) {
      flushParagraph();
      flushBullets();
    } else if (/^(?:[•●▪◦*-]|\d+[.)])\s+/.test(text)) {
      flushParagraph();
      bullets.push(
        text.replace(/^(?:[•●▪◦*-]|\d+[.)])\s+/, "")
      );
    } else {
      flushBullets();
      paragraph.push(text);
    }
  });

  flushParagraph();
  flushBullets();

  return result;
}

function SectionIcon({ type }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: ORANGE,
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (type === "goals") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" />
        <path d="M14 10l6-6M16 4h4v4" />
      </svg>
    );
  }

  if (type === "challenges") {
    return (
      <svg {...common}>
        <path d="M2 20L9 7l4 7 3-5 6 11H2z" />
        <path d="M7 20l3-5 3 5" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path d="M9 18h6M10 22h4M9 14a7 7 0 1 1 6 0c-.8.7-1 1.5-1 2h-4c0-.5-.2-1.3-1-2z" />
      <path d="M12 5v4M9 9l3 3 3-3" />
    </svg>
  );
}

function OverviewSection({ label, value, type }) {
  if (!value) return null;

  return (
    <div className="overview-section">
      <div className="overview-icon">
        <SectionIcon type={type} />
      </div>

      <div className="overview-copy">
        <h3>{label}</h3>
        <div className="overview-description">
          {formatBlocks(value)}
        </div>
      </div>
    </div>
  );
}

function ToolIcons({ tools = [] }) {
  if (!tools.length) return null;

  return (
    <div className="tool-icons">
      {tools.map((tool) => (
        <div className="tool-icon" key={tool} title={tool}>
          {TOOL_ICONS[tool] ? (
            <img
              src={`https://cdn.simpleicons.org/${TOOL_ICONS[tool]}`}
              alt={tool}
              loading="lazy"
            />
          ) : (
            <span className="tool-fallback">
              {tool.slice(0, 1)}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function ProjectDetails({ projectData }) {
  const router = useRouter();
  const { slug } = router.query;

  const content = projectData?.project || [];
  const meta = projectData?.meta || {};

  const scrollRef = useRef(null);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [showInstruction, setShowInstruction] = useState(true);
  const [isPortrait, setIsPortrait] = useState(false);

  // Original orientation handling
  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(portrait);
    };

    checkOrientation();
    window.addEventListener("resize", checkOrientation);

    return () => {
      window.removeEventListener("resize", checkOrientation);
    };
  }, []);

  // ORIGINAL navigation calculation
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

  // ORIGINAL scroll handling
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      const slideIndex = Math.round(
        container.scrollLeft / window.innerWidth
      );

      setCurrentSlide(slideIndex);
    };

    container.addEventListener("scroll", handleScroll);

    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // ORIGINAL wheel handling
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      if (e.deltaY === 0) return;

      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };

    el.addEventListener("wheel", handleWheel, {
      passive: false,
    });

    return () => {
      el.removeEventListener("wheel", handleWheel);
    };
  }, []);

  // ORIGINAL body scroll prevention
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

  const isLogofolio = slug === "logofolio";

  const roles = Array.isArray(content[0]?.role)
    ? content[0].role
    : content[0]?.role
      ? [content[0].role]
      : [];

  return (
    <div className="project-shell">

      {isPortrait && (
        <div className="portrait-warning">
          <div>
            <h2>For A Better Viewing Experience</h2>
            <p>Please rotate your device to landscape mode.</p>
          </div>
        </div>
      )}

      <button
        onClick={() => router.back()}
        className="backButton"
        aria-label="Back to previous page"
      >
        ← Back
      </button>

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
        >
          →
        </button>
      )}

      <motion.div
        ref={scrollRef}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="slides-track"
      >
        {content.map((section, i) => {
          const first = i === 0 && !isLogofolio;

          return (
            <section
              key={`${slug}-${i}`}
              className={`project-slide ${first ? "first-slide" : ""}`}
            >

              {first ? (
                <>
                  {/* FIRST SLIDE ONLY */}
                  <div className="overview-panel">

                    <div className="project-heading">
                      {meta.logo && (
                        <img
                          className="project-logo"
                          src={meta.logo}
                          alt={`${meta.title} logo`}
                        />
                      )}

                      <h1>{meta.title || section.title}</h1>
                    </div>

                    <div className="project-tagline">
                      {formatBlocks(section.description)}
                    </div>

                    <div className="orange-rule" />

                    <div className="overview-sections">
                      <OverviewSection
                        label="Goals:"
                        value={section.goals}
                        type="goals"
                      />

                      <OverviewSection
                        label="Challenges:"
                        value={section.challenges}
                        type="challenges"
                      />

                      <OverviewSection
                        label="Solutions:"
                        value={section.solutions}
                        type="solutions"
                      />
                    </div>

                    <div className="role-tools">

                      <div className="role-block">
                        <h3>My Role</h3>
                        <p>{roles.join(", ")}</p>
                      </div>

                      <div className="role-divider" />

                      <div className="tools-block">
                        <h3>Tools</h3>
                        <ToolIcons tools={section.tools || []} />
                      </div>

                    </div>
                  </div>

                  <div className="overview-media">
                    {section.video ? (
                      <video
                        controls
                        muted
                        loop
                        autoPlay
                        playsInline
                      >
                        <source
                          src={section.video}
                          type="video/mp4"
                        />
                      </video>
                    ) : section.image ? (
                      <img
                        src={section.image}
                        alt={`${meta.title || section.title} project`}
                      />
                    ) : null}
                  </div>
                </>
              ) : (
                <>
                  {/* ALL OTHER SLIDES: ORIGINAL LAYOUT */}
                  <div
                    className={`text-column ${
                      isLogofolio ? "logofolio-text" : ""
                    }`}
                  >
                    <h2 className="portfolio-title">
                      {section.title}
                    </h2>

                    <div className="brief-description">
                      {formatBlocks(section.description)}
                    </div>

                    {section.link && (
                      <p className="site-link">
                        <a
                          href={section.link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Visit Site
                        </a>
                      </p>
                    )}
                  </div>

                  {section.video ? (
                    <div className="media-column">
                      <video
                        controls
                        muted
                        loop
                        autoPlay
                        playsInline
                      >
                        <source
                          src={section.video}
                          type="video/mp4"
                        />
                      </video>
                    </div>
                  ) : !isLogofolio && section.image ? (
                    <div className="media-column">
                      <img
                        src={section.image}
                        alt={section.title}
                      />
                    </div>
                  ) : isLogofolio && section.images ? (
                    <>
                      <div className="logo-media">
                        <img
                          src={section.images.white}
                          alt={`${section.title} White`}
                        />
                      </div>

                      <div className="logo-media">
                        <img
                          src={section.images.black}
                          alt={`${section.title} Black`}
                        />
                      </div>
                    </>
                  ) : null}
                </>
              )}

              {i === 0 && showInstruction && (
                <div className="scroll-instruction">
                  Scroll horizontally →
                </div>
              )}

            </section>
          );
        })}
      </motion.div>

      <style jsx>{`
        .project-shell {
          position: relative;
          width: 100vw;
          height: 100vh;
          overflow: hidden;
          background: #f9f9f9;
        }

        /* ORIGINAL HORIZONTAL SCROLL CONFIGURATION */
        .slides-track {
          display: flex;
          overflow-x: scroll;
          overflow-y: hidden;
          scroll-snap-type: mandatory;
          height: 100vh;
          width: 100vw;
        }

        .project-slide {
          position: relative;
          flex: 0 0 100vw;
          width: 100vw;
          height: 100vh;
          box-sizing: border-box;
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
          padding: 2rem;
          gap: 2rem;
          background: #f9f9f9;
        }

        /* FIRST SLIDE ONLY */
        .first-slide {
          padding: 0;
          gap: 0;
          overflow: hidden;
          background: #171719;
        }

        .overview-panel {
          width: 38%;
          height: 100%;
          min-width: 0;
          box-sizing: border-box;
          padding: 3.5rem 2.2rem 2rem 4.5rem;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          overflow-y: auto;
          overflow-x: hidden;
          background: #f8f5f2;
          color: #171719;
          border-radius: 0 48% 48% 0 / 0 50% 50% 0;
          position: relative;
          z-index: 2;
        }

        .project-heading {
          display: flex;
          align-items: center;
          gap: 0.7rem;
          margin-bottom: 0.7rem;
        }

        .project-logo {
          width: 48px;
          height: 48px;
          object-fit: contain;
        }

        .project-heading h1 {
          margin: 0;
          font-size: clamp(2.3rem, 3.5vw, 4.3rem);
          line-height: 1;
          font-weight: 800;
          letter-spacing: -0.055em;
          color: #101116;
        }

        .project-tagline {
          font-size: 1.15rem;
          line-height: 1.4;
          font-weight: 500;
          max-width: 390px;
          margin-bottom: 0.4rem;
        }

        .project-tagline :global(p) {
          margin: 0;
        }

        .orange-rule {
          width: 75px;
          height: 3px;
          background: ${ORANGE};
          margin: 1.1rem 0 1.5rem;
          flex-shrink: 0;
        }

        .overview-sections {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .overview-section {
          display: grid;
          grid-template-columns: 28px minmax(0, 1fr);
          gap: 0.7rem;
          align-items: start;
        }

        .overview-icon {
          padding-top: 2px;
        }

        .overview-copy h3 {
          margin: 0 0 0.3rem;
          color: ${ORANGE};
          font-size: 0.95rem;
          font-weight: 800;
          line-height: 1.2;
        }

        .overview-description {
          font-size: 0.88rem;
          line-height: 1.48;
          color: #252525;
        }

        .copy-paragraph {
          margin: 0 0 0.6rem;
        }

        .copy-list {
          margin: 0.35rem 0 0.65rem;
          padding-left: 1.15rem;
        }

        .copy-list li {
          margin-bottom: 0.35rem;
        }

        .role-tools {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 1px minmax(0, 1.3fr);
          gap: 1rem;
          align-items: center;
          margin-top: auto;
          padding-top: 1.5rem;
          flex-shrink: 0;
        }

        .role-block h3,
        .tools-block h3 {
          color: ${ORANGE};
          font-size: 0.9rem;
          font-weight: 800;
          margin: 0 0 0.5rem;
        }

        .role-block p {
          font-size: 0.75rem;
          line-height: 1.4;
          margin: 0;
        }

        .role-divider {
          width: 1px;
          height: 48px;
          background: #777;
        }

        .tools-block {
          min-width: 0;
        }

        .tool-icons {
          display: flex;
          flex-wrap: nowrap;
          align-items: center;
          gap: 0.55rem;
          width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          scrollbar-width: none;
          padding-bottom: 3px;
        }

        .tool-icons::-webkit-scrollbar {
          display: none;
        }

        .tool-icon {
          width: 22px;
          height: 22px;
          flex: 0 0 22px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .tool-icon img {
          width: 20px;
          height: 20px;
          object-fit: contain;
        }

        .tool-fallback {
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #292824;
          color: #fff;
          border-radius: 4px;
          font-size: 11px;
        }

        .overview-media {
          width: 62%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 3rem 2rem 0;
          box-sizing: border-box;
          background: transparent;
        }

        .overview-media img,
        .overview-media video {
          width: 100%;
          height: auto;
          max-height: 90%;
          object-fit: contain;
          border-radius: 12px;
        }

        /* ALL OTHER SLIDES: ORIGINAL 20 / 80 COMPOSITION */
        .text-column {
          width: 20%;
          min-width: 180px;
          max-height: 88vh;
          overflow-y: auto;
          padding-right: 0.5rem;
          box-sizing: border-box;
        }

        .portfolio-title {
          margin: 0 0 1rem;
          font-size: 1.5rem;
          line-height: 1.2;
          color: #171719;
        }

        .brief-description {
          font-size: 0.9rem;
          line-height: 1.6;
          color: #292824;
        }

        .media-column {
          width: 80%;
          height: 93vh;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .media-column img,
        .media-column video {
          width: 100%;
          height: auto;
          max-height: 100%;
          object-fit: cover;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 1);
          background: #fff;
        }

        .logo-media {
          width: 40%;
          height: 75vh;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .logo-media img {
          width: 100%;
          height: auto;
          max-height: 100%;
          object-fit: cover;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 1);
        }

        .site-link {
          margin-top: 0.7rem;
          font-size: 0.8rem;
        }

        .site-link a {
          color: ${ORANGE};
          text-decoration: underline;
        }

        /* NAVIGATION: reserve space beside the text */
        .backButton {
          position: absolute;
          top: 1.5rem;
          left: 4.5rem;
          z-index: 20;
          border: 0;
          background: transparent;
          color: #171719;
          cursor: pointer;
        }

        .navArrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          z-index: 30;
          width: 54px;
          height: 54px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.45);
          background: rgba(0, 0, 0, 0.85);
          color: #fff;
          font-size: 1.5rem;
          display: flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
        }

        .leftArrow {
          left: 18px;
        }

        .rightArrow {
          right: 18px;
        }

        .navArrow:hover {
          background: ${ORANGE};
          border-color: ${ORANGE};
        }

        .scroll-instruction {
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(0, 0, 0, 0.75);
          color: white;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 14px;
          z-index: 10;
          white-space: nowrap;
        }

        .portrait-warning {
          position: fixed;
          inset: 0;
          z-index: 999;
          background: rgba(0, 0, 0, 0.88);
          color: white;
          display: flex;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 2rem;
        }

        @media (max-height: 750px) and (orientation: landscape) {
          .overview-panel {
            padding-top: 2rem;
            padding-bottom: 1rem;
          }

          .overview-sections {
            gap: 0.65rem;
          }

          .role-tools {
            padding-top: 0.8rem;
          }
        }

        @media (max-width: 900px) {
          .overview-panel {
            width: 42%;
            padding-left: 4rem;
            padding-right: 1.3rem;
          }

          .overview-media {
            width: 58%;
          }

          .overview-description {
            font-size: 0.8rem;
          }

          .tool-icons {
            gap: 0.35rem;
          }

          .tool-icon {
            width: 19px;
            height: 19px;
            flex-basis: 19px;
          }

          .tool-icon img {
            width: 18px;
            height: 18px;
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
