import type { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createTestQueryClient } from "@/test/renderWithProviders";
import { server } from "@/test/server";
import {
  RateLimitBanner,
  useGithubSearch,
  validateGithubSearchInput,
} from "./index";

const createWrapper = () => {
  const client = createTestQueryClient();
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
  };
};

describe("features/github-search — validación y hook", () => {
  it("valida entrada vacía, inválida y válida", () => {
    expect(validateGithubSearchInput("")).toContain("Ingresa un nombre");
    expect(validateGithubSearchInput("-usuario--invalido")).toContain(
      "Usuario inválido",
    );
    expect(validateGithubSearchInput("octocat")).toBeNull();
  });

  it("bloquea usernames inválidos sin disparar peticiones HTTP", async () => {
    const fetchSpy = vi.fn();
    server.use(
      http.get("https://api.github.com/*", () => {
        fetchSpy();
        return HttpResponse.json({});
      }),
    );

    const { result } = renderHook(() => useGithubSearch(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.setInputValue("-usuario--invalido");
    });

    let submitted = true;
    act(() => {
      submitted = result.current.submitSearch();
    });

    expect(submitted).toBe(false);
    expect(result.current.validationError).toContain("Usuario inválido");
    expect(result.current.selectedUsername).toBe("");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("busca con debounce y consulta perfil y repositorios válidos", async () => {
    const { result } = renderHook(() => useGithubSearch(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.setInputValue("octo");
    });

    await waitFor(
      () => {
        expect(result.current.searchResults).toHaveLength(1);
      },
      { timeout: 2000 },
    );
    expect(result.current.searchResults[0]?.login).toBe("octocat");

    act(() => {
      result.current.selectDeveloper("octocat");
    });

    await waitFor(() => {
      expect(result.current.profile?.login).toBe("octocat");
      expect(result.current.repos).toHaveLength(2);
    });

    act(() => {
      result.current.clearSearch();
    });
    expect(result.current.inputValue).toBe("");
  });

  it("detecta rate-limit de GitHub y expone hora legible de reinicio", async () => {
    const { result } = renderHook(() => useGithubSearch("ratelimited"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.rateLimitInfo?.isRateLimited).toBe(true);
    });

    expect(result.current.rateLimitInfo?.resetTimeLabel).toMatch(/\d{2}:\d{2}/);
  });

  it("renderiza RateLimitBanner accesible con acciones", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const onExplore = vi.fn();

    render(
      <RateLimitBanner
        info={{
          isRateLimited: true,
          resetAt: 1767225600000,
          resetTimeLabel: "19:00",
          isShowingCached: false,
          message: "Límite alcanzado temporalmente.",
        }}
        onRetry={onRetry}
        onExploreRecipes={onExplore}
      />,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText(/Reinicio estimado: 19:00/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reintentar/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole("button", { name: /Seguir explorando postres/i }),
    );
    expect(onExplore).toHaveBeenCalledTimes(1);
  });
});
