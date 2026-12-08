/** Pie de página con año actual. */
export function SiteFooter() {
  return (
    <footer className="border-t border-separator bg-surface-footer py-12 text-center">
      <div className="container mx-auto px-4">
        <p className="text-sm font-medium text-content-muted">
          © {new Date().getFullYear()} Luis Jhonata Cueva R. Construido con{" "}
          <span className="mx-1 text-brand-primary">React</span> y{" "}
          <span className="mx-1 text-brand-primary">Tailwind</span>.
        </p>
      </div>
    </footer>
  );
}
