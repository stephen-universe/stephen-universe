import { useRef, useEffect, useState } from "react";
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

/* Extract role and tools from the original description text.
   Also supports separate role/tools fields if you add them later. */
function parseOverview(section) {
  const description = section.description || "";

  const roleMatch = description.match(
    /(?:^|\n)\s*My role\s*:\s*([\s\S]*?)(?=\n\s*(?:Core challenge|Challenge|Solution|Tools(?:\s*&\s*technologies)?)\s*:|$)/i
  );

  const challengeMatch = description.match(
    /(?:^|\n)\s*Core challenge\s*:\s*([\s\S]*?)(?=\n\s*(?:Solution|Tools(?:\s*&\s*technologies)?)\s*:|$)/i
  );

  const solutionMatch = description.match(
    /(?:^|\n)\s*Solution\s*:\s*([\s\S]*?)(?=\n\s*Tools(?:\s*&\s*technologies)?\s*:|$)/i
  );

  const toolsMatch = description.match(
    /(?:^|\n)\s*Tools(?:\s*&\s*technologies)?\s*:\s*([\s\S]*?)$/i
  );

  let intro = description
    .replace(
      /(?:^|\n)\s*My role\s*:\s*[\s\S]*?(?=\n\s*(?:Core challenge|Challenge|Solution|Tools(?:\s*&\s*technologies)?)\s*:|$)/i,
      ""
    )
    .replace(
      /(?:^|\n)\s*Core challenge\s*:\s*[\s\S]*?(?=\n\s*(?:Solution|Tools(?:\s*&\s*technologies)?)\s*:|$)/i,
      ""
    )
    .replace(
      /(?:^|\n)\s*Solution\s*:\s*[\s\S]*?(?=\n\s*Tools(?:\s*&\s*technologies)?\s*:|$)/i,
      ""
    )
    .replace(
      /(?:^|\n)\s*Tools(?:\s*&\s*technologies)?\s*:\s*[\s\S]*$/i,
      ""
    )
    .trim();

  const role = section.role
    ? Array.isArray(section.role)
      ? section.role
      : [section.role]
    : roleMatch
      ? [roleMatch[1].trim()]
      : [];

  const tools = section.tools
    ? section.tools
    : toolsMatch
      ? toolsMatch[1]
          .split(/,\s*/)
          .map((tool) => tool.trim().replace(/[.]$/, ""))
          .filter(Boolean)
      : [];

  return {
    intro,
    role,
    tools,
    challenge: section.challenge || challengeMatch?.[1]?.trim(),
    solution: section.solution || solutionMatch?.[1]?.trim(),
  };
}

