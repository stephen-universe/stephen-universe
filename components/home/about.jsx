import React, { useRef, useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { useInView } from "react-intersection-observer";
import Link from "next/link";
import Image from "next/image";
import appData from "../../content/data/home.json";
import dynamic from "next/dynamic";

const Clock = dynamic(() => import("../clock"), { ssr: false });

const parallaxImages = [
  { src: "/images/right-door.png", alt: "Right Door", initialX: "-40.5%", initialY: "0%" },
  { src: "/images/left-door.png", alt: "Left Door", initialX: "100%", initialY: "0%" },
];

// Date/Time Helper
function getCurrentDateTime() {
  const now = new Date();
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return {
    dateString: `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`,
    timeString: `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`,
  };
}

/* ------------------------------------------------------------------ */
/* Resume timeline: scroll-linked progress line with filling circles    */
/* ------------------------------------------------------------------ */

const TimelineItem = ({ item, isLast }) => {
  const itemRef = useRef(null);
  const reduceMotion = useReducedMotion();

  // 0 when the item's top reaches 65% of the viewport height,
  // 1 when the item's bottom reaches that same line.
  const { scrollYProgress } = useScroll({
    target: itemRef,
    offset: ["start 0.65", "end 0.65"],
  });

  // The line fills down toward the next circle.
  const lineScale = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.4,
  });

  // The circle fills as soon as the line arrives at it.
  const dotRaw = useTransform(scrollYProgress, [0, 0.03], [0, 1]);
  const dotScale = useSpring(dotRaw, { stiffness: 260, damping: 24 });

  // The text settles from a dimmed state to full strength.
  const contentOpacity = useTransform(scrollYProgress, [0, 0.1], [0.4, 1]);

  return (
    <li ref={itemRef} className="timeline-item">
      <div className="timeline-rail" aria-hidden="true">
        <span className="timeline-dot">
          <motion.span
            className="timeline-dot-fill"
            style={{ scale: reduceMotion ? 1 : dotScale }}
          />
        </span>

        {!isLast && (
          <span className="timeline-line">
            <motion.span
              className="timeline-line-fill"
              style={{ scaleY: reduceMotion ? 1 : lineScale }}
            />
          </span>
        )}
      </div>

      <motion.div
        className="timeline-content"
        style={{ opacity: reduceMotion ? 1 : contentOpacity }}
      >
        {item.period && <p className="timeline-period">{item.period}</p>}
        {item.title && <h3 className="timeline-title">{item.title}</h3>}
        {item.org && <p className="timeline-org">{item.org}</p>}
        {item.description && (
          <p className="timeline-desc">{item.description}</p>
        )}
        {Array.isArray(item.highlights) && item.highlights.length > 0 && (
          <ul className="timeline-highlights">
            {item.highlights.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>
        )}
      </motion.div>
    </li>
  );
};

const ResumeTimeline = ({ items }) => {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <ol className="resume-timeline">
      {items.map((item, index) => (
        <TimelineItem
          key={`${item.title}-${index}`}
          item={item}
          isLast={index === items.length - 1}
        />
      ))}
    </ol>
  );
};

/* ------------------------------------------------------------------ */
/* Resume + LinkedIn links                                              */
/* ------------------------------------------------------------------ */

const DownloadIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3v12" />
    <path d="m7 11 5 5 5-5" />
    <path d="M4 20h16" />
  </svg>
);

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.5H3V9.75Zm6.5 0h3.83v1.57h.06c.53-1 1.84-2.07 3.78-2.07 4.04 0 4.78 2.66 4.78 6.12v5.88h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75v5.29h-4V9.75Z" />
  </svg>
);

