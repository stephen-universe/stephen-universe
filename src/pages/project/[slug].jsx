import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/router";
import projectDetails from "../../../content/data/projects.json";

const ORANGE = "#e84834";
const TOOLS_PER_ROW = 6;

// Icon slugs for cdn.simpleicons.org. Keys are matched case-insensitively.
const TOOL_ICONS = {
  "next.js": "nextdotjs",
  react: "react",
  typescript: "typescript",
  "tailwind css": "tailwindcss",
  supabase: "supabase",
  tinacms: "tinacms",
  javascript: "javascript",
  figma: "figma",
  framer: "framer",
  notion: "notion",
  "adobe xd": "adobexd",
  "adobe illustrator": "adobeillustrator",
  illustrator: "adobeillustrator",
  "adobe photoshop": "adobephotoshop",
  photoshop: "adobephotoshop",
  "adobe indesign": "adobeindesign",
  indesign: "adobeindesign",
  "adobe after effects": "adobeaftereffects",
  "after effects": "adobeaftereffects",
};

// Fallback canvas used when a project has no meta.background image.
const DEFAULT_CANVAS = [
  "radial-gradient(ellipse at 4% 0%, rgba(232, 72, 52, 0.16), transparent 22%)",
  "radial-gradient(ellipse at 96% 100%, rgba(232, 72, 52, 0.14), transparent 24%)",
  "linear-gradient(90deg, #fcfcfc, #f4f3f2)",
].join(", ");

function cleanBullet(line) {
  return line.replace(/^\s*(?:[•●▪◦*-]|\d+[.)])\s*/, "").trim();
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

