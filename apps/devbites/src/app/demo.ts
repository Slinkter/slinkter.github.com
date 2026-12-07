import { demoImage, type DemoRoute } from "@portfolio/shared";
import { weatherDemoRoute } from "@portfolio/weather";

const DEVELOPERS = [
  ["slinkter", "Luis Cueva", "Ingeniero de Sistemas"],
  ["ada-demo", "Ada Demo", "Perfil ficticio de arquitectura frontend"],
  ["bruno-demo", "Bruno Demo", "Perfil ficticio de backend"],
  ["carla-demo", "Carla Demo", "Perfil ficticio de diseño de producto"],
].map(([login = "", name = "", bio = ""], index) => ({
  id: index + 1, login, name, bio,
  avatar_url: demoImage(name),
  html_url: `https://github.com/${login}`,
  location: "Lima, Perú",
  public_repos: 6, followers: 20 + index, following: 10, created_at: "2020-01-01T00:00:00Z",
}));

const RECIPES = [
  ["1", "Cheesecake de maracuyá", "Dessert", "Queso crema", "250 g"],
  ["2", "Suspiro limeño", "Dessert", "Leche condensada", "1 lata"],
  ["3", "Mazamorra morada", "Dessert", "Maíz morado", "500 g"],
  ["4", "Ice cream de lúcuma", "Dessert", "Pulpa de lúcuma", "300 g"],
  ["7", "Chocolate cake", "Dessert", "Cacao", "100 g"],
  ["5", "Picarones", "Dessert", "Zapallo", "400 g"],
  ["6", "Arroz con leche", "Dessert", "Arroz", "200 g"],
].map(([id = "", title = "", category = "", ingredient = "", measure = ""]) => ({
  idMeal: id, strMeal: title, strMealThumb: demoImage(title),
  strCategory: category, strArea: "Peruvian",
  strInstructions: "Reúne los ingredientes.\nMezcla con calma.\nSirve y disfruta.",
  strIngredient1: ingredient, strMeasure1: measure,
}));

const githubRoute: DemoRoute = (url) => {
  if (url.hostname !== "api.github.com") return undefined;
  const [first, login, last] = url.pathname.split("/").filter(Boolean);
  if (first === "search") {
    const q = (url.searchParams.get("q") ?? "").toLowerCase();
    const items = DEVELOPERS.filter((dev) => `${dev.login} ${dev.name}`.toLowerCase().includes(q));
    return { total_count: items.length, items };
  }
  const developer = DEVELOPERS.find((dev) => dev.login === login?.toLowerCase());
  if (!developer) return undefined;
  if (last !== "repos") return developer;
  return ["design-system", "portfolio"].map((name, index) => ({
    id: developer.id * 100 + index, name, full_name: `${developer.login}/${name}`,
    html_url: `https://github.com/${developer.login}`,
    description: "Repositorio de ejemplo", language: "TypeScript",
    stargazers_count: 5, forks_count: 1, updated_at: "2026-11-01T00:00:00Z",
  }));
};

const recipeRoute: DemoRoute = (url) => {
  if (url.hostname !== "www.themealdb.com") return undefined;
  const q = url.searchParams;
  if (url.pathname.endsWith("lookup.php")) {
    return { meals: RECIPES.filter((meal) => meal.idMeal === q.get("i")) };
  }
  if (url.pathname.endsWith("search.php")) {
    const term = (q.get("s") ?? "").toLowerCase();
    return { meals: RECIPES.filter((meal) => meal.strMeal.toLowerCase().includes(term)) };
  }
  return { meals: RECIPES.filter((meal) => meal.strCategory === q.get("c")) };
};

export const demoRoutes: readonly DemoRoute[] = [githubRoute, recipeRoute, weatherDemoRoute];
