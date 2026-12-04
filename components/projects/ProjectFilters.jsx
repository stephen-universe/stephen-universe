import { motion } from "framer-motion";

/* Shared helpers for filtering the project list.
   The filter BAR itself now lives in FilterBar.jsx and is rendered by
   Projects, so this file's default export intentionally renders nothing
   (older versions of the page that still render <ProjectFilters /> keep
   working without showing a second bar). */

export function matchesFilter(tags = [], active = "All") {
  if (active === "All") return true;
  return tags.some((t) => t.toLowerCase() === active.toLowerCase());
}

/* Motion: projects drift in from deep space, and warp out into it. */
export const spaceItemMotion = {
  layout: true,
  initial: { opacity: 0, scale: 0.55, y: 46, filter: "blur(14px)" },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 170, damping: 20 },
  },
  exit: {
    opacity: 0,
    scale: 0.35,
    y: -34,
    filter: "blur(16px)",
    transition: { duration: 0.35, ease: [0.4, 0, 1, 1] },
  },
};

export function ProjectFilterItem({ tags, activeTag, children, ...rest }) {
  if (!matchesFilter(tags, activeTag)) return null;
  return (
    <motion.div {...spaceItemMotion} {...rest}>
      {children}
    </motion.div>
  );
}

export default function ProjectFilters() {
  return null;
}
