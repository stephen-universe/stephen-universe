import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/router";
import projectDetails from "../../../content/data/projects.json";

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

const ORANGE = "#e84834";

function cleanBullet(line) {
  return line.replace(/^\s*(?:[•●▪◦*-]|\d+[.)])\s*/, "").trim();
}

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
    } else if (/^(?:[•●▪◦*-]|\d+[.)])\s+/.test(trimmed)) {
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
      index + 1 < matches.length
        ? matches[index + 1].index
        : source.length;

    sections[label] = source.slice(valueStart, valueEnd).trim();
  });

  const intro = matches.length
    ? source.slice(0, matches[0].index).trim()
    : source.trim();

  const roleText = sections["my role"] || "";
  const toolsText =
    sections["tools"] || sections["tools & technologies"] || "";

  const toItems = (value) =>
    value
      .split(
        /\n|;|,(?=\s*(?:Next\.js|React|TypeScript|Tailwind|Supabase|Adobe|Figma|Framer|JavaScript))/i
      )
      .map(cleanBullet)
      .filter(Boolean);

  return {
    intro,
    role: toItems(roleText),
    tools: toItems(toolsText),
  };
}

function ToolList({ tools }) {
  if (!tools?.length) return null;

  return (
    <div className="project-detail-section">
      <h3 className="brief-subtitle">TOOLS</h3>

      <div className="tool-icon-list">
        {tools.map((tool) => {
          const slug = TOOL_ICONS[tool];

          return (
            <div className="tool-icon-item" key={tool} title={tool}>
              {slug ? (
                <img
                  className="tool-icon"
                  src={`https://cdn.simpleicons.org/${slug}`}
                  alt=""
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : null}

              <span>{tool}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LabeledContent({ label, value }) {
  if (!value) return null;

  return (
    <div className="project-detail-section">
      <h3 className="brief-subtitle">
        <span className="brief-heading-icon" aria-hidden="true">
          {label === "GOALS"
            ? "◎"
            : label === "CHALLENGES"
            ? "◇"
            : "✓"}
        </span>
        {label}
      </h3>

      <div className="project-copy">
        {renderFormattedText(value)}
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

  const goToSlide = (index) => {
    setShowInstruction(false);

    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        left: window.innerWidth * index,
        behavior: "smooth",
      });
    }
  };

  const nextSlide = () =>
    currentSlide < content.length - 1 &&
    goToSlide(currentSlide + 1);

  const prevSlide = () =>
    currentSlide > 0 &&
    goToSlide(currentSlide - 1);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      setCurrentSlide(
        Math.round(container.scrollLeft / window.innerWidth)
      );
    };

    container.addEventListener("scroll", handleScroll);

    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, []);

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

  useEffect(() => {
    const bodyOverflow = document.body.style.overflow;
    const htmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = htmlOverflow;
    };
  }, []);

  return (
    <div
      className="project-details-shell"
      style={{
        backgroundColor: "#f9f9f9",
        backgroundImage: projectData?.meta?.background
          ? `url("${projectData.meta.background}")`
          : "none",
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
      }}
    >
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
        Back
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

      <nav
        className="slide-pagination"
        aria-label="Project slide navigation"
      >
        <span className="slide-pagination-count">
          {String(currentSlide + 1).padStart(2, "0")}
          <span>/</span>
          {String(content.length).padStart(2, "0")}
        </span>

        <div className="slide-pagination-bubbles">
          {content.map((_, index) => (
            <motion.button
              key={`slide-dot-${index}`}
              type="button"
              className={`slide-bubble ${
                currentSlide === index ? "is-active" : ""
              }`}
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={
                currentSlide === index ? "step" : undefined
              }
              whileHover={{ scale: 1.25 }}
              whileTap={{ scale: 0.88 }}
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 24,
              }}
            >
              {currentSlide === index && (
                <motion.span
                  className="slide-bubble-active"
                  layoutId="active-project-slide-bubble"
                  transition={{
                    type: "spring",
                    stiffness: 360,
                    damping: 30,
                  }}
                />
              )}
            </motion.button>
          ))}
        </div>
      </nav>

      <motion.div
        ref={scrollRef}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="project-slides-track"
      >
        {content.map((section, index) => {
          const isLogofolio = slug === "logofolio";
          const hasImages = isLogofolio && section.images;
          const hasSingleImage = !isLogofolio && section.image;
          const isFirstSlide = index === 0 && !isLogofolio;

          const parsed = isFirstSlide
            ? splitDescription(section.description)
            : {
                intro: section.description,
                role: [],
                tools: [],
              };

          return (
            <section
              className="project-slide"
              key={`${slug}-${index}`}
            >
              <div
                className={`project-text-column ${
                  isFirstSlide ? "project-text-column-first" : ""
                }`}
              >
                <h2 className="portfolio-title">
                  {section.title}
                </h2>

                <div className="brief-description project-copy">
                  {renderFormattedText(parsed.intro)}
                </div>

                {isFirstSlide && parsed.role.length > 0 && (
                  <div className="project-detail-section">
                    <h3 className="brief-subtitle">MY ROLE</h3>

                    <div className="project-copy">
                      <ul className="project-copy-list">
                        {parsed.role.map((role, i) => (
                          <li key={i}>{role}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {isFirstSlide && (
                  <ToolList tools={parsed.tools} />
                )}

                {isFirstSlide && (
                  <>
                    <LabeledContent
                      label="GOALS"
                      value={section.goals}
                    />

                    <LabeledContent
                      label="CHALLENGES"
                      value={section.challenges}
                    />

                    <LabeledContent
                      label="SOLUTIONS"
                      value={section.solutions}
                    />
                  </>
                )}

                {section.link && (
                  <p className="project-site-link">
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
                <div
                  className={`project-media-column ${
                    isFirstSlide
                      ? "project-media-column-first"
                      : ""
                  }`}
                >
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
                <div
                  className={`project-media-column ${
                    isFirstSlide
                      ? "project-media-column-first"
                      : ""
                  }`}
                >
                  <img
                    src={section.image}
                    alt={section.title}
                  />
                </div>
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

              {index === 0 && showInstruction && (
                <div className="scroll-instruction">
                  Click arrows or scroll horizontally →
                </div>
              )}
            </section>
          );
        })}
      </motion.div>

      <style jsx>{`
        .project-details-shell {
          position: relative;
          height: 100vh;
          width: 100vw;
          overflow: hidden;
        }

        .project-slides-track {
          position: relative;
          z-index: 1;
          display: flex;
          overflow-x: scroll;
          overflow-y: hidden;
          scroll-snap-type: x mandatory;
          height: 100vh;
          width: 100vw;
          background: transparent;
          scrollbar-width: none;
        }

        .project-slides-track::-webkit-scrollbar {
          display: none;
        }

        .project-slide {
          position: relative;
          flex: 0 0 100vw;
          height: 100vh;
          scroll-snap-align: start;
          background: transparent;
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
          padding: 2rem clamp(4.5rem, 6vw, 6.5rem);
          box-sizing: border-box;
          gap: clamp(1rem, 2vw, 2rem);
        }

        .project-text-column {
          width: 20%;
          min-width: 180px;
          max-height: 84vh;
          overflow-y: auto;
          padding-right: 0.5rem;
        }

        .project-text-column-first {
          width: 39%;
          min-width: 260px;
          max-height: 82vh;
        }

        .project-media-column {
          width: 80%;
          height: 86vh;
          display: flex;
          justify-content: center;
          align-items: center;
          min-width: 0;
        }

        .project-media-column-first {
          width: 54%;
          height: 78vh;
          padding: 0.75rem;
          box-sizing: border-box;
        }

        .project-media-column img,
        .project-media-column video,
        .logofolio-media-column img {
          width: 100%;
          height: auto;
          max-height: 100%;
          object-fit: contain;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.22);
          background: #fff;
        }

        .project-media-column-first img,
        .project-media-column-first video {
          width: 88%;
          max-width: 100%;
          max-height: 72vh;
          object-fit: contain;
        }

        .project-media-column video {
          background: #000;
        }

        .logofolio-media-column {
          width: 40%;
          height: 75vh;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .brief-subtitle {
          color: ${ORANGE} !important;
          font-size: 0.64rem;
          font-weight: 800;
          letter-spacing: 0.075em;
          margin: 0.65rem 0 0.25rem;
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }

        .brief-heading-icon {
          color: ${ORANGE};
          font-size: 0.78rem;
          line-height: 1;
        }

        .project-detail-section {
          margin-top: 0.55rem;
        }

        .project-copy {
          font-size: 0.72rem;
          line-height: 1.42;
          color: #292824;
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

        .tool-icon-list {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.35rem 0.65rem;
          margin-top: 0.35rem;
        }

        .tool-icon-item {
          display: inline-flex;
          align-items: center;
          gap: 0.28rem;
          font-size: 0.62rem;
          line-height: 1.2;
          color: #292824;
        }

        .tool-icon {
          width: clamp(0.78rem, 1vw, 0.95rem);
          height: clamp(0.78rem, 1vw, 0.95rem);
          object-fit: contain;
          flex: 0 0 auto;
        }

        .project-site-link {
          margin-top: 0.55rem;
          font-size: 0.68rem;
        }

        .project-site-link a {
          color: ${ORANGE};
          text-decoration: underline;
        }

        .scroll-instruction {
          position: absolute;
          z-index: 3;
          bottom: 4.5rem;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(0, 0, 0, 0.6);
          color: white;
          padding: 0.4rem 0.8rem;
          border-radius: 20px;
          font-size: 0.68rem;
          white-space: nowrap;
        }

        .slide-pagination {
          position: absolute;
          z-index: 10;
          left: 50%;
          bottom: 1.15rem;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 0.8rem;
          padding: 0.4rem 0.75rem;
          border: 1px solid rgba(41, 40, 36, 0.12);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.78);
          backdrop-filter: blur(12px);
        }

        .slide-pagination-count {
          font-size: 0.62rem;
          letter-spacing: 0.08em;
          font-variant-numeric: tabular-nums;
          color: #292824;
          white-space: nowrap;
        }

        .slide-pagination-count span {
          opacity: 0.45;
          padding: 0 0.12rem;
        }

        .slide-pagination-bubbles {
          display: flex;
          align-items: center;
          gap: 0.28rem;
        }

        .slide-bubble {
          position: relative;
          display: grid;
          place-items: center;
          width: 0.72rem;
          height: 0.72rem;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: rgba(41, 40, 36, 0.22);
          cursor: pointer;
        }

        .slide-bubble-active {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: ${ORANGE};
          box-shadow: 0 0 0.55rem rgba(232, 72, 52, 0.35);
        }

        .portrait-warning {
          position: fixed;
          inset: 0;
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
          .project-slide {
            padding: 1.25rem clamp(3.5rem, 7vw, 4.5rem);
            gap: 1rem;
          }

          .project-text-column-first {
            width: 42%;
            min-width: 220px;
          }

          .project-media-column-first {
            width: 52%;
          }

          .project-media-column-first img,
          .project-media-column-first video {
            width: 92%;
            max-height: 68vh;
          }

          .project-copy {
            font-size: 0.68rem;
          }

          .brief-subtitle {
            font-size: 0.6rem;
          }

          .tool-icon-item {
            font-size: 0.58rem;
          }
        }

        @media (max-height: 650px) {
          .project-text-column,
          .project-text-column-first {
            max-height: 76vh;
          }

          .project-media-column-first {
            height: 72vh;
          }

          .project-media-column-first img,
          .project-media-column-first video {
            max-height: 64vh;
          }

          .brief-subtitle {
            margin-top: 0.45rem;
          }

          .project-detail-section {
            margin-top: 0.35rem;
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
  const projectData = projectDetails.projects[params.slug] || null;

  return {
    props: { projectData },
  };
}
