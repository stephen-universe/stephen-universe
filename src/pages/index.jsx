import About from "../../components/home/about";
import InitializeContact from "../../components/home/pastWorks";
import FooterScroll from "../../components/home/footerScroll";
import ThreeShape from "../../components/home/floatingShapes";
import IntroGate from "../../components/home/MarvelIntro";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("../../components/Layout"), { ssr: false });

export default function ProjectPage() {
  return (
    <IntroGate name="Your Name" tagline="Eight hats. One gem.">
      <Layout>
        <div className="background section-divider">
          <ThreeShape />
        </div>

        <div className="body-bg">
          <About />
          <InitializeContact />
          <FooterScroll />
        </div>
      </Layout>
    </IntroGate>
  );
}
