import { Section, Reveal } from "@portfolio/ui";
import { skills } from "@/entities/skill";

/** Stack tecnológico en cuadrícula con iconos decorativos. */
export function SkillsSection() {
  return (
    <Section id="skills" title="Stack Tecnológico">
      <ul role="list" aria-label="Lista de habilidades técnicas" className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-6 lg:grid-cols-6">
        {skills.map((skill, index) => {
          const Icon = skill.icon;
          return (
            <Reveal as="li" key={skill.name} delay={Math.min(index, 8) * 50} className="group flex cursor-default flex-col items-center justify-center rounded-2xl border border-separator bg-surface-elevated p-6 shadow-sm transition-shadow hover:shadow-xl">
              <Icon className="mb-3 size-10 text-content-muted transition-colors duration-300 group-hover:text-brand-primary" aria-hidden="true" />
              <p className="mt-2 text-center text-sm font-bold text-content-muted transition-colors group-hover:text-content-main">
                {skill.name}
              </p>
            </Reveal>
          );
        })}
      </ul>
    </Section>
  );
}
