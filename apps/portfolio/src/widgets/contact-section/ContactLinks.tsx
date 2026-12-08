import { GithubIcon, LinkedInIcon, XIcon } from "@portfolio/ui";

const LINKS = [
  { href: "https://www.linkedin.com/in/luis-jhonatan-cueva-rojas-88b61266/", label: "LinkedIn", Icon: LinkedInIcon, color: "text-brand-primary" },
  { href: "https://github.com/Slinkter", label: "GitHub", Icon: GithubIcon, color: "text-content-main" },
  { href: "https://x.com/LuchoJhony", label: "X (Twitter)", Icon: XIcon, color: "text-content-main" },
] as const;

/** Enlaces a redes. Solo destinos reales; cada uno anuncia que abre en pestaña nueva. */
export function ContactLinks() {
  return (
    <ul className="flex flex-wrap justify-center gap-4 md:justify-start">
      {LINKS.map(({ href, label, Icon, color }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (se abre en una pestaña nueva)`}
            className="inline-flex size-14 items-center justify-center rounded-full border border-separator bg-surface-elevated shadow-sm transition-all hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
          >
            <Icon className={`size-7 ${color}`} />
          </a>
        </li>
      ))}
    </ul>
  );
}
