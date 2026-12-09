import { Section, Reveal } from "@portfolio/ui";
import { ProjectCard, WorkCard, projectApps, projectDemos, visibleWorks, type ProjectWork } from "@/entities/project";

const GRID = "grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3";

/** Props de `ProjectsSection`. */
export interface ProjectsSectionProps {
  onSelectApp: (app: ProjectWork) => void;
}

/** Experiencia, aplicaciones Android y demos web. Contenedor con id="projects". */
export function ProjectsSection({ onSelectApp }: ProjectsSectionProps) {
  return (
    <div id="projects">
      <Section title="Experiencia & Trabajos">
        <div className={GRID}>
          {visibleWorks().map((work, index) => (
            <Reveal key={work.name} delay={index * 100} className="h-full">
              <WorkCard work={work} />
            </Reveal>
          ))}
        </div>
      </Section>

      <Section title="Aplicaciones Android">
        <div className={GRID}>
          {projectApps.map((app, index) => (
            <Reveal key={app.name} delay={index * 100} className="h-full">
              <WorkCard work={app} onSelect={app.details ? onSelectApp : undefined} />
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="experimental" title="Proyectos Destacados Fullstack & Frontend">
        <div className={GRID}>
          {projectDemos.map((demo, index) => (
            <Reveal key={demo.id} delay={index * 100} className="h-full">
              <ProjectCard demo={demo} />
            </Reveal>
          ))}
        </div>
      </Section>
    </div>
  );
}
