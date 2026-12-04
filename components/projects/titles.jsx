// components/projects/titles.jsx
import { forwardRef, useCallback, useRef } from "react";
import {
  AnimatePresence,
  useScroll,
  motion,
  useTransform,
  useMotionTemplate,
} from "framer-motion";
import Link from "next/link";
import { spaceItemMotion } from "./ProjectFilters";

export default function Titles({ data, setSelectedProject, selectedProject }) {
  return (
    <div className="portfolio-titles">
      {/* initial={false}: no entrance animation on first load, only when filtering */}
      <AnimatePresence mode="popLayout" initial={false}>
        {data.map((project) => (
          <Title
            key={project.id}
            data={project}
            setSelectedProject={setSelectedProject}
            selectedProject={selectedProject}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// forwardRef lets AnimatePresence measure the element while it exits.
const Title = forwardRef(function Title(
  { data, setSelectedProject, selectedProject },
  forwardedRef
) {
  const { id, title, speed, url, description } = data;
  const container = useRef(null);

  // Keep our own ref (for useScroll) and pass the node on to AnimatePresence.
  const setRefs = useCallback(
    (node) => {
      container.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef]
  );

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start end", `${75 / speed}vw end`],
  });

  const clipProgress = useTransform(scrollYProgress, [0, 1], [100, 0]);
  const clip = useMotionTemplate`inset(0 ${clipProgress}% 0 0)`;

  return (
    <motion.div
      ref={setRefs}
      className="portfolio-title"
      {...spaceItemMotion}
      layout="position"
    >
      <div
        className="wrapper"
        onMouseOver={() => setSelectedProject(id)}
        onMouseLeave={() => setSelectedProject(null)}
      >
        <div className="title-container">
          <motion.p style={{ clipPath: clip }}>{title}</motion.p>
          <p className="background-title">{title}</p>
        </div>

        <div className="descriptions">
          <div
            className="description"
            style={{
              clipPath:
                selectedProject === id
                  ? "inset(0 0 0 0)"
                  : "inset(50% 0 50% 0)",
            }}
          >
            <p className="description-title">
              <Link href={url} data-label={`clicked link to ${title}`}>
                {title}
              </Link>
            </p>
            <p className="description-p">{description}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
});
