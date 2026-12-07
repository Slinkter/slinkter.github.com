import { CatGalleryWidget, PhotoCarouselWidget } from "@/widgets";

/** Página `/gallery` que reúne el carrusel fotográfico Picsum y la galería visual TheCatAPI. */
export function GalleryPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-content sm:text-3xl">
          Carrusel Fotográfico &amp; Galería Visual
        </h1>
        <p className="max-w-3xl text-sm text-content-muted sm:text-base">
          Navega por el carrusel accesible con teclado desde Picsum Photos y descubre nuevos
          lotes en la galería felina keyless de TheCatAPI, guardando tus favoritos localmente.
        </p>
      </header>

      <PhotoCarouselWidget />
      <CatGalleryWidget />
    </div>
  );
}
