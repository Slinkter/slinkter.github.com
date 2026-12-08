import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggleButton } from "@portfolio/ui";
import { NAV_LINKS } from "@/shared/config/navigation";
import { scrollToSection } from "@/features/smooth-anchor";

const LINK_CLASS =
  "inline-flex min-h-11 items-center rounded-sm font-medium text-content-muted transition-colors hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary";

/** Cabecera fija con anclas, tema y menú móvil. Escape cierra el menú y devuelve el foco. */
export function SiteHeader() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  const handleNavigate = (event: MouseEvent<HTMLAnchorElement>, href: `#${string}`) => {
    event.preventDefault();
    scrollToSection(href);
    setIsMenuOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 flex h-16 items-center transition-all duration-300 ${
        isScrolled
          ? "border-b border-separator/60 bg-surface-base/75 shadow-sm backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <nav aria-label="Navegación principal" className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 md:px-8">
        <a
          href="#hero"
          onClick={(event) => handleNavigate(event, "#hero")}
          className="rounded-sm text-2xl font-bold text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        >
          Slinkter
        </a>

        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={(event) => handleNavigate(event, link.href)} className={LINK_CLASS}>
                {link.name}
              </a>
            </li>
          ))}
          <li>
            <ThemeToggleButton />
          </li>
        </ul>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggleButton />
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
            className="inline-flex size-11 items-center justify-center rounded-sm text-content-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
          >
            {isMenuOpen ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {isMenuOpen && (
        <ul
          id="mobile-menu"
          className="absolute left-0 top-16 flex w-full flex-col items-center gap-4 border-b border-separator/60 bg-surface-base/90 py-6 shadow-md backdrop-blur-xl md:hidden"
        >
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={(event) => handleNavigate(event, link.href)}
                className={`${LINK_CLASS} text-lg`}
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
