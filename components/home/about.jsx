import React, { useRef, useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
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
/* Spaceship flight: rides the timeline rail, then sweeps down and      */
/* lands above the resume buttons. Driven by scroll, so it reverses     */
/* when you scroll back up.                                             */
/* ------------------------------------------------------------------ */

const clamp01 = (n) => Math.min(1, Math.max(0, n));

const FlightPath = ({ containerRef }) => {
  const reduceMotion = useReducedMotion();
  const [geo, setGeo] = useState(null); // { w, h, d }
  const geoRef = useRef(null); // { y0, yL } for the progress maths
  const pathRef = useRef(null);
  const trailRef = useRef(null);
  const shipRef = useRef(null);
  const labelRef = useRef(null);

  const target = useMotionValue(0);
  const progress = useSpring(target, { stiffness: 120, damping: 26, mass: 0.5 });

  // 1) Measure the real positions: first dot, last dot, and the label
  //    above the buttons. Re-measured whenever the layout changes.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const measure = () => {
      const c = container.getBoundingClientRect();
      const dots = container.querySelectorAll(".timeline-dot");
      const label = container.querySelector(".story-label");
      labelRef.current = label;

      if (!dots.length || !label) {
        geoRef.current = null;
        setGeo(null);
        if (label) label.style.opacity = "1";
        return;
      }

      const first = dots[0].getBoundingClientRect();
      const last = dots[dots.length - 1].getBoundingClientRect();
      const lb = label.getBoundingClientRect();

      const x0 = first.left - c.left + first.width / 2;
      const y0 = first.top - c.top + first.height / 2;
      const y1 = last.top - c.top + last.height / 2;
      const xL = lb.left - c.left + lb.width / 2;
      // Dock well above the label: the ship's nose points straight down on
      // arrival, so this keeps it clear of the text in portrait and landscape.
      const yL = Math.max(lb.top - c.top - 34, y1 + 60);

      const h = Math.max(yL - y1, 60) * 0.5;
      const d = `M ${x0} ${y0} V ${y1} C ${x0} ${y1 + h}, ${xL} ${yL - h}, ${xL} ${yL}`;

      geoRef.current = { y0, yL };
      setGeo({ w: c.width, h: c.height, d });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
    };
  }, [containerRef]);

  // 2) Scroll position -> 0..1 progress along the route.
  useEffect(() => {
    if (reduceMotion) {
      target.set(1);
      return undefined;
    }
    const container = containerRef.current;
    if (!container) return undefined;

    const update = () => {
      const g = geoRef.current;
      if (!g) return;
      const top = container.getBoundingClientRect().top;
      const line = window.innerHeight * 0.62;
      const startAbs = top + g.y0;
      const endAbs = top + g.yL;
      target.set(clamp01((line - startAbs) / Math.max(endAbs - startAbs, 1)));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [containerRef, geo, reduceMotion, target]);

  // 3) Place the ship + trail for a given progress value.
  useEffect(() => {
    const render = (v) => {
      const path = pathRef.current;
      const ship = shipRef.current;
      const trail = trailRef.current;
      if (!path || !ship || !trail) return;

      const L = path.getTotalLength();
      const at = L * v;
      const pt = path.getPointAtLength(at);
      const a = path.getPointAtLength(Math.max(0, at - 3));
      const b = path.getPointAtLength(Math.min(L, at + 3));
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;

      ship.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${angle})`);
      trail.style.strokeDasharray = `${L}`;
      trail.style.strokeDashoffset = `${L - at}`;

      if (labelRef.current) {
        labelRef.current.style.opacity = String(clamp01((v - 0.8) / 0.2));
      }
    };

    render(progress.get());
    return progress.on("change", render);
  }, [geo, progress]);

  if (!geo) return null;

  return (
    <svg
      className="flight-svg"
      width={geo.w}
      height={geo.h}
      viewBox={`0 0 ${geo.w} ${geo.h}`}
      aria-hidden="true"
    >
      {/* Faint planned route */}
      <path ref={pathRef} d={geo.d} className="flight-route" />
      {/* Bright trail, drawn up to the ship */}
      <path ref={trailRef} d={geo.d} className="flight-trail" />

      <g ref={shipRef}>
        <path className="ship-flame" d="M-9 -3.2 L-23 0 L-9 3.2 Z" />
        <path className="ship-body" d="M14 0 L-9 -8 L-4.5 0 L-9 8 Z" />
        <circle className="ship-core" cx="1" cy="0" r="2" />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Floating astronaut head: tilted, bobbing up and down. The bob is a   */
/* mirror loop, so it travels up and then retraces the exact path down. */
/* ------------------------------------------------------------------ */

const HEAD_TILT = 12; // degrees. The image file itself already faces left, so this tilts to match.
const HEAD_FLOAT = 5; // % of the head's own height, so the bob scales with the screen

const FloatingHead = ({ src = "/images/astronaut-head.png" }) => {
  const reduceMotion = useReducedMotion();
  // Reduced-motion visitors still get a float, just a gentler and slower one.
  const amp = reduceMotion ? HEAD_FLOAT / 2 : HEAD_FLOAT;

  return (
    <div className="story-head" aria-hidden="true">
      <motion.div
        className="story-head-bob"
        // Note: no `initial={false}` here. With a keyframe array that makes
        // Framer treat the last keyframe as already reached, so nothing moves.
        initial={{ y: `-${amp}%` }}
        animate={{ y: [`-${amp}%`, `${amp}%`] }}
        transition={{
          duration: reduceMotion ? 5 : 3.4,
          ease: "easeInOut",
          repeat: Infinity,
          repeatType: "mirror",
        }}
        style={{ rotate: HEAD_TILT }}
      >
        <Image
          src={src}
          alt=""
          width={1024}
          height={1024}
          sizes="(min-width: 1100px) 30vw, 46vw"
        />
      </motion.div>
    </div>
  );
};

const MaskText = ({ dateString }) => {
  const [scrollDirection, setScrollDirection] = useState("down");
  const columnsRef = useRef(null);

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
        <div ref={columnsRef} className="columns is-multiline is-12 is-desktop is-mobile">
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

          {/* One 12-column row at every screen size and orientation:
              1 empty | 3 blue orb (cols 2-4) | 2 empty | 6 head + resume links (cols 7-12) */}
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
                <span className="story-label">
                  {(appData.profileLinks && appData.profileLinks.heading) || "Get to know more"}
                </span>
                <FloatingHead />
                <ProfileLinks links={appData.profileLinks} />
              </div>
            </div>
          </div>
          <FlightPath containerRef={columnsRef} />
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

        /* ---------- Orb | head: always ONE row ----------
           A 12-column grid at every screen size and orientation:
             column 1      empty
             columns 2-4   blue orb   (3 columns, centered, bigger in landscape)
             columns 5-6   empty breathing room
             columns 7-12  head + label + resume links (6 columns)
           There is no stacking breakpoint, so portrait never drops the
           orb above or below the head. */
        .orb-links-row {
          display: grid;
          grid-template-columns: repeat(12, minmax(0, 1fr));
          align-items: center;
          column-gap: 0;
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

        .orb-cell {
          grid-column: 2 / span 3;
        }

        .links-cell {
          grid-column: 7 / span 6;
          flex-direction: column;
          gap: 0.35rem;
          container-type: inline-size;
        }

        /* ---------- Floating astronaut head ---------- */
        /* The head is sized from the width of its own 6-column cell, and
           capped by screen height, so it can never outgrow its column in
           portrait or landscape, on a phone or a 4K display. */
        .story-head {
          /* fallback for browsers without container units */
          --head: clamp(5rem, 24vw, 32rem);
          position: relative;
          z-index: 1;
          width: var(--head);
          aspect-ratio: 1 / 1;
          /* clearance for the bob and the 12 degree tilt, proportional to
             the head's own size, so it never reaches the label */
          margin: calc(var(--head) * 0.1) 0 calc(var(--head) * 0.1);
        }

        @supports (width: 1cqw) {
          .story-head {
            --head: clamp(5rem, min(84cqw, 52vh), 70rem);
          }
        }

        .story-head-bob {
          width: 100%;
          height: 100%;
          will-change: transform;
        }

        .story-head-bob img {
          display: block;
          width: 100%;
          height: auto;
        }

        /* The label sits above the head, always paints over it, and has
           its own breathing room so the ship never lands on the text */
        .links-cell .story-label {
          position: relative;
          z-index: 2;
          margin-top: 1.6rem;
          white-space: normal;
          text-align: center;
        }

        /* ---------- Spaceship flight ---------- */
        .text-animation-body .lineMask .columns {
          position: relative;
        }

        .flight-svg {
          position: absolute;
          left: 0;
          top: 0;
          z-index: 2;
          overflow: visible;
          pointer-events: none;
        }

        .flight-route {
          fill: none;
          stroke: rgba(232, 72, 52, 0.28);
          stroke-width: 1.5;
          stroke-dasharray: 2 9;
          stroke-linecap: round;
        }

        .flight-trail {
          fill: none;
          stroke: #e84834;
          stroke-width: 2.5;
          stroke-linecap: round;
          filter: drop-shadow(0 0 5px rgba(232, 72, 52, 0.85));
        }

        .ship-body {
          fill: #ffffff;
          stroke: #e84834;
          stroke-width: 1.5;
          stroke-linejoin: round;
          filter: drop-shadow(0 0 6px rgba(232, 72, 52, 0.9));
        }

        .ship-core {
          fill: #e84834;
        }

        .ship-flame {
          fill: #ff9a3c;
          transform-box: fill-box;
          transform-origin: 100% 50%;
          animation: ship-flame 0.14s ease-in-out infinite alternate;
        }

        @keyframes ship-flame {
          from {
            transform: scaleX(0.6);
            opacity: 0.7;
          }
          to {
            transform: scaleX(1.15);
            opacity: 1;
          }
        }

        .story-label {
          font-family: monospace;
          font-size: clamp(0.62rem, 0.9vw, 0.85rem);
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #e84834;
          white-space: nowrap;
          opacity: 0;
        }

        @media (prefers-reduced-motion: reduce) {
          .ship-flame {
            animation: none;
          }
        }

        .orb-links-row .orb {
          flex: 0 0 auto;
          width: min(88%, clamp(3rem, 20vw, 11rem));
          height: auto;
          aspect-ratio: 1 / 1;
          padding: 0 !important;
          margin: 0 !important;
          border-radius: 50%;
          transform: none;
        }

        /* Landscape has more room, so the orb grows */
        @media (orientation: landscape) {
          .orb-links-row .orb {
            width: min(88%, clamp(4rem, 24vw, 15rem));
          }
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
          justify-content: center;
          gap: 0.55rem;
          padding: 0.6rem 1.15rem;
          border: 1px solid currentColor;
          border-radius: 999px;
          color: inherit;
          font-size: 0.9rem;
          line-height: 1.15;
          text-align: center;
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

        /* ---------- "Take a step into my world" door text ----------
           Centered explicitly, with the same rules in portrait and
           landscape, so a stray offset or transform from another
           stylesheet cannot push it sideways. */
        .door-wrapper .door-text {
          position: absolute !important;
          top: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          left: 0 !important;
          width: 100% !important;
          max-width: none !important;
          margin: 0 !important;
          padding: 0 clamp(1rem, 6vw, 4rem) !important;
          box-sizing: border-box !important;
          transform: none !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
          text-align: center !important;
        }

        .door-wrapper .door-text p {
          width: 100%;
          margin-left: auto !important;
          margin-right: auto !important;
          text-align: center !important;
        }

        .door-wrapper .door-text a,
        .door-wrapper .door-text button {
          align-self: center;
          margin-left: auto !important;
          margin-right: auto !important;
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
            <Link href={appData.doorMessages.link}>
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
