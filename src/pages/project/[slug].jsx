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

function cleanBullet(line) {
  return line.replace(/^\s*(?:[•●▪◦*-]|\d+[.)])\s*/, "").trim();
}

function formatBlocks(value) {
  if (!value) return null;

  const lines = String(value).replace(/\\n/g, "\n").split(/\r?\n/);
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
          {bullets.map((item, index) => (
            <li key={index}>{item}</li>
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
      bullets.push(cleanBullet(text));
    } else {
      flushBullets();
      paragraph.push(text);
    }
  });

  flushParagraph();
  flushBullets();

  return result;
}

function splitDescription(description = "") {
  const roleMatch = description.match(
    /(?:^|\n)\s*MY ROLE\s*\n([\s\S]*?)(?=\n\s*TOOLS\s*\n|$)/i
  );

  const toolsMatch = description.match(
    /(?:^|\n)\s*TOOLS\s*\n([\s\S]*)$/i
  );

  const intro = description
    .replace(
      /(?:^|\n)\s*MY ROLE\s*\n[\s\S]*?(?=\n\s*TOOLS\s*\n|$)/i,
      ""
    )
    .replace(/(?:^|\n)\s*TOOLS\s*\n[\s\S]*$/i, "")
    .trim();

  const role = roleMatch
    ? roleMatch[1].split("\n").map(cleanBullet).filter(Boolean)
    : [];

  const tools = toolsMatch
    ? toolsMatch[1].split("\n").map(cleanBullet).filter(Boolean)
    : [];

  return { intro, role, tools };
}

function SectionIcon({ type }) {
  const common = {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    goals: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" />
      </>
    ),
    challenges: (
      <>
        <path d="M12 3 2.8 20h18.4L12 3Z" />
        <path d="M12 9v5" />
        <path d="M12 17.5h.01" />
      </>
    ),
    solutions: (
      <>
        <path d="m5 12 4 4L19 6" />
        <circle cx="12" cy="12" r="10" />
      </>
    ),
  };

  return (
    <svg {...common}>
      {paths[type]}
    </svg>
  );
}

function ToolIcons({ tools = [] }) {
  if (!tools.length) return null;

  return (
    <div className="tool-icons">
      {tools.map((tool) => {
        const icon = TOOL_ICONS[tool];

        return (
          <div className="tool-icon-item" key={tool} title={tool}>
            {icon ? (
              <img
                src={`https://cdn.simpleicons.org/${icon}`}
                alt=""
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span className="tool-fallback">
                {tool.slice(0, 1)}
              </span>
            )}
            <span className="tool-name">{tool}</span>
          </div>
        );
      })}
    </div>
  );
}

function OverviewSection({ type, label, value }) {
  if (!value) return null;

  return (
    <div className="overview-section">
      <h3 className="overview-label">
        <span className="overview-icon">
          <SectionIcon type={type} />
        </span>
        {label}
      </h3>

      <div className="overview-copy">
        {formatBlocks(value)}
      </div>
    </div>
  );
}

function RoleSection({ roles }) {
  if (!roles?.length) return null;

  return (
    <div className="overview-detail">
      <h3 className="detail-heading">MY ROLE</h3>
      <ul className="role-list">
        {roles.map((role, index) => (
          <li key={index}>{role}</li>
        ))}
      </ul>
    </div>
  );
}

