import { http, HttpResponse } from "msw";

export const MOCK_OCTOCAT_USER = {
  id: 583231,
  login: "octocat",
  name: "The Octocat",
  avatar_url: "https://avatars.githubusercontent.com/u/583231?v=4",
  html_url: "https://github.com/octocat",
  bio: "Desarrollador amante de los postres y el código abierto.",
  company: "@github",
  location: "San Francisco",
  blog: "https://github.blog",
  public_repos: 8,
  public_gists: 8,
  followers: 15000,
  following: 9,
  created_at: "2011-01-25T18:44:36Z",
};

export const MOCK_OCTOCAT_REPOS = [
  {
    id: 1296269,
    name: "Hello-World",
    full_name: "octocat/Hello-World",
    description: "Mi primer repositorio público en GitHub.",
    html_url: "https://github.com/octocat/Hello-World",
    language: "TypeScript",
    stargazers_count: 2540,
    forks_count: 1980,
    updated_at: "2026-02-10T10:00:00Z",
    topics: ["demo", "github"],
  },
  {
    id: 1296270,
    name: "Spoon-Knife",
    full_name: "octocat/Spoon-Knife",
    description: "Repositorio para probar forks y recetas.",
    html_url: "https://github.com/octocat/Spoon-Knife",
    language: "JavaScript",
    stargazers_count: 12000,
    forks_count: 140000,
    updated_at: "2026-02-01T15:30:00Z",
    topics: ["fork"],
  },
];

export const MOCK_DESSERT_LIST = [
  {
    idMeal: "52893",
    strMeal: "Apple & Blackberry Crumble",
    strMealThumb:
      "https://www.themealdb.com/images/media/meals/xvsurr1511719182.jpg",
  },
  {
    idMeal: "52855",
    strMeal: "Banana Pancakes",
    strMealThumb:
      "https://www.themealdb.com/images/media/meals/sywswr1511383814.jpg",
  },
  {
    idMeal: "52833",
    strMeal: "Salted Caramel Cheescake",
    strMealThumb:
      "https://www.themealdb.com/images/media/meals/xqrwyr1511133646.jpg",
  },
  {
    idMeal: "52905",
    strMeal: "Chocolate Gateau",
    strMealThumb:
      "https://www.themealdb.com/images/media/meals/tqtywx1468317395.jpg",
  },
  {
    idMeal: "52961",
    strMeal: "Lemon Cheesecake",
    strMealThumb:
      "https://www.themealdb.com/images/media/meals/lemoncheesecake.jpg",
  },
];

export const MOCK_RECIPE_DETAIL_52893 = {
  idMeal: "52893",
  strMeal: "Apple & Blackberry Crumble",
  strCategory: "Dessert",
  strArea: "British",
  strInstructions:
    "Precalienta el horno a 190°C.\r\nMezcla la harina con la mantequilla y el azúcar.\r\nHornea durante 40 minutos hasta dorar.",
  strMealThumb:
    "https://www.themealdb.com/images/media/meals/xvsurr1511719182.jpg",
  strTags: "Pudding,Baked",
  strYoutube: "https://www.youtube.com/watch?v=4vhcOwVBDO4",
  strSource: "https://www.bbcgoodfood.com/recipes/778642/apple-and-blackberry-crumble",
  strIngredient1: "Plain Flour",
  strIngredient2: "Caster Sugar",
  strIngredient3: "Butter",
  strIngredient4: "Braeburn Apples",
  strIngredient5: "",
  strMeasure1: "120g",
  strMeasure2: "60g",
  strMeasure3: "60g",
  strMeasure4: "300g",
  strMeasure5: "",
};

export const MOCK_RECIPE_DETAIL_52905 = {
  idMeal: "52905",
  strMeal: "Chocolate Gateau",
  strCategory: "Dessert",
  strArea: "French",
  strInstructions:
    "Derrite el chocolate con la mantequilla.\nBate los huevos con el azúcar y hornea.",
  strMealThumb:
    "https://www.themealdb.com/images/media/meals/tqtywx1468317395.jpg",
  strTags: "Cake,Chocolate",
  strYoutube: "https://www.youtube.com/watch?v=dsJtgmN_6cE",
  strSource: "https://www.bbcgoodfood.com/recipes/chocolate-gateau",
  strIngredient1: "Dark Chocolate",
  strIngredient2: "Butter",
  strIngredient3: "Eggs",
  strMeasure1: "250g",
  strMeasure2: "175g",
  strMeasure3: "5",
};

