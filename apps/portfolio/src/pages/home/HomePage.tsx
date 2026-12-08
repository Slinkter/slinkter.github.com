import { useState } from "react";
import { AppShowcaseModal } from "@/features/app-showcase";
import type { ProjectWork } from "@/entities/project";
import { ContactSection } from "@/widgets/contact-section";
import { Hero } from "@/widgets/hero";
import { ProjectsSection } from "@/widgets/projects-section";
import { SiteFooter } from "@/widgets/site-footer";
import { SiteHeader } from "@/widgets/site-header";
import { SkillsSection } from "@/widgets/skills-section";
import { TrackerSection } from "@/widgets/tracker-section";

/** Página única de la portada: anclas, secciones y ficha técnica. */
export function HomePage() {
  const [selectedApp, setSelectedApp] = useState<ProjectWork | null>(null);

  return (
    <>
      <SiteHeader />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero />
        <SkillsSection />
        <ProjectsSection onSelectApp={setSelectedApp} />
        <ContactSection />
        <TrackerSection />
      </main>
      <SiteFooter />
      <AppShowcaseModal app={selectedApp} onClose={() => setSelectedApp(null)} />
    </>
  );
}