function ToolIcons({ tools = [] }) {
  if (!tools.length) return null;

  return (
    <div className="overview-tool-icons">
      {tools.map((tool) => (
        <div className="overview-tool" key={tool} title={tool}>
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
      const slideIndex = Math.round(
        container.scrollLeft / window.innerWidth
      );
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

  const goBack = () => {
    router.back();
  };

  return (
    <div style={{ position: "relative", height: "100vh", width: "100vw" }}>
      {/* Portrait mode warning */}
      {isPortrait && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0, 0, 0, 0.85)",
            color: "white",
            zIndex: 999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            padding: "2rem",
          }}
        >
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

      {/* Slides Container */}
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

          const overview = isFirstSlide
            ? parseOverview(section)
            : null;

          return (
            <section
              key={i}
              style={{
                flex: "0 0 100vw",
                height: "100vh",
                scrollSnapAlign: "start",
                background: isFirstSlide ? "#171719" : "#f9f9f9",
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                padding: isFirstSlide ? "1.5rem" : "2rem",
                boxSizing: "border-box",
                gap: isFirstSlide ? "0" : "2rem",
              }}
            >
              {/* FIRST SLIDE ONLY */}
              {isFirstSlide ? (
                <>
                  <div className="overview-panel">
                    <div className="overview-header">
                      <div className="overview-project-icon">
                        {meta.logo || section.logo ? (
                          <img
                            src={meta.logo || section.logo}
                            alt=""
                          />
                        ) : (
                          <span>✳</span>
                        )}
                      </div>

                      <h2 className="overview-title">
                        {section.title}
                      </h2>
                    </div>

                    <div className="overview-intro">
                      {formatBlocks(overview.intro)}
                    </div>

                    <div className="overview-sections">
                      <OverviewSection
                        label="GOALS"
                        value={section.goals}
                        icon="◎"
                      />

                      <OverviewSection
                        label="CHALLENGES"
                        value={section.challenges || overview.challenge}
                        icon="⌁"
                      />

                      <OverviewSection
                        label="SOLUTIONS"
                        value={section.solutions || overview.solution}
                        icon="✳"
                      />
                    </div>

                    <div className="overview-bottom">
                      {overview.role.length > 0 && (
                        <div className="overview-role">
                          <h3>MY ROLE</h3>
                          <ul>
                            {overview.role.map((role, index) => (
                              <li key={index}>{role}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {overview.tools.length > 0 && (
                        <div className="overview-tools">
                          <h3>TOOLS</h3>
                          <ToolIcons tools={overview.tools} />
                          <p className="overview-tool-names">
                            {overview.tools.join(" · ")}
                          </p>
                        </div>
                      )}
                    </div>

                    {section.link && (
                      <p className="overview-site-link">
                        <a
                          data-label="clicked project link for CCS"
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
                    ) : hasSingleImage ? (
                      <img
                        src={section.image}
                        alt={section.title}
                      />
                    ) : null}
                  </div>
                </>
              ) : (
                <>
                  {/* ORIGINAL TEXT CONTENT FOR ALL OTHER SLIDES */}
                  <div
                    style={{
                      width: isLogofolio ? "20%" : "20%",
                      minWidth: "180px",
                    }}
                  >
                    <h2 className="portfolio-title">
                      {section.title}
                    </h2>

                    <p className="brief-description">
                      {section.description}
                    </p>

                    {section.link && (
                      <p style={{ marginTop: "0.5rem" }}>
                        <a
                          data-label="clicked project link for CCS"
                          href={section.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: "#e84834",
                            textDecoration: "underline",
                            fontSize: "0.8rem",
                          }}
                        >
                          Visit Site
                        </a>
                      </p>
                    )}
                  </div>

                  {/* ORIGINAL MEDIA CONTENT */}
                  {section.video ? (
                    <div
                      style={{
                        width: "80%",
                        height: "93vh",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <video
                        controls
                        muted
                        loop
                        autoPlay
                        playsInline
                        style={{
                          width: "100%",
                          height: "auto",
                          maxHeight: "100%",
                          borderRadius: "12px",
                          boxShadow: "0 4px 20px rgba(0,0,0,1)",
                          backgroundColor: "#000",
                        }}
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
                      style={{
                        width: "80%",
                        height: "93vh",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <img
                        src={section.image}
                        alt={section.title}
                        style={{
                          width: "100%",
                          height: "auto",
                          maxHeight: "100%",
                          objectFit: "cover",
                          borderRadius: "12px",
                          boxShadow: "0 4px 20px rgba(0,0,0,1)",
                          backgroundColor: "#fff",
                        }}
                      />
                    </div>
                  ) : hasImages ? (
                    <>
                      <div
                        style={{
                          width: "40%",
                          height: "75vh",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <img
                          src={section.images.white}
                          alt={`${section.title} (White)`}
                          style={{
                            width: "100%",
                            height: "auto",
                            maxHeight: "100%",
                            objectFit: "cover",
                            borderRadius: "12px",
                            boxShadow: "0 4px 20px rgba(0,0,0,1)",
                            backgroundColor: "#fff",
                          }}
                        />
                      </div>

                      <div
                        style={{
                          width: "40%",
                          height: "75vh",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <img
                          src={section.images.black}
                          alt={`${section.title} (Black)`}
                          style={{
                            width: "100%",
                            height: "auto",
                            maxHeight: "100%",
                            objectFit: "cover",
                            borderRadius: "12px",
                            boxShadow: "0 4px 20px rgba(0,0,0,1)",
                            backgroundColor: "#000",
                          }}
                        />
                      </div>
                    </>
                  ) : null}
                </>
              )}

              {/* Instruction Overlay */}
              {i === 0 && showInstruction && (
                <div
                  style={{
                    position: "absolute",
                    bottom: "20px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "rgba(0,0,0,0.6)",
                    color: "white",
                    padding: "8px 16px",
                    borderRadius: "20px",
                    fontSize: "14px",
                    animation: "fadeIn 2s ease-in-out",
                  }}
                >
                  Click arrows or scroll horizontally →
                  <style>{`
                    @keyframes fadeIn {
                      0% { opacity: 0; }
                      100% { opacity: 1; }
                    }
                  `}</style>
                </div>
              )}
            </section>
          );
        })}
      </motion.div>

      <style jsx>{`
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

        .overview-project-icon {
          width: 38px;
          height: 38px;
          flex: 0 0 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          border-radius: 8px;
          background: #292824;
          color: #f8f5f2;
          font-size: 1.4rem;
        }

        .overview-project-icon img {
          width: 100%;
          height: 100%;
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

        .overview-tool-names {
          margin: 0.35rem 0 0;
          color: #55544d;
          font-size: 0.62rem;
          line-height: 1.4;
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

        @media (max-width: 800px) {
          .overview-panel {
            padding: 1.2rem;
          }

          .overview-title {
            font-size: 1.2rem;
          }

          .overview-intro,
          .overview-section-copy {
            font-size: 0.68rem;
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