export const MOCK_OPEN_METEO_WARM = {
  latitude: -12.0464,
  longitude: -77.0428,
  timezone: "America/Lima",
  current: {
    time: "2026-03-01T14:00",
    temperature_2m: 26.4,
    apparent_temperature: 27.1,
    relative_humidity_2m: 68,
    wind_speed_10m: 14.2,
    weather_code: 0,
    is_day: 1 as const,
  },
  hourly: {
    time: [
      "2026-03-01T14:00",
      "2026-03-01T15:00",
      "2026-03-01T16:00",
      "2026-03-01T17:00",
    ],
    temperature_2m: [26.4, 26.0, 25.2, 24.1],
    weather_code: [0, 1, 2, 2],
    precipitation_probability: [5, 5, 10, 10],
  },
};

export const MOCK_OPEN_METEO_RAINY = {
  latitude: -12.0464,
  longitude: -77.0428,
  timezone: "America/Lima",
  current: {
    time: "2026-07-15T18:00",
    temperature_2m: 16.5,
    apparent_temperature: 15.8,
    relative_humidity_2m: 88,
    wind_speed_10m: 18.0,
    weather_code: 61,
    is_day: 0 as const,
  },
  hourly: {
    time: ["2026-07-15T18:00", "2026-07-15T19:00"],
    temperature_2m: [16.5, 16.0],
    weather_code: [61, 61],
    precipitation_probability: [75, 80],
  },
};

/** Handlers MSW por defecto para GitHub API, TheMealDB API y Open-Meteo API. */
export const handlers = [
  http.get("https://api.github.com/search/users", ({ request }) => {
    const url = new URL(request.url);
    const q = (url.searchParams.get("q") ?? "").toLowerCase();

    if (q.includes("ratelimit")) {
      return HttpResponse.json(
        { message: "API rate limit exceeded" },
        {
          status: 403,
          headers: {
            "x-ratelimit-remaining": "0",
            "x-ratelimit-reset": String(Math.floor(Date.now() / 1000) + 1800),
          },
        },
      );
    }

    if (q.includes("octo")) {
      return HttpResponse.json({
        total_count: 1,
        items: [
          {
            id: MOCK_OCTOCAT_USER.id,
            login: MOCK_OCTOCAT_USER.login,
            avatar_url: MOCK_OCTOCAT_USER.avatar_url,
            html_url: MOCK_OCTOCAT_USER.html_url,
          },
        ],
      });
    }

    return HttpResponse.json({ total_count: 0, items: [] });
  }),

  http.get("https://api.github.com/users/:username", ({ params }) => {
    const username = String(params.username ?? "").toLowerCase();

    if (username === "ratelimited") {
      return HttpResponse.json(
        { message: "API rate limit exceeded" },
        {
          status: 403,
          headers: {
            "x-ratelimit-remaining": "0",
            "x-ratelimit-reset": "1767225600",
          },
        },
      );
    }

    if (username === "octocat") {
      return HttpResponse.json(MOCK_OCTOCAT_USER);
    }

    return HttpResponse.json({ message: "Not Found" }, { status: 404 });
  }),

  http.get("https://api.github.com/users/:username/repos", ({ params }) => {
    const username = String(params.username ?? "").toLowerCase();

    if (username === "ratelimited") {
      return HttpResponse.json(
        { message: "API rate limit exceeded" },
        {
          status: 429,
          headers: {
            "x-ratelimit-remaining": "0",
            "x-ratelimit-reset": "1767225600",
          },
        },
      );
    }

    if (username === "octocat") {
      return HttpResponse.json(MOCK_OCTOCAT_REPOS);
    }

    return HttpResponse.json([]);
  }),

  http.get("https://www.themealdb.com/api/json/v1/1/filter.php", ({ request }) => {
    const url = new URL(request.url);
    const category = url.searchParams.get("c");

    if (category === "Dessert") {
      return HttpResponse.json({ meals: MOCK_DESSERT_LIST });
    }

    return HttpResponse.json({ meals: null });
  }),

  http.get("https://www.themealdb.com/api/json/v1/1/search.php", ({ request }) => {
    const url = new URL(request.url);
    const query = (url.searchParams.get("s") ?? "").toLowerCase();

    if (query.includes("chocolate")) {
      return HttpResponse.json({ meals: [MOCK_RECIPE_DETAIL_52905] });
    }

    if (query.includes("apple") || query.includes("crumble")) {
      return HttpResponse.json({ meals: [MOCK_RECIPE_DETAIL_52893] });
    }

    return HttpResponse.json({ meals: null });
  }),

  http.get("https://www.themealdb.com/api/json/v1/1/lookup.php", ({ request }) => {
    const url = new URL(request.url);
    const id = url.searchParams.get("i");

    if (id === "52893") {
      return HttpResponse.json({ meals: [MOCK_RECIPE_DETAIL_52893] });
    }

    if (id === "52905") {
      return HttpResponse.json({ meals: [MOCK_RECIPE_DETAIL_52905] });
    }

    return HttpResponse.json({ meals: null });
  }),

  http.get("https://api.open-meteo.com/v1/forecast", () =>
    HttpResponse.json(MOCK_OPEN_METEO_WARM),
  ),
];