const ProfileLinks = ({ links }) => {
  if (!links || (!links.resumeUrl && !links.linkedinUrl)) return null;

  return (
    <div className="profile-links">
      {links.resumeUrl && (
        <a
          className="profile-link"
          href={links.resumeUrl}
          download
          data-label="download resume"
        >
          <DownloadIcon />
          <span>{links.resumeLabel || "Download résumé"}</span>
        </a>
      )}

      {links.linkedinUrl && (
        <a
          className="profile-link"
          href={links.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-label="visit linkedin"
        >
          <LinkedInIcon />
          <span>{links.linkedinLabel || "LinkedIn"}</span>
        </a>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Animated arrow: from the work history down to the resume buttons     */
/* ------------------------------------------------------------------ */

const StoryArrow = ({ text = "Get to know me" }) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="story-arrow"
      aria-hidden="true"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.6 }}
    >
      <motion.span
        className="story-arrow-label"
        variants={{
          hidden: { opacity: 0, y: 8 },
          show: { opacity: 1, y: 0, transition: { delay: 0.15, duration: 0.5 } },
        }}
      >
        {text}
      </motion.span>

      <svg viewBox="0 0 200 72" className="story-arrow-svg" fill="none">
        {/* Line draws itself */}
        <motion.path
          d="M6 8 C 44 4, 86 10, 100 34 S 104 54, 100 62"
          className="story-arrow-line"
          variants={{
            hidden: { pathLength: 0, opacity: 0 },
            show: {
              pathLength: 1,
              opacity: 1,
              transition: { duration: 1.2, ease: "easeInOut", delay: 0.35 },
            },
          }}
        />

        {/* Dashes keep flowing toward the buttons once it has drawn */}
        <motion.path
          d="M6 8 C 44 4, 86 10, 100 34 S 104 54, 100 62"
          className="story-arrow-flow"
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { delay: 1.6, duration: 0.4 } },
          }}
        />

        {/* Arrowhead bobs gently */}
        <motion.g
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { delay: 1.4, duration: 0.3 } },
          }}
        >
          <motion.path
            d="M92 54 L100 64 L108 54"
            className="story-arrow-head"
            animate={reduceMotion ? undefined : { y: [0, 5, 0] }}
            transition={{
              repeat: Infinity,
              duration: 1.4,
              ease: "easeInOut",
              delay: 1.8,
            }}
          />
        </motion.g>
      </svg>
    </motion.div>
  );
};

