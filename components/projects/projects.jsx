// components/projects/projects.jsx  (the file the page imports as Projects)
import { useMemo, useState } from "react";
import Titles from "./titles";
import FilterBar, { matchesFilter, FILTER_BAR_PINNED } from "./FilterBar";
import appData from "../../content/data/projects.json";

// Dynamically transform all projects from the JSON (tags included)
const data = Object.keys(appData.projects).map((projectKey) => {
  const meta = appData.projects[projectKey].meta;
  return {
    id: projectKey,
    title: meta.title,
    description: meta.description,
    speed: meta.speed,
    url: meta.url,
    tags: meta.tags || [],
  };
});

// The filter state lives here (not in the page), so changing a filter only
// re-renders this list and never the Earth background.
export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeTag, setActiveTag] = useState("All");

  // Only projects whose JSON tags include the active filter
  const visible = useMemo(
    () => data.filter((project) => matchesFilter(project.tags, activeTag)),
    [activeTag]
  );

  return (
    <div
      className="container"
      style={{
        // Room under the site header. The filter bar sits right here, above
        // the first title (or, if pinned, this reserves space beneath it).
        paddingTop: FILTER_BAR_PINNED
          ? "clamp(7.5rem, 15vh, 9.5rem)"
          : "clamp(5.5rem, 12vh, 7.5rem)",
        paddingBottom: "3rem",
      }}
    >
      <FilterBar active={activeTag} onChange={setActiveTag} />

      <Titles
        data={visible}
        selectedProject={selectedProject}
        setSelectedProject={setSelectedProject}
      />
    </div>
  );
}
