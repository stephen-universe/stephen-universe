import { useState } from "react";
import SmoothScroll from "../../components/projects/smoothScroll";
import Projects from "../../components/projects/projects";
import EarthWrapper from "../../components/projects/EarthWrapper";
import ProjectFilters from "../../components/projects/ProjectFilters";
import dynamic from "next/dynamic";

const Layouts = dynamic(() => import("../../components/layouts"), {
  ssr: false,
});

const ProjectsPage = () => {
  const [activeTag, setActiveTag] = useState("All");

  return (
    <Layouts>
      {/* Outside SmoothScroll so position: fixed isn't affected by its transforms */}
      <ProjectFilters active={activeTag} onChange={setActiveTag} />

      <SmoothScroll>
        <EarthWrapper />
        <Projects activeTag={activeTag} />
      </SmoothScroll>
    </Layouts>
  );
};

export default ProjectsPage;
