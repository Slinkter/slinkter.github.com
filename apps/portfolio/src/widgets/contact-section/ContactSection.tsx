import { Section } from "@portfolio/ui";
import { ContactForm } from "@/features/contact";
import { ContactLinks } from "./ContactLinks";

/** Contacto: texto, redes y formulario. */
export function ContactSection() {
  return (
    <Section id="contact" title="Contacto & Redes">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        <div className="flex flex-col justify-center">
          <p className="mb-8 text-base leading-relaxed text-content-muted md:text-lg">
            ¿Buscas elevar la calidad técnica de tu producto? Estoy disponible para colaborar en proyectos que
            requieran arquitectura React sólida y optimización basada en diagnósticos de alta precisión. ¡Hablemos!
          </p>
          <div className="rounded-2xl border border-separator bg-surface-base p-6">
            <ContactLinks />
          </div>
        </div>
        <div className="rounded-3xl border border-separator bg-surface-elevated p-6 shadow-xl shadow-slate-200/50 transition-all duration-300 sm:p-8 md:p-10 dark:shadow-none">
          <h3 className="mb-8 text-2xl font-extrabold tracking-tight text-content-main">Envíame un mensaje</h3>
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
