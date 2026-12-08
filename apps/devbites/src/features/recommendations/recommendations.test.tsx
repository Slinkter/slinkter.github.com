import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { RecipeSummary } from "@/entities/recipe";
import {
  FavoriteToggleButton,
  MAX_RECOMMENDATION_NOTE_LENGTH,
  RECOMMENDATIONS_STORAGE_KEY,
  RecommendRecipeControl,
  useRecommendationsStore,
} from "./index";

const SAMPLE_RECIPE: RecipeSummary = {
  id: "52893",
  title: "Apple & Blackberry Crumble",
  thumbnail: "https://www.themealdb.com/images/media/meals/crumble.jpg",
  category: "Dessert",
};

describe("features/recommendations — store Zustand persistido", () => {
  it("alterna favoritos, evita duplicados y persiste en localStorage", () => {
    const store = useRecommendationsStore.getState();
    expect(store.favorites).toHaveLength(0);

    const added = store.toggleFavorite(SAMPLE_RECIPE);
    expect(added).toBe(true);
    expect(useRecommendationsStore.getState().isFavorite("52893")).toBe(true);

    const raw = window.localStorage.getItem(RECOMMENDATIONS_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(raw).toContain("Apple & Blackberry Crumble");

    const removed = useRecommendationsStore
      .getState()
      .toggleFavorite(SAMPLE_RECIPE);
    expect(removed).toBe(false);
    expect(useRecommendationsStore.getState().favorites).toHaveLength(0);
  });

  it("valida username, longitud de nota e idempotencia al recomendar", () => {
    const invalidUser = useRecommendationsStore.getState().addRecommendation({
      recipe: SAMPLE_RECIPE,
      recommendedBy: "-invalido--user",
      note: "Buenísimo",
    });
    expect(invalidUser.ok).toBe(false);

    const longNote = useRecommendationsStore.getState().addRecommendation({
      recipe: SAMPLE_RECIPE,
      recommendedBy: "octocat",
      note: "a".repeat(MAX_RECOMMENDATION_NOTE_LENGTH + 1),
    });
    expect(longNote.ok).toBe(false);

    const first = useRecommendationsStore.getState().addRecommendation({
      recipe: SAMPLE_RECIPE,
      recommendedBy: "OctoCat",
      note: "  Ideal para deploy del viernes  ",
    });
    expect(first.ok).toBe(true);

    // Idempotencia: misma receta y usuario actualiza sin duplicar
    const second = useRecommendationsStore.getState().addRecommendation({
      recipe: SAMPLE_RECIPE,
      recommendedBy: "octocat",
      note: "Actualizado para el sprint",
    });
    expect(second.ok).toBe(true);

    const byOctocat = useRecommendationsStore
      .getState()
      .getRecommendationsForDeveloper("octocat");
    expect(byOctocat).toHaveLength(1);
    expect(byOctocat[0]?.note).toBe("Actualizado para el sprint");
    expect(byOctocat[0]?.recommendedBy).toBe("octocat");

    useRecommendationsStore
      .getState()
      .removeRecommendation("octocat", SAMPLE_RECIPE.id);
    expect(
      useRecommendationsStore
        .getState()
        .getRecommendationsForDeveloper("octocat"),
    ).toHaveLength(0);
  });

  it("rehidrata estado persistido y tolera JSON corrupto en localStorage", () => {
    useRecommendationsStore.getState().toggleFavorite(SAMPLE_RECIPE);
    useRecommendationsStore.getState().setActiveDeveloper({
      login: "octocat",
      name: "The Octocat",
      avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
    });

    // Simular recarga rehidratando
    useRecommendationsStore.setState({
      activeDeveloper: null,
      favorites: [],
      recommendations: [],
    });
    useRecommendationsStore.getState().hydrateFromStorage();

    expect(useRecommendationsStore.getState().favorites).toHaveLength(1);
    expect(useRecommendationsStore.getState().activeDeveloper?.login).toBe(
      "octocat",
    );

    // JSON corrupto cae a estado vacío sin lanzar excepción
    window.localStorage.setItem(RECOMMENDATIONS_STORAGE_KEY, "{json-roto");
    useRecommendationsStore.getState().hydrateFromStorage();
    expect(useRecommendationsStore.getState().favorites).toEqual([]);
  });

  it("renderiza FavoriteToggleButton y RecommendRecipeControl accesibles", async () => {
    const user = userEvent.setup();
    useRecommendationsStore.getState().setActiveDeveloper({
      login: "octocat",
      name: "The Octocat",
      avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
    });

    render(
      <div>
        <FavoriteToggleButton recipe={SAMPLE_RECIPE} />
        <RecommendRecipeControl recipe={SAMPLE_RECIPE} compact={false} />
      </div>,
    );

    const favButton = screen.getByRole("button", {
      name: /Agregar Apple & Blackberry Crumble a favoritos/i,
    });
    expect(favButton).toHaveAttribute("aria-pressed", "false");
    await user.click(favButton);
    expect(
      screen.getByRole("button", {
        name: /Quitar Apple & Blackberry Crumble de favoritos/i,
      }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(
      screen.getByRole("button", { name: /Recomendar como @octocat/i }),
    );
    await user.type(
      screen.getByLabelText(/Nota breve/i),
      "Ideal para deploy del viernes",
    );
    await user.click(
      screen.getByRole("button", { name: /Guardar recomendación/i }),
    );

    expect(
      screen.getByText(/Recomendación guardada para @octocat/i),
    ).toBeInTheDocument();
  });
});
