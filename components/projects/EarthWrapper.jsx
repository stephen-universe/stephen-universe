"use client"; // Mark this as a Client Component

import dynamic from "next/dynamic";
import Image from "next/image";

// Declared once, outside the component. Declaring it inside made React treat
// it as a brand-new component on every render, so the Earth (and its WebGL
// context) was destroyed and rebuilt each time the parent re-rendered.
const Earth = dynamic(() => import("./earth"), {
  ssr: false,
  loading: () => (
    <Image
      src="/assets/placeholder.png"
      alt="Loading Earth..."
      width={500}
      height={500}
    />
  ),
});

const EarthWrapper = () => {
  return <Earth />;
};

export default EarthWrapper;
