import { http, HttpResponse } from "msw";

export const MOCK_DUMMY_JSON_PRODUCTS = {
  products: [
    {
      id: 1,
      title: "Gafas Solares Polaris UV400",
      description:
        "Montura liviana y cristales polarizados ideales para jornadas soleadas.",
      price: 45.0,
      discountPercentage: 10,
      rating: 4.8,
      stock: 8,
      brand: "Solarix",
      category: "sunglasses",
      thumbnail:
        "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/thumbnail.webp",
      images: [
        "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/thumbnail.webp",
        "https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/thumbnail.webp",
      ],
      tags: ["sunglasses", "verano", "sol"],
    },
    {
      id: 2,
      title: "Perfume Cítrico Brisa 100ml",
      description:
        "Aroma fresco con notas cítricas y madera suave para todo el día.",
      price: 62.5,
      discountPercentage: 15,
      rating: 4.7,
      stock: 5,
      brand: "Atelier Nord",
      category: "fragrances",
      thumbnail:
        "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp",
      images: [
        "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp",
      ],
      tags: ["fragrances", "fresco"],
    },
    {
      id: 3,
      title: "Sérum Hidratante Barrera Piel",
      description:
        "Cuidado dermatológico con ceramidas para proteger la piel en clima frío o lluvioso.",
      price: 32.0,
      discountPercentage: 0,
      rating: 4.9,
      stock: 12,
      brand: "DermaPure",
      category: "beauty",
      thumbnail:
        "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp",
      images: [
        "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp",
      ],
      tags: ["beauty", "lluvia", "hidratacion"],
    },
    {
      id: 4,
      title: "Lámpara Nórdica Ambiental",
      description:
        "Iluminación cálida ideal para espacios acogedores en días nublados o con lluvia.",
      price: 54.0,
      discountPercentage: 5,
      rating: 4.6,
      stock: 4,
      brand: "HyggeHome",
      category: "home-decoration",
      thumbnail:
        "https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/thumbnail.webp",
      images: [
        "https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/thumbnail.webp",
      ],
      tags: ["home-decoration", "hogar", "lluvia"],
    },
    {
      id: 5,
      title: "Auriculares Estudio Edición Limitada",
      description:
        "Audio de alta fidelidad con cancelación activa, actualmente agotado en inventario.",
      price: 129.0,
      discountPercentage: 0,
      rating: 4.9,
      stock: 0,
      brand: "AudioLab",
      category: "smartphones",
      thumbnail:
        "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp",
      images: [
        "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp",
      ],
      tags: ["audio"],
    },
  ],
};

export const MOCK_FAKE_STORE_PRODUCTS = [
  {
    id: 101,
    title: "Chaqueta Impermeable FakeStore",
    description:
      "Prenda resistente a la lluvia obtenida desde el proveedor de respaldo FakeStore.",
    price: 74.99,
    category: "home-decoration",
    image: "https://fakestoreapi.com/img/71li-ujtlUL._AC_UX679_.jpg",
    rating: { rate: 4.6, count: 140 },
  },
];

export function createMockOpenMeteoResponse(overrides?: {
  weatherCode?: number;
  temperature?: number;
  windSpeed?: number;
}) {
  const weatherCode = overrides?.weatherCode ?? 0;
  const temperature = overrides?.temperature ?? 25;
  const windSpeed = overrides?.windSpeed ?? 12;

  return {
    latitude: -12.0464,
    longitude: -77.0428,
    timezone: "America/Lima",
    current: {
      time: "2026-06-15T14:00",
      temperature_2m: temperature,
      apparent_temperature: temperature + 1,
      relative_humidity_2m: 62,
      wind_speed_10m: windSpeed,
      weather_code: weatherCode,
      is_day: 1 as const,
    },
    hourly: {
      time: [
        "2026-06-15T14:00",
        "2026-06-15T15:00",
        "2026-06-15T16:00",
        "2026-06-15T17:00",
      ],
      temperature_2m: [temperature, temperature + 0.5, temperature - 0.5, temperature - 1],
      weather_code: [weatherCode, weatherCode, weatherCode, weatherCode],
      precipitation_probability: [5, 10, 10, 15],
    },
  };
}

export const handlers = [
  http.get("https://dummyjson.com/products", () =>
    HttpResponse.json(MOCK_DUMMY_JSON_PRODUCTS),
  ),
  http.get("https://fakestoreapi.com/products", () =>
    HttpResponse.json(MOCK_FAKE_STORE_PRODUCTS),
  ),
  http.get("https://api.open-meteo.com/v1/forecast", () =>
    HttpResponse.json(createMockOpenMeteoResponse()),
  ),
];
