import type { Product } from "../model/types";

/**
 * Catálogo local determinista de respaldo cuando DummyJSON y FakeStore no están
 * disponibles. Todas las URLs usan estrictamente `https://` y cubren categorías
 * compatibles con el merchandising climático.
 */
export const FALLBACK_PRODUCTS: readonly Product[] = [
  {
    id: "local-1",
    title: "Gafas de Sol Polarizadas Aero UV400",
    description:
      "Lentes polarizados con protección UV400 y montura ultraligera de acetato, ideales para días soleados y conducción.",
    price: 49.9,
    discountPercentage: 12,
    rating: 4.8,
    stock: 18,
    brand: "Solarix",
    category: "sunglasses",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/thumbnail.webp",
    ],
    active: true,
    tags: ["sunglasses", "verano", "soleado", "uv400"],
  },
  {
    id: "local-2",
    title: "Eau de Parfum Cítrico Brisa Marina 100 ml",
    description:
      "Fragancia fresca con notas de bergamota, mandarina verde y cedro blanco de larga duración para jornadas cálidas.",
    price: 68.0,
    discountPercentage: 10,
    rating: 4.7,
    stock: 14,
    brand: "Atelier Nord",
    category: "fragrances",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp",
    ],
    active: true,
    tags: ["fragrances", "verano", "fresco"],
  },
  {
    id: "local-3",
    title: "Sérum Hidratante Barrera Ceramidas",
    description:
      "Fórmula dermatológica con ácido hialurónico y ceramidas que protege la piel ante clima frío, lluvia y viento.",
    price: 34.5,
    discountPercentage: 8,
    rating: 4.9,
    stock: 25,
    brand: "DermaPure",
    category: "beauty",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp",
    ],
    active: true,
    tags: ["beauty", "skin-care", "hidratacion", "lluvia"],
  },
  {
    id: "local-4",
    title: "Lámpara de Mesa Ambiental Nórdica",
    description:
      "Iluminación cálida regulable con base de madera natural y pantalla textil para crear un ambiente acogedor en días nublados.",
    price: 56.0,
    discountPercentage: 5,
    rating: 4.6,
    stock: 11,
    brand: "HyggeHome",
    category: "home-decoration",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/thumbnail.webp",
    ],
    active: true,
    tags: ["home-decoration", "hogar", "interior", "lluvia"],
  },
  {
    id: "local-5",
    title: "Camisa de Lino Transpirable Corte Regular",
    description:
      "Confeccionada en lino orgánico ligero que ofrece frescura y comodidad durante días soleados y tardes templadas.",
    price: 42.0,
    discountPercentage: 15,
    rating: 4.5,
    stock: 20,
    brand: "LoomCraft",
    category: "mens-shirts",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/thumbnail.webp",
    ],
    active: true,
    tags: ["mens-shirts", "verano", "lino"],
  },
  {
    id: "local-6",
    title: "Laptop Ultrabook Pro 14\" 16GB RAM",
    description:
      "Equipo portátil de alto rendimiento con chasis de aluminio y batería de 14 horas, pensado para trabajo remoto desde casa.",
    price: 899.0,
    discountPercentage: 7,
    rating: 4.8,
    stock: 6,
    brand: "NexTech",
    category: "laptops",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp",
    ],
    active: true,
    tags: ["laptops", "tecnologia", "interior"],
  },
  {
    id: "local-7",
    title: "Sillón Modular Confort Térmico",
    description:
      "Tapizado suave antimanchas de alta densidad ideal para tardes de descanso en el hogar durante jornadas de lluvia.",
    price: 249.0,
    discountPercentage: 10,
    rating: 4.7,
    stock: 4,
    brand: "HyggeHome",
    category: "furniture",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/thumbnail.webp",
    ],
    active: true,
    tags: ["furniture", "hogar", "abrigo", "confort"],
  },
  {
    id: "local-8",
    title: "Café de Especialidad Tostado Artesanal 500 g",
    description:
      "Granos seleccionados de altura con notas a cacao y avellana, perfecto para acompañar mañanas frías o lluviosas.",
    price: 18.5,
    discountPercentage: 0,
    rating: 4.9,
    stock: 32,
    brand: "AndesRoast",
    category: "groceries",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/thumbnail.webp",
    ],
    active: true,
    tags: ["groceries", "calido", "hogar"],
  },
  {
    id: "local-9",
    title: "Crema Facial Protección Solar FPS 50+",
    description:
      "Textura ligera de rápida absorción sin residuo blanco, formulada para protección diaria ante radiación solar intensa.",
    price: 29.0,
    discountPercentage: 5,
    rating: 4.8,
    stock: 22,
    brand: "DermaPure",
    category: "skin-care",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/skin-care/vaseline-men-body-and-face-lotion/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/skin-care/vaseline-men-body-and-face-lotion/thumbnail.webp",
    ],
    active: true,
    tags: ["skin-care", "verano", "soleado", "beauty"],
  },
  {
    id: "local-10",
    title: "Smartphone Horizon 5G 256GB",
    description:
      "Pantalla AMOLED de 120 Hz, cámara triple estabilizada y resistencia al agua IP68 para acompañarte en cualquier clima.",
    price: 549.0,
    discountPercentage: 6,
    rating: 4.6,
    stock: 9,
    brand: "NexTech",
    category: "smartphones",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp",
    ],
    active: true,
    tags: ["smartphones", "tecnologia", "ip68"],
  },
  {
    id: "local-11",
    title: "Vestido Midi Fluido de Algodón Orgánico",
    description:
      "Diseño versátil de caída ligera confeccionado en algodón peinado, ideal para días soleados y paseos urbanos.",
    price: 58.0,
    discountPercentage: 10,
    rating: 4.5,
    stock: 15,
    brand: "LoomCraft",
    category: "womens-dresses",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/womens-dresses/corset-leather-with-skirt/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/womens-dresses/corset-leather-with-skirt/thumbnail.webp",
    ],
    active: true,
    tags: ["womens-dresses", "verano", "soleado"],
  },
  {
    id: "local-12",
    title: "Set Difusor Aromático Madera y Vainilla",
    description:
      "Varillas de ratán natural con esencia botánica duradera para aromatizar salas y dormitorios en temporada fría.",
    price: 26.0,
    discountPercentage: 0,
    rating: 4.7,
    stock: 19,
    brand: "HyggeHome",
    category: "home-decoration",
    thumbnail:
      "https://cdn.dummyjson.com/product-images/home-decoration/family-tree-photo-frame/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/home-decoration/family-tree-photo-frame/thumbnail.webp",
    ],
    active: true,
    tags: ["home-decoration", "hogar", "abrigo", "frio"],
  },
];
