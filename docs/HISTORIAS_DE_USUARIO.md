# Historias de usuario

Los criterios de aceptación (Given/When/Then) viven en las specs; aquí no se repiten.

Estado: **Hecho** (implementado según el código), **Parcial** (con hallazgo en [AUDITORIA.md](AUDITORIA.md)), **Pendiente**.

## Portada

| ID | Historia | Spec | Estado |
|---|---|---|---|
| HU-P01 | Como reclutador quiero ver el perfil y descargar el CV para evaluarlo sin contactar primero | [P-01](specs/01-portada.md) | Hecho |
| HU-P02 | Como visitante quiero navegar entre secciones para llegar a lo que me interesa | [P-01](specs/01-portada.md) | Parcial (A11Y-03) |
| HU-P03 | Como líder técnico quiero abrir las demos para evaluar el trabajo | [P-01](specs/01-portada.md) | Parcial (A11Y-04) |
| HU-P04 | Como visitante quiero ver la ficha de una app Android para conocer sus módulos | [P-01](specs/01-portada.md) | Parcial (A11Y-02) |
| HU-P05 | Como visitante quiero cambiar entre tema claro y oscuro para leer con comodidad | [P-01](specs/01-portada.md) | Parcial (A11Y-01, WEB-03) |
| HU-P06 | Como cliente quiero enviar un mensaje para iniciar una conversación | [P-02](specs/02-contacto.md) | Parcial (SEC-01 a SEC-04) |
| HU-P07 | Como remitente quiero consultar el estado con mi código para saber si llegó | [P-02](specs/02-contacto.md) | Parcial (SEC-06) |

## DevBites

| ID | Historia | Spec | Estado |
|---|---|---|---|
| HU-D01 | Como desarrollador quiero buscar un perfil de GitHub para ver su actividad | [01](../apps/devbites/docs/specs/01-github-profile.md) | Hecho |
| HU-D02 | Como usuario quiero explorar recetas para elegir un postre | [02](../apps/devbites/docs/specs/02-recipe-explorer.md) | Hecho |
| HU-D03 | Como usuario quiero recomendar y guardar recetas para volver a ellas | [03](../apps/devbites/docs/specs/03-dev-recommendations.md) | Hecho |
| HU-D04 | Como usuario quiero sugerencias según el clima para elegir mejor | [04](../apps/devbites/docs/specs/04-weather-pairing.md) | Hecho |

## PokeVerse

| ID | Historia | Spec | Estado |
|---|---|---|---|
| HU-V01 | Como fan quiero explorar el catálogo de Pokémon para conocer sus datos | [01](../apps/pokeverse/docs/specs/01-pokemon-catalog.md) | Hecho |
| HU-V02 | Como fan quiero explorar personajes de Rick and Morty para descubrirlos | [02](../apps/pokeverse/docs/specs/02-multiverse-characters.md) | Hecho |
| HU-V03 | Como coleccionista quiero un mazo de favoritos para conservar mi selección | [03](../apps/pokeverse/docs/specs/03-collectibles-deck.md) | Hecho |
| HU-V04 | Como usuario quiero ver los tipos favorecidos por el clima | [04](../apps/pokeverse/docs/specs/04-weather-boost.md) | Hecho |

## NexShop

| ID | Historia | Spec | Estado |
|---|---|---|---|
| HU-N01 | Como comprador quiero buscar y filtrar productos para encontrar lo que necesito | [01](../apps/nexshop/docs/specs/01-catalog-and-search.md) | Hecho |
| HU-N02 | Como comprador quiero un carrito persistente y checkout para completar una compra simulada | [02](../apps/nexshop/docs/specs/02-cart-and-checkout.md) | Parcial (FUN-02) |
| HU-N03 | Como administrador quiero gestionar inventario y pedidos | [03](../apps/nexshop/docs/specs/03-admin-inventory-and-orders.md) | Hecho (demo local) |
| HU-N04 | Como comprador quiero avisos según el clima para anticipar la entrega | [04](../apps/nexshop/docs/specs/04-weather-merchandising.md) | Hecho |

## SocialGallery

| ID | Historia | Spec | Estado |
|---|---|---|---|
| HU-S01 | Como visitante quiero buscar personas y ver sus publicaciones | [01](../apps/socialgallery/docs/specs/01-people-directory-and-posts.md) | Hecho |
| HU-S02 | Como visitante quiero un carrusel accesible para recorrer fotos | [02](../apps/socialgallery/docs/specs/02-photo-carousel.md) | Hecho |
| HU-S03 | Como visitante quiero marcar fotos favoritas | [03](../apps/socialgallery/docs/specs/03-cat-gallery-favorites.md) | Hecho |
| HU-S04 | Como visitante quiero ver hora y clima por ubicación | [04](../apps/socialgallery/docs/specs/04-location-weather-and-time.md) | Hecho |

## Pendientes (de la auditoría)

| ID | Historia | Cubre |
|---|---|---|
| HU-T01 | Como propietario quiero un formulario protegido contra abuso e inyección para no recibir correo malicioso | SEC-01 a SEC-04 |
| HU-T02 | Como persona con baja visión quiero contraste suficiente para leer la portada | A11Y-01 |
| HU-T03 | Como usuario de teclado quiero controlar el modal y las tarjetas sin ratón | A11Y-02 a A11Y-04 |
| HU-T04 | Como propietario quiero una vista previa correcta al compartir el enlace | WEB-01 |
