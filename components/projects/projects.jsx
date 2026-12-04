// components/projects/projects.jsx  (the file the page imports as Projects)
import { useMemo, useState } from "react";
import Titles from "./titles";
import FilterBar, { matchesFilter } from "./FilterBar";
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
    // Top padding reserves room for the fixed filter bar so it never covers
    // the first title; bottom padding gives the list breathing room.
    <>
    <FilterBar active={activeTag} onChange={setActiveTag} />
    <div
      className="container"
      style={{
        paddingTop: "clamp(7.5rem, 15vh, 9.5rem)",
        paddingBottom: "3rem",
      }}
    >
      <Titles
        data={visible}
        selectedProject={selectedProject}
        setSelectedProject={setSelectedProject}
      />
    </div>
    </>
  );
}