const MaskText = ({ dateString }) => {
  const [scrollDirection, setScrollDirection] = useState("down");

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const updateDirection = () => {
      const currentY = window.scrollY;
      if (currentY > lastScrollY) {
        setScrollDirection("down");
      } else if (currentY < lastScrollY) {
        setScrollDirection("up");
      }
      lastScrollY = currentY;
    };

    window.addEventListener("scroll", updateDirection);
    return () => window.removeEventListener("scroll", updateDirection);
  }, []);

  const { ref, inView } = useInView({ threshold: 0.1 });

  const animationVariants = {
    initial: {
      y: scrollDirection === "down" ? "-100%" : "100%",
      opacity: 0,
    },
    animate: (i) => ({
      y: "0%",
      opacity: 1,
      transition: {
        duration: 0.75,
        ease: [0.33, 1, 0.68, 1],
        delay: 0.1 * i,
      },
    }),
    exit: {
      y: scrollDirection === "down" ? "100%" : "-100%",
      opacity: 0,
      transition: {
        duration: 0.5,
        ease: "easeInOut",
      },
    },
  };

  return (
    <div ref={ref} className="text-animation-body">
      <div className="vertical-text-container">
        <p className="vertical-text">{dateString}</p>
      </div>

      <div className="lineMask" style={{ overflow: "hidden" }}>
        <div className="columns is-multiline is-12 is-desktop is-mobile">
          <div className="column is-6-desktop is-12-mobile is-6-tablet">
            <motion.p
              custom={0}
              initial="initial"
              animate={inView ? "animate" : ""}
              variants={animationVariants}
            >
              <span className="about-title">{appData.introLines.line1}</span> <br />
              <span className="about-subtitle">{appData.introLines.line2}</span>
              <br />
              <span className="about-title">{appData.introLines.line3}</span>
              <br />
              <span className="about-subtitle is-italic">
                {appData.introLines.line4}
              </span>
            </motion.p>

            {/* Resume timeline stays inside this column, under the intro */}
            <ResumeTimeline items={appData.experience} />
          </div>

          <div className="rotating-text has-text-centered column is-5-desktop is-5-tablet is-10-mobile">
            <motion.p
              custom={1}
              initial="initial"
              animate={inView ? "animate" : ""}
              variants={animationVariants}
            >
              {appData.combinedStatement.statement1} <RotatingWord inView={inView} />{" "}
              <span className="rotating-centered-text">
                {appData.combinedStatement.statement2}
              </span>
            </motion.p>
          </div>

          {/* Row of two equal halves: blue orb | resume + LinkedIn links */}
          <div className="column is-12">
            <div className="orb-links-row">
              <div className="orb-cell">
                <motion.div
                  className="orb"
                  role="presentation"
                  aria-hidden="true"
                  animate={{
                    boxShadow: [
                      "0 0 25px rgba(0, 174, 255, 0.2)",
                      "0 0 35px rgba(0, 174, 255, 0.2)",
                      "0 0 25px rgba(0, 174, 255, 0.2)",
                    ],
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </div>

              <div className="links-cell">
                <StoryArrow text="Get to know me" />
                <ProfileLinks links={appData.profileLinks} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .resume-timeline,
        .profile-links {
          --accent: #e84834;
          --dot: 14px;
          --dot-offset: 0.3rem;
          --track: rgba(128, 128, 128, 0.3);
          --outline: rgba(128, 128, 128, 0.55);
        }

        /* ---------- Timeline ---------- */
        .resume-timeline {
          list-style: none;
          margin: 2.25rem 0 0;
          padding: 0;
          text-align: left;
        }

        .timeline-item {
          position: relative;
          display: grid;
          grid-template-columns: var(--dot) 1fr;
          column-gap: 1.1rem;
          margin: 0;
          padding: 0 0 2.4rem;
        }

        .timeline-item:last-child {
          padding-bottom: 0;
        }

        .timeline-rail {
          position: relative;
        }

        .timeline-dot {
          position: relative;
          z-index: 1;
          display: block;
          width: var(--dot);
          height: var(--dot);
          margin-top: var(--dot-offset);
          box-sizing: border-box;
          border: 2px solid var(--outline);
          border-radius: 50%;
          overflow: hidden;
        }

        .timeline-dot-fill {
          position: absolute;
          inset: 0;
          display: block;
          border-radius: 50%;
          background: var(--accent);
          transform-origin: center;
        }

        /* Runs from this circle's center to the next circle's center */
        .timeline-line {
          position: absolute;
          left: calc(var(--dot) / 2 - 1px);
          top: calc(var(--dot-offset) + var(--dot) / 2);
          bottom: calc((var(--dot-offset) + var(--dot) / 2) * -1);
          width: 2px;
          background: var(--track);
          overflow: hidden;
        }

        .timeline-line-fill {
          display: block;
          width: 100%;
          height: 100%;
          background: var(--accent);
          transform-origin: top;
        }

        .timeline-content {
          min-width: 0;
        }

        .timeline-period {
          margin: 0 0 0.25rem;
          font-size: 0.72rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          opacity: 0.65;
        }

        .timeline-title {
          margin: 0;
          font-size: 1.15rem;
          font-weight: 700;
          line-height: 1.25;
        }

        .timeline-org {
          margin: 0.15rem 0 0;
          font-size: 0.95rem;
          color: var(--accent);
        }

        .timeline-desc {
          margin: 0.6rem 0 0;
          font-size: 0.9rem;
          line-height: 1.55;
          opacity: 0.85;
        }

        .timeline-highlights {
          margin: 0.5rem 0 0;
          padding-left: 1.1rem;
          font-size: 0.88rem;
          line-height: 1.5;
          opacity: 0.85;
        }

        .timeline-highlights li {
          margin: 0 0 0.25rem;
        }

        .timeline-highlights li::marker {
          color: var(--accent);
        }

        /* ---------- Orb | links: two equal halves ---------- */
        .orb-links-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          align-items: center;
          column-gap: clamp(0.75rem, 3vw, 2.5rem);
          width: 100%;
          margin-top: clamp(1.5rem, 4vw, 3rem);
        }

        .orb-cell,
        .links-cell {
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 0;
        }

        .links-cell {
          flex-direction: column;
          gap: 0.35rem;
        }

        /* ---------- "Get to know me" arrow ---------- */
        .story-arrow {
          --accent: #e84834;
          align-self: stretch;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.2rem;
        }

        .story-arrow-label {
          font-family: monospace;
          font-size: clamp(0.62rem, 0.9vw, 0.85rem);
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--accent);
          white-space: nowrap;
        }

        .story-arrow-svg {
          width: 100%;
          max-width: 15rem;
          height: auto;
          overflow: visible;
        }

        .story-arrow-line,
        .story-arrow-head,
        .story-arrow-flow {
          stroke: var(--accent);
          stroke-width: 2;
          stroke-linecap: round;
          stroke-linejoin: round;
          fill: none;
        }

        .story-arrow-line {
          opacity: 0.45;
        }

        .story-arrow-flow {
          stroke-dasharray: 5 11;
          animation: story-arrow-flow 1.1s linear infinite;
          filter: drop-shadow(0 0 4px rgba(232, 72, 52, 0.7));
        }

        @keyframes story-arrow-flow {
          to {
            stroke-dashoffset: -32;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .story-arrow-flow {
            animation: none;
          }
        }

        .orb-links-row .orb {
          flex: 0 0 auto;
          width: min(100%, clamp(4.5rem, 20vw, 11rem));
          height: auto;
          aspect-ratio: 1 / 1;
          padding: 0 !important;
          margin: 0 !important;
          border-radius: 50%;
          transform: none;
        }

        .orb-links-row .profile-links {
          align-items: center;
          max-width: 100%;
          padding: 0;
        }

        /* ---------- Resume + LinkedIn links ---------- */
        .profile-links {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 0.75rem;
        }

        .profile-link {
          max-width: 100%;
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.6rem 1.15rem;
          border: 1px solid currentColor;
          border-radius: 999px;
          color: inherit;
          font-size: 0.9rem;
          line-height: 1;
          text-decoration: none;
          transition: background-color 0.2s ease, border-color 0.2s ease,
            color 0.2s ease, transform 0.2s ease;
        }

        .profile-link:hover,
        .profile-link:focus-visible {
          background: var(--accent);
          border-color: var(--accent);
          color: #fff;
          transform: translateY(-2px);
        }

        .profile-link svg {
          width: 1rem;
          height: 1rem;
          flex: 0 0 auto;
        }

        @media (min-width: 1100px) {
          .profile-link {
            font-size: 1rem;
            padding: 0.7rem 1.35rem;
          }
        }

        @media (max-width: 480px) {
          .profile-link {
            font-size: 0.75rem;
            padding: 0.5rem 0.8rem;
            gap: 0.4rem;
          }
        }

        /* ---------- Core / Field systems ---------- */
        /* Two columns share the same rows (subgrid), so the skill tiles
           start on the same line no matter how long each paragraph is. */
        .systems-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
          grid-template-rows: auto auto auto auto;
          column-gap: clamp(1rem, 3vw, 3rem);
          justify-content: center;
          padding-left: 0.75rem;
          padding-right: 0.75rem;
        }

        .systems-col {
          display: grid;
          grid-template-rows: subgrid;
          grid-row: 1 / span 4;
          row-gap: 0;
          min-width: 0;
        }

        .systems-grid > .text-animation-border-right {
          grid-row: 1 / span 4;
          align-self: stretch;
        }

        .systems-col .my-process-p {
          align-self: start;
        }

        /* ---------- Skill tiles: padded, all the same size ---------- */
        .skills-list {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.8rem;
          align-self: start;
        }

        /* Every tile is at least two lines tall, so a one-line skill is
           the same size as one that wraps. */
        .skills-list .my-process-text {
          display: flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          width: min(100%, 24rem);
          min-height: calc(2.7em + 1.8rem);
          padding: 0.9rem 1.4rem;
          text-align: center;
          font-size: clamp(0.7rem, 1.05vw, 0.95rem);
          line-height: 1.35;
          white-space: normal;
          overflow-wrap: anywhere;
        }

        @media (max-width: 768px) {
          .systems-grid {
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: none;
          }

          .systems-col {
            display: block;
            grid-row: auto;
            margin-bottom: 2rem;
          }

          .systems-grid > .text-animation-border-right {
            grid-row: auto;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .profile-link {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
};

const RotatingWord = ({ inView }) => {
  const wordVariants = {
    enter: {
      y: 20,
      opacity: 0,
      transition: { duration: 0.3 },
    },
    center: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.3 },
    },
    exit: {
      y: -20,
      opacity: 0,
      transition: { duration: 0.3 },
    },
  };

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % appData.rotatingWords.length);
    }, 1000);
    return () => clearInterval(interval);
  }, [inView]);

  return (
    <span className="rotating-word">
      <AnimatePresence mode="wait">
        {inView && (
          <motion.span
            key={appData.rotatingWords[currentIndex]}
            initial="enter"
            animate="center"
            exit="exit"
            variants={wordVariants}
            style={{
              position: "absolute",
              left: 0,
              whiteSpace: "nowrap",
            }}
          >
            {appData.rotatingWords[currentIndex]}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};

const ParallaxImage = ({ src, alt, initialX, initialY, index, containerRef }) => {
  const [ref, inView] = useInView({ threshold: 0.0, triggerOnce: false });
  const imageRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current || !imageRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const start = viewportHeight;
      const end = -containerRect.height;

      const progress = Math.min(
        Math.max((start - containerRect.top) / (start - end), 0),
        1
      );
      const maxMove = 200;
      const moveAmount = maxMove * progress;

      const moveX =
        index === 0
          ? `calc(${initialX} + ${moveAmount}%)`
          : `calc(${initialX} - ${moveAmount}%)`;

      imageRef.current.style.transform = `translateX(${moveX}) translateY(${initialY})`;
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [initialX, initialY, containerRef, index]);

  return (
    <div
      ref={(el) => {
        ref(el);
        imageRef.current = el;
      }}
      className="parallax-door-container"
    >
      <Image
        src={src}
        alt={alt}
        width={500}
        height={800}
        className="parallax-door"
        style={{
          position: "absolute",
          willChange: "transform",
        }}
      />
    </div>
  );
};

const Starfield = () => {
  const starCount = 20;
  const stars = Array.from({ length: starCount }).map((_, i) => {
    const style = {
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 2}s`,
      animationDuration: `${1 + Math.random() * 2}s`,
    };
    return <span key={i} className="star" style={style} />;
  });
  return <div className="starfield">{stars}</div>;
};

const StarCode = ({ children }) => (
  <code className="my-process-text">
    {children}
    <Starfield />
  </code>
);

export default function About() {
  const containerRef = useRef(null);
  const [dateTime, setDateTime] = useState(getCurrentDateTime());
  const wrapperRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const start = viewportHeight;
      const end = -containerRect.height;

      const progress = Math.min(
        Math.max((start - containerRect.top) / (start - end), 0),
        1
      );

      const zoomOutStart = 0.05;

      if (progress < zoomOutStart) {
        setScale(0.6);
      } else {
        const adjustedProgress = (progress - zoomOutStart) / (0.6 - zoomOutStart);
        const minScale = 0.4;
        setScale(1 - adjustedProgress * (0.6 - minScale));
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setDateTime(getCurrentDateTime());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <div
        className="text-animation-container"
        ref={containerRef}
        style={{ position: "relative" }}
      >
        <div className="text-animation-border-top"></div>
        <div className="text-animation-text">
          <p>// About</p>
        </div>
        <Clock />

        <MaskText dateString={dateTime.dateString} />

        <div
          className="door-wrapper"
          ref={wrapperRef}
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "center center",
            position: "relative",
          }}
        >
          <div className="door-background" style={{ zIndex: 0 }} />

          <div className="door-text">
            <p>{appData.doorMessages.message1}</p>
            <p>{appData.doorMessages.message2}</p>
            <Link href={appData.contact.link}>
              <button
                data-label="CTA start mission"
                className="mission-start is-primary is-rounded"
              >
                {appData.doorMessages.message3}
              </button>
            </Link>
          </div>

          {parallaxImages.map((img, index) => (
            <ParallaxImage
              key={index}
              src={img.src}
              alt={img.alt}
              initialX={img.initialX}
              initialY={img.initialY}
              index={index}
              containerRef={containerRef}
            />
          ))}
        </div>

        <div
          className="systems-grid has-text-centered"
          style={{
            paddingTop: "10vw",
            position: "relative",
            zIndex: 1,
          }}
        >
          <div className="systems-col">
            <h2 className="emoji" style={{ textShadow: "none" }}>🚀</h2>
            <h2 className="title">{appData.coreSystems.title}</h2>
            <p className="my-process-p">{appData.coreSystems.desc}</p>
            <div className="skills-list">
              {Object.values(appData.coreSystems.skills).map((skill, index) => (
                <StarCode key={index}>{skill}</StarCode>
              ))}
            </div>
          </div>

          <div className="text-animation-border-right"></div>

          <div className="systems-col">
            <h2 className="emoji" style={{ textShadow: "none" }}>👨🏾‍🚀</h2>
            <h2 className="title">{appData.fieldSystems.title}</h2>
            <p className="my-process-p">{appData.fieldSystems.desc}</p>
            <div className="skills-list">
              {Object.values(appData.fieldSystems.skills).map((skill, index) => (
                <StarCode key={index}>{skill}</StarCode>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