// Used for Goals, Challenges, and Solutions.
// Removes bullet characters, indentation, and unnecessary line breaks.
function renderSectionText(value) {
  if (!value) return null;

  const text = String(value)
    .replace(/\\n/g, "\n")
    .split("\n")
    .map((line) => cleanBullet(line))
    .filter(Boolean)
    .join(" ");

  return <p className="section-plain-text">{text}</p>;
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

  const roleText = sections["my role"] || "";
  const toolsText = sections["tools"] || sections["tools & technologies"] || "";

  const toItems = (value, splitter) =>
    value
      .split(splitter)
      .map(cleanBullet)
      .filter(Boolean);

  return {
    intro,
    role: toItems(roleText, /\n|;/),
    tools: toItems(toolsText, /\n|;|,/),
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
      <span className="labeled-icon" style={{ color: ORANGE }}>
        {Icon && <Icon />}
      </span>

      <h3 className="brief-subtitle" style={{ color: ORANGE }}>
        {label}:
      </h3>

      <div className="section-copy">{renderSectionText(value)}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tools: icons only, one row, new row only after TOOLS_PER_ROW items   */
/* ------------------------------------------------------------------ */

function ToolIcon({ tool }) {
  const [failed, setFailed] = useState(false);
  const slug = TOOL_ICONS[tool.toLowerCase()];

  if (!slug || failed) {
    return (
      <span className="tool-chip" title={tool}>
        {tool}
      </span>
    );
  }

  return (
    <span className="tool-tile" title={tool} role="img" aria-label={tool}>
      <img
        className="tool-icon"
        src={`https://cdn.simpleicons.org/${slug}`}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
      />
    </span>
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

export default function ProjectDetails({ projectData }) {
  const router = useRouter();
  const { slug } = router.query;
  const content = projectData?.project || [];

  const scrollRef = useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showInstruction, setShowInstruction] = useState(true);
  const [isPortrait, setIsPortrait] = useState(false);

  // One canvas image shared by every slide of the project.
  const canvasImage = projectData?.meta?.background
    ? `url("${projectData.meta.background}")`
    : DEFAULT_CANVAS;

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

  // ---------------------------------------------------------------
  // HORIZONTAL SCROLL CODE: UNCHANGED FROM ORIGINAL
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

  // Wheel handling for horizontal scroll
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      if (e.deltaY === 0) return;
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
      className="project-details-shell"
      style={{
        position: "relative",
        height: "100vh",
        width: "100vw",
        backgroundColor: "#f9f9f9",
      }}
    >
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
      <nav className="slide-pagination" aria-label="Project slide navigation">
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
                  backgroundColor: active ? ORANGE : "rgba(41, 40, 36, 0.24)",
                }}
                whileHover={{ scaleY: 1.5 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
              />
            );
          })}
        </div>
      </nav>

      {/* Slides Container: UNCHANGED FROM ORIGINAL */}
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
        }}
      >
        {content.map((section, i) => {
          const isLogofolio = slug === "logofolio";
          const hasImages = isLogofolio && section.images;
          const hasSingleImage = !isLogofolio && section.image;
          const isFirstSlide = i === 0 && !isLogofolio;

          const parsed = isFirstSlide
            ? splitDescription(section.description)
            : { intro: section.description, role: [], tools: [] };

          return (
            <section
              key={i}
              style={{
                flex: "0 0 100vw",
                height: "100vh",
                scrollSnapAlign: "start",
                position: "relative",
                /* Continuous canvas: every slide shows its own vertical
                   slice of one image that is content.length screens wide. */
                backgroundColor: "#f9f9f9",
                backgroundImage: canvasImage,
                backgroundRepeat: "no-repeat",
                backgroundSize: `${content.length * 100}vw 100vh`,
                backgroundPosition: `${-i * 100}vw 0`,
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                /* Wide side padding keeps content clear of the arrows. */
                padding: "2rem clamp(5.5rem, 8vw, 8.5rem)",
                boxSizing: "border-box",
                gap: "2rem",
              }}
            >
              {/* Curved dark panel behind the first slide's image */}
              {isFirstSlide && (
                <div className="first-slide-curve" aria-hidden="true" />
              )}

              {/* Text Content */}
              <div
                className={`project-text-column ${
                  isFirstSlide ? "project-text-column-first" : ""
                }`}
              >
                <h2 className="portfolio-title">{section.title}</h2>

                <div className="brief-description project-copy">
                  {renderFormattedText(parsed.intro)}
                </div>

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
                  <p className="project-site-link">
                    <a
                      data-label="clicked project link for CCS"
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
                  (parsed.role.length > 0 || parsed.tools.length > 0) && (
                    <div className="project-meta-row">
                      {parsed.role.length > 0 && (
                        <div className="project-meta-block">
                          <h3
                            className="brief-subtitle"
                            style={{ color: ORANGE }}
                          >
                            My Role
                          </h3>
                          <div className="section-copy">
                            <p className="section-plain-text">
                              {parsed.role.join(", ")}
                            </p>
                          </div>
                        </div>
                      )}

                      {parsed.tools.length > 0 && (
                        <div className="project-meta-block">
                          <h3
                            className="brief-subtitle"
                            style={{ color: ORANGE }}
                          >
                            Tools
                          </h3>
                          <ToolList tools={parsed.tools} />
                        </div>
                      )}
                    </div>
                  )}
              </div>

              {/* Media Content */}
              {section.video ? (
                <div
                  className={`project-media-column ${
                    isFirstSlide ? "project-media-column-first" : ""
                  }`}
                >
                  <video controls muted loop autoPlay playsInline>
                    <source src={section.video} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
              ) : hasSingleImage ? (
                <div
                  className={`project-media-column ${
                    isFirstSlide ? "project-media-column-first" : ""
                  }`}
                >
                  <img src={section.image} alt={section.title} />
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

      {/*
        "global" is required: scoped styled-jsx styles do not reach elements
        rendered inside child components (ToolList, LabeledContent).
        No scroll or snap rules live in this block.
      */}
      <style jsx global>{`
        /* ---------- Columns ---------- */
        .project-text-column,
        .project-media-column,
        .logofolio-media-column {
          position: relative;
          z-index: 1;
        }

        .project-text-column {
          width: 22%;
          min-width: 180px;
          max-height: 84vh;
          overflow-y: auto;
          overflow-x: hidden;
          padding-right: 0.5rem;
          flex-shrink: 0;
        }

        /* First slide: text sits fully left of the curve, image on the panel */
        .project-text-column-first {
          width: 37%;
          min-width: 260px;
          height: 84vh;
          max-height: 84vh;
          display: flex;
          flex-direction: column;
        }

        .project-media-column {
          width: 74%;
          height: 82vh;
          min-width: 0;
          display: flex;
          justify-content: center;
          align-items: center;
          flex-shrink: 1;
        }

        .project-media-column-first {
          width: 50%;
          height: 78vh;
          padding: 0;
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

        /* First slide image blends into the dark curved panel */
        .project-media-column-first img,
        .project-media-column-first video {
          max-height: 72vh;
          border-radius: 0;
          box-shadow: none;
          background: transparent;
        }

        .project-media-column video {
          background: #000;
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

        /* ---------- Curved panel (first slide only) ---------- */
        .first-slide-curve {
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          width: 56vw;
          z-index: 0;
          pointer-events: none;
          border-top-left-radius: 38% 55%;
          border-bottom-left-radius: 50% 45%;
          background: radial-gradient(
              circle at 94% 6%,
              rgba(232, 72, 52, 0.95),
              transparent 36%
            ),
            radial-gradient(
              circle at 72% 100%,
              rgba(232, 72, 52, 0.6),
              transparent 40%
            ),
            #141414;
        }

        /* ---------- Type ---------- */
        .project-details-shell .project-copy {
          font-size: clamp(0.78rem, 1vw, 1rem) !important;
          line-height: 1.4;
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

        .intro-rule {
          width: 3.5rem;
          height: 2px;
          margin: 0.4rem 0 0.9rem;
          background: ${ORANGE};
          flex-shrink: 0;
        }

        /* Labels: always orange, larger than the section text */
        .project-details-shell .brief-subtitle {
          color: ${ORANGE} !important;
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
          color: #292824;
        }

        .project-details-shell .section-plain-text {
          margin: 0 !important;
          padding: 0 !important;
          text-indent: 0;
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
          align-items: stretch;
          gap: 1.1rem;
          padding-top: 0.8rem;
        }

        .project-meta-block {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .project-meta-block + .project-meta-block {
          border-left: 1px solid rgba(41, 40, 36, 0.35);
          padding-left: 1.1rem;
        }

        /* Tools: icons only, one row, new row only after 6 */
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
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 auto;
          width: clamp(1.5rem, 1.9vw, 2rem);
          height: clamp(1.5rem, 1.9vw, 2rem);
          padding: 0.28rem;
          box-sizing: border-box;
          border-radius: 0.45rem;
          background: #fff;
          box-shadow: 0 1px 6px rgba(0, 0, 0, 0.12);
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

        .tool-chip {
          display: inline-flex;
          align-items: center;
          padding: 0.2rem 0.5rem;
          border-radius: 999px;
          background: #fff;
          box-shadow: 0 1px 6px rgba(0, 0, 0, 0.12);
          font-size: clamp(0.6rem, 0.72vw, 0.75rem);
          line-height: 1.2;
          color: #292824;
          white-space: nowrap;
        }

        /* ---------- Misc ---------- */
        .project-site-link {
          margin-top: 0.55rem;
          font-size: clamp(0.7rem, 0.85vw, 0.9rem);
        }

        .project-site-link a {
          color: ${ORANGE};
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

          .project-media-column-first {
            width: 48%;
          }

          .first-slide-curve {
            width: 58vw;
          }

          .project-meta-row {
            gap: 0.8rem;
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

          .project-media-column-first {
            height: 72vh;
          }

          .project-media-column-first img,
          .project-media-column-first video {
            max-height: 64vh;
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
