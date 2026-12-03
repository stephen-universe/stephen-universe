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
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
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
      bullets.push(text.replace(/^(?:[•●▪◦*-]|\d+[.)])\s+/, ""));
    } else {
      flushBullets();
      paragraph.push(text);
    }
  });

  flushParagraph();
  flushBullets();

  return result;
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

function DetailSection({ label, value }) {
  if (!value) return null;

  return (
    <div className="detail-section">
      <h3 className="section-label">{label}</h3>
      <div className="copy">{formatBlocks(value)}</div>
    </div>
  );
}

function OverviewSection({ label, value, icon }) {
  if (!value) return null;

  return (
    <div className="overview-section">
      <div className="overview-section-heading">
        <span className="overview-section-icon">{icon}</span>
        <h3>{label}</h3>
      </div>

      <div className="overview-section-copy">
        {formatBlocks(value)}
      </div>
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

  useEffect(() => {
    const check = () =>
      setIsPortrait(window.innerHeight > window.innerWidth);

    check();
    window.addEventListener("resize", check);

    return () => window.removeEventListener("resize", check);
  }, []);

  const goToSlide = (index) => {
    setShowInstruction(false);

    scrollRef.current?.scrollTo({
      left: window.innerWidth * index,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () =>
      setCurrentSlide(
        Math.round(el.scrollLeft / window.innerWidth)
      );

    el.addEventListener("scroll", onScroll);

    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onWheel = (e) => {
      if (e.deltaY === 0) return;

      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };

    el.addEventListener("wheel", onWheel, { passive: false });

    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const body = document.body.style.overflow;
    const html = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = body;
      document.documentElement.style.overflow = html;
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
        className="backButton"
        onClick={() => router.back()}
        aria-label="Back to previous page"
      >
        Back
      </button>

      {currentSlide > 0 && (
        <button
          className="navArrow leftArrow"
          onClick={() => goToSlide(currentSlide - 1)}
          aria-label="Previous slide"
        >
          ←
        </button>
      )}

      {currentSlide < content.length - 1 && (
        <button
          className="navArrow rightArrow"
          onClick={() => goToSlide(currentSlide + 1)}
          aria-label="Next slide"
        >
          →
        </button>
      )}

      <motion.div
        ref={scrollRef}
        className="slides-track"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {content.map((section, index) => {
          const isLogofolio = slug === "logofolio";
          const first = index === 0 && !isLogofolio;

          return (
            <section
              className={`project-slide ${first ? "overview-slide" : ""}`}
              key={`${slug}-${index}`}
            >
              {first ? (
                <>
                  <div className="overview-panel">
                    <div className="overview-header">
                      {meta.logo && (
                        <img
                          className="overview-logo"
                          src={meta.logo}
                          alt=""
                        />
                      )}

                      <h2 className="overview-title">
                        {section.title}
                      </h2>
                    </div>

                    <div className="overview-intro">
                      {formatBlocks(section.description)}
                    </div>

                    <div className="overview-sections">
                      <OverviewSection
                        label="GOALS"
                        value={section.goals}
                        icon="◎"
                      />

                      <OverviewSection
                        label="CHALLENGES"
                        value={section.challenges}
                        icon="⌁"
                      />

                      <OverviewSection
                        label="SOLUTIONS"
                        value={section.solutions}
                        icon="✳"
                      />
                    </div>

                    <div className="overview-bottom">
                      {section.role?.length > 0 && (
                        <div className="overview-role">
                          <h3>MY ROLE</h3>
                          <ul>
                            {section.role.map((role, i) => (
                              <li key={i}>{role}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {section.tools?.length > 0 && (
                        <div className="overview-tools">
                          <h3>TOOLS</h3>
                          <div className="overview-tool-icons">
                            {section.tools.map((tool) => (
                              <div
                                className="overview-tool"
                                key={tool}
                                title={tool}
                              >
                                {TOOL_ICONS[tool] ? (
                                  <img
                                    src={`https://cdn.simpleicons.org/${TOOL_ICONS[tool]}`}
                                    alt={tool}
                                    loading="lazy"
                                  />
                                ) : (
                                  <span>{tool.slice(0, 1)}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {section.link && (
                      <p className="overview-site-link">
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

                  <div className="overview-media">
                    {section.video ? (
                      <video controls muted loop autoPlay playsInline>
                        <source
                          src={section.video}
                          type="video/mp4"
                        />
                        Your browser does not support the video tag.
                      </video>
                    ) : section.image ? (
                      <img
                        src={section.image}
                        alt={section.title}
                      />
                    ) : null}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-column">
                    <h2 className="portfolio-title">
                      {section.title}
                    </h2>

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
                          Visit Site
                        </a>
                      </p>
                    )}
                  </div>

                  {section.video ? (
                    <div className="media-column">
                      <video controls muted loop autoPlay playsInline>
                        <source
                          src={section.video}
                          type="video/mp4"
                        />
                        Your browser does not support the video tag.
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
                </>
              )}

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

        /* FIRST SLIDE ONLY */

        .overview-slide {
          gap: 0;
          padding: 1.5rem;
          background: #171719;
        }

        .overview-panel {
          width: 38%;
          height: 100%;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          padding: 2rem 2rem 1.5rem;
          background: #f8f5f2;
          border-radius: 12px 0 0 12px;
        }

        .overview-header {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          margin-bottom: 0.8rem;
        }

        .overview-logo {
          width: 38px;
          height: 38px;
          flex: 0 0 38px;
          object-fit: contain;
        }

        .overview-title {
          margin: 0;
          color: #292824;
          font-size: clamp(1.25rem, 1.8vw, 2rem);
          line-height: 1.1;
          font-weight: 800;
        }

        .overview-intro {
          color: #292824;
          font-size: 0.78rem;
          line-height: 1.5;
          margin-bottom: 0.5rem;
        }

        .overview-intro p {
          margin: 0 0 0.5rem;
        }

        .overview-sections {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .overview-section {
          margin-top: 0.55rem;
        }

        .overview-section-heading {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          margin-bottom: 0.2rem;
        }

        .overview-section-heading h3 {
          margin: 0;
          color: ${ORANGE};
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.08em;
        }

        .overview-section-icon {
          color: ${ORANGE};
          font-size: 1rem;
          line-height: 1;
        }

        .overview-section-copy {
          color: #292824;
          font-size: 0.72rem;
          line-height: 1.45;
        }

        .overview-section-copy p {
          margin: 0 0 0.35rem;
        }

        .overview-section-copy ul {
          margin: 0.2rem 0 0.4rem;
          padding-left: 1rem;
        }

        .overview-section-copy li {
          margin-bottom: 0.2rem;
        }

        .overview-bottom {
          margin-top: 0.9rem;
          padding-top: 0.7rem;
          border-top: 1px solid rgba(41, 40, 36, 0.15);
        }

        .overview-role h3,
        .overview-tools h3 {
          margin: 0 0 0.35rem;
          color: ${ORANGE};
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.08em;
        }

        .overview-role ul {
          margin: 0;
          padding-left: 1rem;
          color: #292824;
          font-size: 0.68rem;
          line-height: 1.4;
        }

        .overview-role li {
          margin-bottom: 0.15rem;
        }

        .overview-tools {
          margin-top: 0.65rem;
        }

        .overview-tool-icons {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.55rem;
        }

        .overview-tool {
          width: 21px;
          height: 21px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .overview-tool img {
          width: 19px;
          height: 19px;
          object-fit: contain;
        }

        .overview-tool span {
          display: flex;
          width: 19px;
          height: 19px;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          background: #292824;
          color: #fff;
          font-size: 11px;
        }

        .overview-site-link {
          margin-top: 0.7rem;
          font-size: 0.72rem;
        }

        .overview-site-link a {
          color: ${ORANGE};
          text-decoration: underline;
        }

        .overview-media {
          width: 62%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: #171719;
          border-radius: 0 12px 12px 0;
        }

        .overview-media img,
        .overview-media video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        /* ORIGINAL REMAINING SLIDE STYLES */

        .text-column {
          width: 20%;
          min-width: 180px;
          max-height: 88vh;
          overflow-y: auto;
          padding-right: 0.5rem;
          box-sizing: border-box;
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
          line-height: 1.55;
        }

        .copy-paragraph {
          margin: 0 0 0.7rem;
        }

        .copy-list {
          margin: 0.25rem 0 0.75rem;
          padding-left: 1.2rem;
        }

        .copy-list li {
          margin: 0 0 0.4rem;
          padding-left: 0.15rem;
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

          .overview-slide {
            gap: 0;
            padding: 1rem;
          }

          .overview-panel {
            padding: 1.2rem;
          }

          .overview-media {
            width: 62%;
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
    props: { projectData },
  };
}
