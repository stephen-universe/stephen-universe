// components/projects/projects.jsx  (the file the page imports as Projects)
import { useMemo, useState } from "react";
import Titles from "./titles";
import { matchesFilter } from "./ProjectFilters";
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

export default function Projects({ activeTag = "All" }) {
  const [selectedProject, setSelectedProject] = useState(null);

  // Only projects whose JSON tags include the active filter
  const visible = useMemo(
    () => data.filter((project) => matchesFilter(project.tags, activeTag)),
    [activeTag]
  );

  return (
    <div className="container">
      <Titles
        data={visible}
        selectedProject={selectedProject}
        setSelectedProject={setSelectedProject}
      />
    </div>
  );
}
