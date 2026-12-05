// The featured-projects section (the file that exports InitializeContact)
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SpaceCard from "./spaceCard";
import appData from "../../content/data/home.json";

const MAX_PROJECTS = 3;

export default function InitializeContact() {
  const [isMounted, setIsMounted] = useState(false);
  const scrollerRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    setIsMounted(true); // Component is now in the browser
  }, []);

  if (!isMounted) return null;

  const projects = appData.projectSection.projects.slice(0, MAX_PROJECTS);

  // Small screens: which card is centered in the swipe deck
  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let min = Infinity;
    el.querySelectorAll(".mission-slot").forEach((slot, i) => {
      const dist = Math.abs(slot.offsetLeft + slot.offsetWidth / 2 - mid);
      if (dist < min) {
        min = dist;
        best = i;
      }
    });
    setActive(best);
  };

  const goTo = (i) => {
    const el = scrollerRef.current;
    const slot = el && el.querySelectorAll(".mission-slot")[i];
    if (!slot) return;
    el.scrollTo({
      left: slot.offsetLeft + slot.offsetWidth / 2 - el.clientWidth / 2,
      behavior: "smooth",
    });
  };

  return (
    <>
      <div className="text-animation-container">
        <div className="row">
          <div className="text-animation-border-top"></div>
          <div className="text-animation-text">
            <p>// Case Studies</p>
          </div>
          <div className="text-animation-clock">
            <i className="fa-solid fa-lightbulb" style={{ paddingRight: "0.41rem" }}></i> Discover <br />
            <i className="fa-duotone fa-solid fa-magnifying-glass" style={{ paddingRight: "0.21rem" }}></i> Define <br />
            <i className="fa-solid fa-pencil" style={{ paddingRight: "0.21rem" }}></i> Design <br />
            <i className="fa-solid fa-cloud-arrow-up"></i> Deploy
          </div>

          <div className="project-spacing">
            <div
              className="has-text-centered title"
              style={{ marginBottom: "3rem", marginTop: "3rem" }}
            >
              {appData.projectSection.title}
            </div>

            <div className="mission-grid" ref={scrollerRef} onScroll={handleScroll}>
              <span className="mission-nebula" aria-hidden="true" />
              {projects.map((project, index) => {
                const n = index + 1;
                return (
                  <div key={index} className="mission-slot">
                    <SpaceCard
                      index={index}
                      image={project[`image${n}`]}
                      link={project[`url${n}`]}
                      title={project[`title${n}`] || project.title}
                    />
                  </div>
                );
              })}
            </div>

            {/* Swipe dots (small screens only) */}
            <div className="mission-dots" role="tablist" aria-label="Choose a project">
              {projects.map((_, i) => (
