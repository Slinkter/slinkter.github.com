import { FileDown } from "lucide-react";
import { Button, Reveal } from "@portfolio/ui";
import cvFile from "@/cv/CV_LuisCuevaR_2026_01.pdf";

/** Presentación principal con descarga del CV. */
export function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden pt-16 sm:pt-20"
    >
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container relative z-10 mx-auto flex flex-col items-center px-4 text-center">
        <Reveal>
          <span className="mb-6 inline-flex items-center rounded-full border border-brand-primary/25 bg-brand-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-primary">
            Ingeniero de Sistemas
          </span>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="text-gradient-brand mb-4 text-4xl font-extrabold tracking-tight sm:text-5xl md:text-7xl">
            Luis Jhonata Cueva R.
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <p className="mb-6 text-xl font-bold tracking-tight text-content-main sm:text-2xl md:text-3xl">
            Frontend Developer <span className="text-brand-primary">Especializado en React SPA</span>
          </p>
        </Reveal>
        <Reveal delay={300}>
          <p className="mb-8 max-w-2xl px-2 text-base font-light leading-relaxed text-content-muted sm:px-0 sm:text-lg md:mb-10 md:text-xl">
            Lidero el diseño y desarrollo de software bajo un ciclo de mejora continua, integrando{" "}
            <strong className="font-semibold text-content-main">auditorías de IA</strong> para garantizar
            arquitecturas escalables, rendimiento optimizado y código de alta precisión.
          </p>
        </Reveal>
        <Reveal delay={400}>
          <Button as="a" href={cvFile} download variant="neutral" icon={FileDown} className="mt-4">
            Descargar CV
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