function OverviewSlide({ section, meta, parsed }) {
  return (
    <section className="project-slide first-slide">
      <div className="overview-panel">
        <div className="project-heading">
          {meta?.logo && (
            <img
              className="project-logo"
              src={meta.logo}
              alt=""
            />
          )}

          <div className="project-heading-text">
            <h1 className="overview-title">{section.title}</h1>
            <p className="overview-tagline">{parsed.intro}</p>
          </div>
        </div>

        <div className="overview-divider" />

        <div className="overview-sections">
          <OverviewSection
            type="goals"
            label="GOALS"
            value={section.goals}
          />

          <OverviewSection
            type="challenges"
            label="CHALLENGES"
            value={section.challenges}
          />

          <OverviewSection
            type="solutions"
            label="SOLUTIONS"
            value={section.solutions}
          />
        </div>

        <div className="overview-footer">
          <RoleSection roles={parsed.role} />

          {parsed.tools.length > 0 && (
            <div className="overview-detail">
              <h3 className="detail-heading">TOOLS</h3>
              <ToolIcons tools={parsed.tools} />
            </div>
          )}

          {section.link && (
            <p className="site-link">
              <a
                href={section.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit Site ↗
              </a>
            </p>
          )}
        </div>
      </div>

      <div className="overview-media">
        {section.video ? (
          <video controls muted loop autoPlay playsInline>
            <source src={section.video} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        ) : section.image ? (
          <img src={section.image} alt={section.title} />
        ) : (
          <div className="media-placeholder">
            {section.title}
          </div>
        )}
      </div>
    </section>
  );
}

function DetailSection({ label, value }) {
  if (!value) return null;

  return (
    <div className="detail-section">
      <h3 className="section-label">{label}</h3>
      <div className="copy">
        {formatBlocks(value)}
      </div>
    </div>
  );
}

function ContentSlide({ section, isLogofolio }) {
  const hasImages = isLogofolio && section.images;
  const hasSingleImage = !isLogofolio && section.image;

  return (
    <section className="project-slide content-slide">
      <div className="text-column">
        <h2 className="portfolio-title">{section.title}</h2>

        <div className="copy brief-description">
          {formatBlocks(section.description)}
        </div>

        {section.link && (
          <p className="site-link">
            <a
              href={section.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Site ↗
            </a>
          </p>
        )}
      </div>

      {section.video ? (
        <div className="media-column">
          <video controls muted loop autoPlay playsInline>
            <source src={section.video} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      ) : hasSingleImage ? (
        <div className="media-column">
          <img src={section.image} alt={section.title} />
        </div>
      ) : hasImages ? (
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
    </section>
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

  // Preserve the original vertical-wheel-to-horizontal-scroll behavior.
  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    const handleWheel = (event) => {
      if (event.deltaY === 0) return;

      event.preventDefault();
      element.scrollLeft += event.deltaY;
      setShowInstruction(false);
    };

    element.addEventListener("wheel", handleWheel, {
      passive: false,
    });

    return () => {
      element.removeEventListener("wheel", handleWheel);
    };
  }, []);

  // Keep the page itself from scrolling while the project slides are active.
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

      <motion.div
        ref={scrollRef}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="slides-track"
      >
        {content.map((section, index) => {
          const isLogofolio = slug === "logofolio";
          const isFirstSlide = index === 0 && !isLogofolio;

          if (isFirstSlide) {
            const parsed = splitDescription(section.description);

            return (
              <div key={`${slug}-${index}`} className="slide-wrapper">
                <OverviewSlide
                  section={section}
                  meta={meta}
                  parsed={parsed}
                />

                {showInstruction && (
                  <div className="scroll-instruction">
                    Click arrows or scroll horizontally →
                  </div>
                )}
              </div>
            );
          }

          return (
            <div key={`${slug}-${index}`} className="slide-wrapper">
              <ContentSlide
                section={section}
                isLogofolio={isLogofolio}
              />
            </div>
          );
        })}
      </motion.div>

      <style jsx>{`
        .project-shell {
          position: relative;
          width: 100vw;
          height: 100vh;
          overflow: hidden;
          background: #171719;
        }

        /* Horizontal slide mechanics */
        .slides-track {
          display: flex;
          width: 100vw;
          height: 100vh;
          overflow-x: scroll;
          overflow-y: hidden;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }

        .slides-track::-webkit-scrollbar {
          display: none;
        }

        .slide-wrapper {
          position: relative;
          flex: 0 0 100vw;
          width: 100vw;
          height: 100vh;
          scroll-snap-align: start;
          overflow: hidden;
        }

        .project-slide {
          position: relative;
          box-sizing: border-box;
          display: flex;
          width: 100%;
          height: 100%;
          align-items: center;
          justify-content: space-between;
          gap: 2rem;
          padding: 2rem;
        }

        /* First slide overview */
        .first-slide {
          background: #171719;
          color: #f8f5f2;
          gap: 2rem;
        }

        .overview-panel {
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          box-sizing: border-box;
          width: 38%;
          height: 100%;
          max-height: 100%;
          padding: 2.8rem 2rem 1.5rem 2.5rem;
          overflow-y: auto;
          overflow-x: hidden;
          background: #f8f5f2;
          color: #292824;
          border-radius: 12px;
          scrollbar-width: thin;
        }

        .project-heading {
          display: flex;
          align-items: center;
          gap: 0.8rem;
        }

        .project-logo {
          width: 32px;
          height: 32px;
          flex: 0 0 32px;
          object-fit: contain;
        }

        .project-heading-text {
          min-width: 0;
        }

        .overview-title {
          margin: 0;
          color: #292824;
          font-size: clamp(1.5rem, 2.2vw, 2.5rem);
          line-height: 1.08;
          font-weight: 800;
        }

        .overview-tagline {
          margin: 0.35rem 0 0;
          color: #55544d;
          font-size: 0.85rem;
          line-height: 1.4;
        }

        .overview-divider {
          width: 55px;
          height: 2px;
          flex: 0 0 2px;
          margin: 1.1rem 0 0.4rem;
          background: ${ORANGE};
        }

        .overview-sections {
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }

        .overview-section {
          margin-top: 0.55rem;
        }

        .overview-label {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          margin: 0 0 0.25rem;
          color: ${ORANGE};
          font-size: 0.76rem;
          line-height: 1.3;
          font-weight: 800;
          letter-spacing: 0.07em;
        }

        .overview-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .overview-copy {
          color: #292824;
          font-size: 0.72rem;
          line-height: 1.42;
        }

        .overview-copy :global(p) {
          margin: 0 0 0.35rem;
        }

        .overview-copy :global(ul) {
          margin: 0.2rem 0 0.4rem;
          padding-left: 1rem;
        }

        .overview-copy :global(li) {
          margin-bottom: 0.2rem;
        }

        .overview-footer {
          margin-top: 0.9rem;
          padding-top: 0.75rem;
          border-top: 1px solid rgba(41, 40, 36, 0.15);
        }

        .overview-detail {
          margin-top: 0.55rem;
        }

        .detail-heading {
          margin: 0 0 0.35rem;
          color: ${ORANGE};
          font-size: 0.76rem;
          font-weight: 800;
          letter-spacing: 0.07em;
        }

        .role-list {
          margin: 0;
          padding-left: 1rem;
          color: #292824;
          font-size: 0.65rem;
          line-height: 1.4;
        }

        .role-list li {
          margin-bottom: 0.15rem;
        }

        .tool-icons {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.45rem 0.65rem;
        }

        .tool-icon-item {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          color: #292824;
          font-size: 0.62rem;
          white-space: nowrap;
        }

        .tool-icon-item img {
          width: 15px;
          height: 15px;
          object-fit: contain;
        }

        .tool-fallback {
          display: inline-flex;
          width: 15px;
          height: 15px;
          align-items: center;
          justify-content: center;
          border-radius: 3px;
          background: #292824;
          color: white;
          font-size: 9px;
        }

        .site-link {
          margin: 0.65rem 0 0;
          font-size: 0.72rem;
        }

        .site-link a {
          color: ${ORANGE};
          text-decoration: underline;
        }

        /* First slide media */
        .overview-media {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 62%;
          height: 100%;
          min-width: 0;
          overflow: hidden;
        }

        .overview-media img,
        .overview-media video {
          display: block;
          width: 100%;
          height: 100%;
          max-height: 92vh;
          object-fit: contain;
          border-radius: 10px;
          background: #222;
        }

        .media-placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 80%;
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 10px;
          color: #f8f5f2;
          font-size: 1.2rem;
        }

        /* Remaining slides */
        .content-slide {
          background: #f9f9f9;
          color: #292824;
        }

        .text-column {
          box-sizing: border-box;
          width: 20%;
          min-width: 180px;
          max-height: 88vh;
          padding-right: 0.5rem;
          overflow-y: auto;
          scrollbar-width: thin;
        }

        .portfolio-title {
          margin: 0 0 0.8rem;
          color: #292824;
          font-size: 1.2rem;
          line-height: 1.2;
          font-weight: 800;
        }

        .brief-description {
          margin-top: 0.5rem;
        }

        .copy {
          color: #292824;
          font-size: 0.76rem;
          line-height: 1.5;
        }

        .copy-paragraph {
          margin: 0 0 0.65rem;
        }

        .copy-list {
          margin: 0.25rem 0 0.65rem;
          padding-left: 1.1rem;
        }

        .copy-list li {
          margin-bottom: 0.3rem;
          padding-left: 0.1rem;
        }

        .media-column {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 80%;
          height: 93vh;
          min-width: 0;
        }

        .media-column img,
        .media-column video,
        .logo-media img {
          display: block;
          width: 100%;
          height: auto;
          max-height: 100%;
          object-fit: contain;
          border-radius: 10px;
          background: #fff;
        }

        .logo-media {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40%;
          height: 75vh;
        }

        .scroll-instruction {
          position: absolute;
          z-index: 5;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          padding: 7px 13px;
          border-radius: 20px;
          background: rgba(0, 0, 0, 0.65);
          color: white;
          font-size: 0.72rem;
          white-space: nowrap;
          pointer-events: none;
        }

        /* Navigation */
        .backButton {
          position: fixed;
          z-index: 40;
          top: 1.5rem;
          left: 2rem;
          padding: 0.5rem 0.8rem;
          border: 1px solid rgba(255, 255, 255, 0.25);
          border-radius: 4px;
          background: rgba(23, 23, 25, 0.85);
          color: white;
          font-size: 0.75rem;
          cursor: pointer;
        }

        .navArrow {
          position: fixed;
          z-index: 40;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border: 0;
          border-radius: 50%;
          background: rgba(20, 20, 20, 0.72);
          color: white;
          font-size: 1.3rem;
          cursor: pointer;
        }

        .leftArrow {
          left: 12px;
        }

        .rightArrow {
          right: 12px;
        }

        .portrait-warning {
          position: fixed;
          z-index: 999;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          background: rgba(0, 0, 0, 0.9);
          color: white;
          text-align: center;
        }

        .portrait-warning h2 {
          font-size: 1.2rem;
        }

        .portrait-warning p {
          font-size: 0.85rem;
        }

        @media (max-width: 800px) {
          .project-slide {
            gap: 1rem;
            padding: 1.25rem;
          }

          .overview-panel {
            width: 42%;
            padding: 2.8rem 1rem 1rem;
          }

          .overview-media {
            width: 58%;
          }

          .overview-title {
            font-size: 1.4rem;
          }

          .overview-tagline {
            font-size: 0.75rem;
          }

          .overview-copy {
            font-size: 0.68rem;
          }

          .text-column {
            width: 24%;
            min-width: 150px;
          }

          .media-column {
            width: 76%;
          }

          .copy {
            font-size: 0.7rem;
          }

          .tool-icons {
            gap: 0.35rem;
          }

          .tool-icon-item {
            font-size: 0.58rem;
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
