import { demoImage, type DemoRoute } from "@portfolio/shared";
import { weatherDemoRoute } from "@portfolio/weather";

const NAMES = [
  "Ana Torres", "Bruno Díaz", "Carla Ríos", "Diego Salas", "Elena Vega",
  "Fabián Soto", "Gabriela Luna", "Hugo Paredes", "Irene Campos", "Julio Medina",
];

/* La ciudad "gwenborough" hace que el id (1..10) se asigne a una ciudad real. */
const PEOPLE = NAMES.map((name, index) => ({
  id: index + 1,
  name,
  username: `demo${index + 1}`,
  email: `demo${index + 1}@example.com`,
  phone: "000-000-000",
  website: "",
  address: { city: "Gwenborough", street: "Calle Demo", geo: { lat: "0", lng: "0" } },
  company: { name: "Empresa Demo", catchPhrase: "Datos ficticios" },
}));

const peopleRoute: DemoRoute = (url) => {
  if (url.hostname !== "jsonplaceholder.typicode.com") return undefined;
  const [resource, id] = url.pathname.split("/").filter(Boolean);
  if (resource === "users") return id ? PEOPLE.find((p) => String(p.id) === id) : PEOPLE;
  const userId = Number(url.searchParams.get("userId"));
  return [1, 2, 3].map((n) => ({
    id: userId * 10 + n,
    userId,
    title: `Publicación demo ${n}`,
    body: "Contenido de ejemplo guardado en la propia aplicación.",
  }));
};

const photoRoute: DemoRoute = (url) => {
  if (url.hostname !== "picsum.photos") return undefined;
  const page = Number(url.searchParams.get("page") ?? 1);
  const limit = Number(url.searchParams.get("limit") ?? 8);
  return Array.from({ length: limit }, (_, index) => {
    const id = (page - 1) * limit + index + 1;
    return {
      id: String(id), author: NAMES[index % NAMES.length], width: 640, height: 480,
      url: "demo", download_url: demoImage(`Foto demo ${id}`),
    };
  });
};

const catRoute: DemoRoute = (url) => {
  if (url.hostname !== "api.thecatapi.com") return undefined;
  const limit = Number(url.searchParams.get("limit") ?? 6);
  return Array.from({ length: limit }, (_, index) => ({
    id: `demo-${index + 1}`, url: demoImage(`Gato demo ${index + 1}`), width: 640, height: 480,
  }));
};

export const demoRoutes: readonly DemoRoute[] = [peopleRoute, photoRoute, catRoute, weatherDemoRoute];
