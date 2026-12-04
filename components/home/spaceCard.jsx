// components/<wherever your tiltCards.jsx lives>/spaceCard.jsx
import { useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
} from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/router";

const SPRING = { stiffness: 140, damping: 18, mass: 0.6 };

export default function SpaceCard({ image, link, title, index = 0 }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const cardRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [launching, setLaunching] = useState(false);

  // Pointer position inside the card, 0..1 (0.5 = centered)
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, SPRING);
  const sy = useSpring(py, SPRING);

  const tilt = reduce ? 0 : 1;
  const rotateX = useTransform(sy, [0, 1], [9 * tilt, -9 * tilt]);
  const rotateY = useTransform(sx, [0, 1], [-11 * tilt, 11 * tilt]);

  // The image drifts the opposite way, which reads as depth
  const imgX = useTransform(sx, [0, 1], [-16 * tilt, 16 * tilt]);
  const imgY = useTransform(sy, [0, 1], [-16 * tilt, 16 * tilt]);

  // Light that follows the cursor
  const gx = useTransform(sx, [0, 1], [0, 100]);
  const gy = useTransform(sy, [0, 1], [0, 100]);
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgba(232, 72, 52, 0.34), transparent 62%)`;

  const stars = useMemo(
    () =>
      Array.from({ length: 16 }).map(() => ({
        top: Math.random() * 100,
        left: Math.random() * 100,
        duration: 1.5 + Math.random() * 2.5,
        delay: Math.random() * 2.5,
      })),
    []
  );

  const handleMove = (e) => {
    if (!cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };

  const handleLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  // "Launch": the card flies toward you, then the page changes
  const handleLaunch = (e) => {
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    setLaunching(true);
    setTimeout(() => router.push(link), reduce ? 0 : 380);
  };

  const number = String(index + 1).padStart(2, "0");
  const label = title || "Explore case study";

  return (
    <>
      <motion.div
        className="mission-enter"
        initial={{ opacity: 0, y: 90, scale: 0.88, filter: "blur(14px)" }}
        whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ type: "spring", stiffness: 90, damping: 18, delay: index * 0.14 }}
      >
        {/* Idle float, each card on its own rhythm */}
        <motion.div
          className="mission-float"
          animate={reduce ? undefined : { y: [0, -12, 0] }}
          transition={{
            duration: 6 + index * 0.8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: index * 0.6,
          }}
        >
          <motion.article
            ref={cardRef}
            className="mission-card"
            style={{ rotateX, rotateY, transformPerspective: 900 }}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            animate={{
              scale: launching ? 1.14 : 1,
              opacity: launching ? 0 : 1,
            }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
          >
            {/* Image with parallax drift */}
            <div className="mission-media">
              {!loaded && <div className="mission-skeleton" />}
              <motion.img
                src={image}
                alt={label}
                onLoad={() => setLoaded(true)}
                style={{ x: imgX, y: imgY, scale: 1.14 }}
              />
            </div>

            <div className="mission-vignette" />
            <motion.div className="mission-spotlight" style={{ background: spotlight }} />

            {/* Twinkling stars */}
            <div className="mission-stars" aria-hidden="true">
              {stars.map((star, i) => (
                <span
                  key={i}
                  className="mission-star"
                  style={{
                    top: `${star.top}%`,
                    left: `${star.left}%`,
                    animationDuration: `${star.duration}s`,
                    animationDelay: `${star.delay}s`,
                  }}
                />
              ))}
            </div>

            <div className="mission-scan" aria-hidden="true" />

            {/* HUD */}
            <span className="mission-corner tl" aria-hidden="true" />
            <span className="mission-corner tr" aria-hidden="true" />
            <span className="mission-corner bl" aria-hidden="true" />
            <span className="mission-corner br" aria-hidden="true" />

            <div className="mission-hud mission-hud-top">
              <span>Mission {number}</span>
              <span className="mission-live">
                <i /> Online
              </span>
            </div>

            <div className="mission-hud mission-hud-bottom">
              <span className="mission-title">{label}</span>
              <span className="mission-go" aria-hidden="true">
                →
              </span>
            </div>

            {link && (
              <Link
                href={link}
                className="mission-hit"
                aria-label={`Open case study: ${label}`}
                data-label="space card link"
                onClick={handleLaunch}
              />
            )}
          </motion.article>
        </motion.div>
      </motion.div>

      <style jsx global>{`
        .mission-enter {
          perspective: 1200px;
        }

        .mission-card {
          position: relative;
          display: block;
          aspect-ratio: 1 / 1.05;
          overflow: hidden;
          isolation: isolate;
          border-radius: 1.25rem;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: #07070d;
          box-shadow: 0 30px 60px -22px rgba(0, 0, 0, 0.75),
            0 0 44px -12px rgba(232, 72, 52, 0.28);
          cursor: pointer;
          text-align: left;
        }

        /* Light that sweeps around the border on hover */
        @property --mission-angle {
          syntax: "<angle>";
          inherits: false;
          initial-value: 0deg;
        }

        .mission-card::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 4;
          border-radius: inherit;
          padding: 1.5px;
          background: conic-gradient(
            from var(--mission-angle),
            transparent 0 68%,
            #e84834 84%,
            #ffffff 92%,
            transparent 100%
          );
          -webkit-mask: linear-gradient(#000 0 0) content-box,
            linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
          mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.35s ease;
          animation: mission-spin 3.2s linear infinite;
          pointer-events: none;
        }

        .mission-card:hover::before {
          opacity: 1;
        }

        @keyframes mission-spin {
          to {
            --mission-angle: 360deg;
          }
        }

        .mission-media {
          position: absolute;
          inset: 0;
          z-index: 0;
        }

        .mission-media img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: saturate(0.9) brightness(0.8);
          transition: filter 0.5s ease;
        }

        .mission-card:hover .mission-media img {
          filter: saturate(1.12) brightness(1);
        }

        .mission-skeleton {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            110deg,
            #0a0a12 30%,
            #17171f 50%,
            #0a0a12 70%
          );
          background-size: 200% 100%;
          animation: mission-shimmer 1.4s linear infinite;
        }

        @keyframes mission-shimmer {
          to {
            background-position: -200% 0;
          }
        }

        .mission-vignette {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          background: linear-gradient(
            180deg,
            rgba(5, 5, 12, 0.6) 0%,
            transparent 28%,
            transparent 52%,
            rgba(5, 5, 12, 0.88) 100%
          );
        }

        .mission-spotlight {
          position: absolute;
          inset: 0;
          z-index: 2;
          mix-blend-mode: screen;
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }

        .mission-card:hover .mission-spotlight {
          opacity: 1;
        }

        .mission-stars {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
        }

        .mission-star {
          position: absolute;
          width: 2px;
          height: 2px;
          border-radius: 50%;
          background: #fff;
          box-shadow: 0 0 5px 1px rgba(255, 255, 255, 0.8);
          opacity: 0;
          animation: mission-twinkle ease-in-out infinite;
        }

        @keyframes mission-twinkle {
          0%,
          100% {
            opacity: 0;
            transform: scale(0.8);
          }
          50% {
            opacity: 1;
            transform: scale(1.5);
          }
        }

        /* Scan line on hover */
        .mission-scan {
          position: absolute;
          left: 0;
          right: 0;
          top: -30%;
          height: 24%;
          z-index: 3;
          pointer-events: none;
          opacity: 0;
          background: linear-gradient(
            180deg,
            transparent,
            rgba(232, 72, 52, 0.24),
            transparent
          );
        }

        .mission-card:hover .mission-scan {
          opacity: 1;
          animation: mission-scan 1.8s linear infinite;
        }

        @keyframes mission-scan {
          to {
            top: 110%;
          }
        }

        /* Corner brackets */
        .mission-corner {
          position: absolute;
          z-index: 5;
          width: 14px;
          height: 14px;
          pointer-events: none;
          border: 0 solid rgba(255, 255, 255, 0.55);
          transition: width 0.3s ease, height 0.3s ease, border-color 0.3s ease;
        }

        .mission-corner.tl { top: 10px; left: 10px; border-top-width: 1.5px; border-left-width: 1.5px; }
        .mission-corner.tr { top: 10px; right: 10px; border-top-width: 1.5px; border-right-width: 1.5px; }
        .mission-corner.bl { bottom: 10px; left: 10px; border-bottom-width: 1.5px; border-left-width: 1.5px; }
        .mission-corner.br { bottom: 10px; right: 10px; border-bottom-width: 1.5px; border-right-width: 1.5px; }

        .mission-card:hover .mission-corner {
          width: 22px;
          height: 22px;
          border-color: #e84834;
        }

        /* HUD text */
        .mission-hud {
          position: absolute;
          left: 0;
          right: 0;
          z-index: 5;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 1.6rem 1.7rem;
          color: rgba(255, 255, 255, 0.88);
          pointer-events: none;
        }

        .mission-hud-top {
          top: 0;
          font-family: monospace;
          font-size: 0.62rem;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .mission-hud-bottom {
          bottom: 0;
        }

        .mission-live {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
        }

        .mission-live i {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #e84834;
          box-shadow: 0 0 8px 2px rgba(232, 72, 52, 0.85);
          animation: mission-pulse 1.6s ease-in-out infinite;
        }

        @keyframes mission-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.7); }
        }

        .mission-title {
          font-size: clamp(0.95rem, 1.4vw, 1.25rem);
          font-weight: 700;
          line-height: 1.2;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.6);
        }

        .mission-go {
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 2.1rem;
          height: 2.1rem;
          border: 1px solid rgba(255, 255, 255, 0.4);
          border-radius: 50%;
          transition: transform 0.3s ease, background 0.3s ease,
            border-color 0.3s ease;
        }

        .mission-card:hover .mission-go {
          transform: translateX(4px);
          background: #e84834;
          border-color: #e84834;
        }

        .mission-hit {
          position: absolute;
          inset: 0;
          z-index: 6;
        }

        .mission-hit:focus-visible {
          outline: 2px solid #e84834;
          outline-offset: -4px;
          border-radius: inherit;
        }

        @media (prefers-reduced-motion: reduce) {
          .mission-card::before,
          .mission-star,
          .mission-live i,
          .mission-skeleton {
            animation: none;
          }
          .mission-card:hover .mission-scan {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}
