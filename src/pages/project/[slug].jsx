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
          {bullets.map((bullet, index) => (
            <li key={index}>{bullet}</li>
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

function DetailSection({ label, value }) {
  if (!value) return null;

  return (
    <div className="detail-section">
      <h3 className="section-label">{label}</h3>
      <div className="copy">{formatBlocks(value)}</div>
    </div>
  );
}

function ToolSection({ tools = [] }) {
  if (!tools.length) return null;

  return (
    <div className="detail-section">
      <h3 className="section-label">TOOLS</h3>

      <div className="tool-grid">
        {tools.map((tool) => (
          <div className="tool-item" key={tool} title={tool}>
            {TOOL_ICONS[tool] ? (
              <img
                src={`https://cdn.simpleicons.org/${TOOL_ICONS[tool]}`}
                alt={`${tool} icon`}
                loading="lazy"
              />
            ) : (
              <span className="tool-fallback">
                {tool.slice(0, 1)}
              </span>
            )}

            <span>{tool}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProjectDetails({ projectData }) {
  const router = useRouter();
  const { slug } = router.query;

  const content = projectData?.project || [];

  const scrollRef = useRef(null);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [showInstruction, setShowInstruction] = useState(true);
  const [isPortrait, setIsPortrait] = useState(false);

  // Device orientation
  useEffect(() => {
    const checkOrientation = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };

    checkOrientation();

    window.addEventListener("resize", checkOrientation);

    return () => {
      window.removeEventListener("resize", checkOrientation);
    };
  }, []);

  // Slide navigation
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

  // Horizontal scroll tracking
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

  // Mouse wheel horizontal scrolling
  useEffect(() => {
    const element = scrollRef.current;

    if (!element) return;

    const handleWheel = (event) => {
      if (event.deltaY === 0) return;

      event.preventDefault();
      element.scrollLeft += event.deltaY;
    };

    element.addEventListener("wheel", handleWheel, {
      passive: false,
    });

    return () => {
      element.removeEventListener("wheel", handleWheel);
    };
  }, []);

  // Prevent background page scrolling
  useEffect(() => {
    const originalBodyStyle = document.body.style.overflow;
    const originalHtmlStyle =
      document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalBodyStyle;
      document.documentElement.style.overflow =
        originalHtmlStyle;
    };
  }, []);

  const goBack = () => {
    router.back();
  };

  return (
    <div className="project-shell">

      {/* Portrait orientation warning */}
      {isPortrait && (
        <div className="portrait-warning">
          <div>
            <h2>For A Better Viewing Experience</h2>
            <p>Please rotate your device to landscape mode.</p>
          </div>
        </div>
      )}

      {/* Back button */}
      <button
        className="backButton"
        onClick={goBack}
        aria-label="Back to previous page"
      >
        Back
      </button>

      {/* Previous slide */}
      {currentSlide > 0 && (
        <button
          className="navArrow leftArrow"
          onClick={prevSlide}
          aria-label="Previous slide"
        >
          ←
        </button>
      )}

      {/* Next slide */}
      {currentSlide < content.length - 1 && (
        <button
          className="navArrow rightArrow"
          onClick={nextSlide}
          aria-label="Next slide"
        >
          →
        </button>
      )}

      {/* Horizontal slide container */}
      <motion.div
        ref={scrollRef}
        className="slides-track"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{
          duration: 0.6,
          ease: "easeOut",
        }}
      >
        {content.map((section, index) => {
          const isLogofolio = slug === "logofolio";
          const hasImages = isLogofolio && section.images;
          const hasSingleImage =
            !isLogofolio && section.image;

          const isFirstSlide =
            index === 0 && !isLogofolio;

          return (
            <section
              className="project-slide"
              key={`${slug}-${index}`}
            >

              {/* Text content */}
              <div
                className={`text-column ${
                  isFirstSlide ? "first-slide-text" : ""
                }`}
              >
                <h2 className="portfolio-title">
                  {section.title}
                </h2>

                <div className="copy brief-description">
                  {formatBlocks(section.description)}
                </div>

                {/* My Role */}
                {isFirstSlide && section.role?.length > 0 && (
                  <div className="detail-section">
                    <h3 className="section-label">
                      MY ROLE
                    </h3>

                    <ul className="copy-list">
                      {section.role.map((role, i) => (
                        <li key={i}>{role}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Tools */}
                {isFirstSlide && (
                  <ToolSection tools={section.tools || []} />
                )}

                {/* Goals, Challenges, Solutions */}
                {isFirstSlide && (
                  <>
                    <DetailSection
                      label="GOALS"
                      value={section.goals}
                    />

                    <DetailSection
                      label="CHALLENGES"
                      value={section.challenges}
                    />

                    <DetailSection
                      label="SOLUTIONS"
                      value={section.solutions}
                    />
                  </>
                )}

                {/* Project link */}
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

              {/* Media content */}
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
                    Your browser does not support the video tag.
                  </video>
                </div>
              ) : hasSingleImage ? (
                <div className="media-column">
                  <img
                    src={section.image}
                    alt={section.title}
                  />
                </div>
              ) : hasImages ? (
                <>
                  <div className="logo-media">
                    <img
                      src={section.images.white}
                      alt={`${section.title} (White)`}
                    />
                  </div>

                  <div className="logo-media">
                    <img
                      src={section.images.black}
                      alt={`${section.title} (Black)`}
                    />
                  </div>
                </>
              ) : null}

              {/* Scroll instruction */}
              {index === 0 && showInstruction && (
                <div className="scroll-instruction">
                  Click arrows or scroll horizontally →
                </div>
              )}
            </section>
          );
        })}
      </motion.div>

      {/* Component styling */}
      <style jsx>{`
        .project-shell {
          position: relative;
          width: 100vw;
          height: 100vh;
        }

        .slides-track {
          display: flex;
          width: 100vw;
          height: 100vh;
          overflow-x: auto;
          overflow-y: hidden;
          scroll-snap-type: x mandatory;
        }

        .project-slide {
          position: relative;
          box-sizing: border-box;
          display: flex;
          flex: 0 0 100vw;
          width: 100vw;
          height: 100vh;
          align-items: center;
          justify-content: space-between;
          gap: 2rem;
          padding: 2rem;
          background: #f9f9f9;
          scroll-snap-align: start;
        }

        .text-column {
          width: 20%;
          min-width: 180px;
          max-height: 88vh;
          overflow-y: auto;
          padding-right: 0.5rem;
          box-sizing: border-box;
        }

        .first-slide-text {
          width: 45%;
          min-width: 275px;
        }

        .section-label {
          margin: 1.05rem 0 0.4rem;
          color: ${ORANGE};
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.09em;
        }

        .detail-section {
          margin-top: 0.75rem;
        }

        .copy {
          color: #292824;
          font-size: 0.86rem;
          line-height: 1.65;
          overflow-wrap: break-word;
        }

        .copy-paragraph {
          margin: 0 0 0.8rem;
          white-space: normal;
        }

        .copy-list {
          margin: 0.35rem 0 0.9rem;
          padding-left: 1.2rem;
          line-height: 1.65;
        }

        .copy-list li {
          margin-bottom: 0.45rem;
          padding-left: 0.15rem;
        }

        .brief-description {
          margin-bottom: 1rem;
        }

        .tool-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 0.65rem 1rem;
          margin: 0.55rem 0 0.8rem;
        }

        .tool-item {
          display: inline-flex;
          align-items: center;
          gap: 0.42rem;
          color: #292824;
          font-size: 0.78rem;
        }

        .tool-item img {
          width: 19px;
          height: 19px;
          object-fit: contain;
        }

        .tool-fallback {
          display: inline-flex;
          width: 19px;
          height: 19px;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          background: #292824;
          color: white;
          font-size: 12px;
        }

        .site-link {
          margin-top: 0.7rem;
          font-size: 0.8rem;
        }

        .site-link a {
          color: ${ORANGE};
          text-decoration: underline;
        }

        .media-column {
          width: 80%;
          height: 93vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .media-column img,
        .media-column video,
        .logo-media img {
          width: 100%;
          height: auto;
          max-height: 100%;
          object-fit: cover;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 1);
          background: #fff;
        }

        .media-column video {
          background: #000;
        }

        .logo-media {
          width: 40%;
          height: 75vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .scroll-instruction {
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          padding: 8px 16px;
          border-radius: 20px;
          background: rgba(0, 0, 0, 0.6);
          color: white;
          font-size: 14px;
          white-space: nowrap;
        }

        .portrait-warning {
          position: fixed;
          inset: 0;
          z-index: 999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          background: rgba(0, 0, 0, 0.88);
          color: white;
          text-align: center;
        }

        @media (max-width: 800px) {
          .project-slide {
            gap: 1rem;
            padding: 1.25rem;
          }

          .first-slide-text {
            width: 42%;
            min-width: 240px;
          }

          .media-column {
            width: 58%;
          }

          .copy {
            font-size: 0.76rem;
          }
        }
      `}</style>
    </div>
  );
}

export async function getStaticPaths() {
  const projects = projectDetails.projects || {};

  return {
    paths: Object.keys(projects).map((slug) => ({
      params: { slug },
    })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const projectData =
    projectDetails.projects[params.slug] || null;

  return {
    props: {
      projectData,
    },
  };
}
