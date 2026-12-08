import { http, HttpResponse } from "msw";
import type { Person, PersonPost } from "@/entities/person";

export const MOCK_USERS: Person[] = [
  {
    id: 1,
    name: "Leanne Graham",
    username: "Bret",
    email: "Sincere@april.biz",
    phone: "1-770-736-8031 x56442",
    website: "hildegard.org",
    address: {
      street: "Kulas Light",
      suite: "Apt. 556",
      city: "Gwenborough",
      zipcode: "92998-3874",
      geo: { lat: "-37.3159", lng: "81.1496" },
    },
    company: {
      name: "Romaguera-Crona",
      catchPhrase: "Multi-layered client-server neural-net",
      bs: "harness real-time e-markets",
    },
  },
  {
    id: 2,
    name: "Ervin Howell",
    username: "Antonette",
    email: "Shanna@melissa.tv",
    phone: "010-692-6593 x09125",
    website: "anastasia.net",
    address: {
      street: "Victor Plains",
      suite: "Suite 879",
      city: "Wisokyburgh",
      zipcode: "90566-7771",
      geo: { lat: "-43.9509", lng: "-34.4618" },
    },
    company: {
      name: "Deckow-Crist",
      catchPhrase: "Proactive didactic contingency",
      bs: "synergize scalable supply-chains",
    },
  },
  {
    id: 4,
    name: "Patricia Lebsack",
    username: "Karianne",
    email: "Julianne.OConner@kory.org",
    phone: "493-170-9623 x156",
    website: "kale.biz",
    address: {
      street: "Hoeger Mall",
      suite: "Apt. 692",
      city: "South Elvis",
      zipcode: "53919-4257",
      geo: { lat: "29.4572", lng: "-164.2990" },
    },
    company: {
      name: "Robel-Corkery",
      catchPhrase: "Multi-tiered zero tolerance productivity",
      bs: "transition cutting-edge web services",
    },
  },
];

export const MOCK_POSTS_BY_USER: Record<number, PersonPost[]> = {
  1: [
    {
      id: 101,
      userId: 1,
      title: "Arquitectura modular en frontend",
      body: "Ejemplo de publicación cargada en paralelo junto con el perfil de Leanne.",
    },
    {
      id: 102,
      userId: 1,
      title: "Accesibilidad y contraste WCAG 2.2 AA",
      body: "Los tokens semánticos facilitan consistencia entre tema claro y oscuro.",
    },
  ],
  2: [
    {
      id: 201,
      userId: 2,
      title: "Diseño orientado a resiliencia",
      body: "Publicación de prueba para Ervin Howell.",
    },
  ],
  4: [
    {
      id: 401,
      userId: 4,
      title: "Búsquedas O(1) con Map",
      body: "Publicación de prueba para Patricia Lebsack.",
    },
  ],
};

export const MOCK_PICSUM_PHOTOS = Array.from({ length: 12 }, (_, index) => ({
  id: String(index + 10),
  author: `Fotógrafo ${index + 1}`,
  width: 4000,
  height: 2667,
  url: `https://unsplash.com/photos/mock-${index + 1}`,
  download_url: `https://picsum.photos/id/${index + 10}/4000/2667`,
}));

export const MOCK_CAT_IMAGES = Array.from({ length: 8 }, (_, index) => ({
  id: `cat-${index + 1}`,
  url: `https://cdn2.thecatapi.com/images/cat-${index + 1}.jpg`,
  width: 800,
  height: 600,
}));

export const MOCK_OPEN_METEO_RESPONSE = {
  latitude: 40.4168,
  longitude: -3.7038,
  timezone: "Europe/Madrid",
  current: {
    time: "2026-12-07T14:00",
    temperature_2m: 19.4,
    apparent_temperature: 18.8,
    relative_humidity_2m: 52,
    wind_speed_10m: 11.2,
    weather_code: 0,
    is_day: 1 as const,
  },
  hourly: {
    time: [
      "2026-12-07T14:00",
      "2026-12-07T15:00",
      "2026-12-07T16:00",
    ],
    temperature_2m: [19.4, 20.1, 19.0],
    weather_code: [0, 1, 2],
    precipitation_probability: [0, 5, 10],
  },
};

export const defaultHandlers = [
  http.get("https://jsonplaceholder.typicode.com/users", () =>
    HttpResponse.json(MOCK_USERS),
  ),

  http.get("https://jsonplaceholder.typicode.com/users/:id", ({ params }) => {
    const id = Number(params.id);
    const found = MOCK_USERS.find((user) => user.id === id);
    if (!found) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(found);
  }),

  http.get("https://jsonplaceholder.typicode.com/posts", ({ request }) => {
    const url = new URL(request.url);
    const userId = Number(url.searchParams.get("userId"));
    return HttpResponse.json(MOCK_POSTS_BY_USER[userId] ?? []);
  }),

  http.get("https://picsum.photos/v2/list", ({ request }) => {
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get("limit") ?? "12");
    return HttpResponse.json(MOCK_PICSUM_PHOTOS.slice(0, limit));
  }),

  http.get("https://api.thecatapi.com/v1/images/search", ({ request }) => {
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get("limit") ?? "8");
    return HttpResponse.json(MOCK_CAT_IMAGES.slice(0, limit));
  }),

  http.get("https://api.open-meteo.com/v1/forecast", () =>
    HttpResponse.json(MOCK_OPEN_METEO_RESPONSE),
  ),
];
