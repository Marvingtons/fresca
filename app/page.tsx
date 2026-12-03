import AboutStack from "@/components/AboutStack";
import Approach from "@/components/Approach";
import type { Metadata } from "next";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import { NavLockupPreload } from "@/components/NavLockup";
import Navigation from "@/components/Navigation";
import Preloader from "@/components/Preloader";
import ProjectShowcase from "@/components/ProjectShowcase";
import Promises from "@/components/Promises";
import StudioWall from "@/components/StudioWall";
import Testimonials from "@/components/Testimonials";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({ title: site.title, description: site.description, path: "/" });

export default function Home() {
  return (
    <>
      <Preloader />
      <NavLockupPreload />
      <Navigation />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <StudioWall />
        <ProjectShowcase />
        <Promises />
        <Approach />
        <Testimonials />
        <AboutStack />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
