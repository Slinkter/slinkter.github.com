import { useId, useState, type FormEvent } from "react";
import { Check, MessageSquarePlus, Send, X } from "lucide-react";
import { Button, Input } from "@portfolio/ui";
import type { RecipeSummary } from "@/entities/recipe";
import {
  MAX_RECOMMENDATION_NOTE_LENGTH,
  useRecommendationsStore,
} from "../model/useRecommendationsStore";

/** Props de `RecommendRecipeControl`. */
export interface RecommendRecipeControlProps {
  recipe: RecipeSummary;
  compact?: boolean;
}

/**
 * Control interactivo para recomendar una receta como el desarrollador GitHub activo
 * o especificando un username válido, con nota opcional (<= 120 caracteres).
 */
export function RecommendRecipeControl({
  recipe,
  compact = true,
}: RecommendRecipeControlProps) {
  const activeDeveloper = useRecommendationsStore(
    (state) => state.activeDeveloper,
  );
  const addRecommendation = useRecommendationsStore(
    (state) => state.addRecommendation,
  );
  const existingForActive = useRecommendationsStore((state) =>
    activeDeveloper
      ? state.recommendations.some(
          (item) =>
            item.recommendedBy.toLowerCase() ===
              activeDeveloper.login.toLowerCase() &&
            item.recipeId === recipe.id,
        )
      : false,
  );

  const [isOpen, setIsOpen] = useState(false);
  const [customUsername, setCustomUsername] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const userInputId = useId();
  const noteInputId = useId();

  const targetUsername = activeDeveloper?.login ?? customUsername.trim();

  const handleQuickRecommend = () => {
    if (!activeDeveloper) {
      setIsOpen(true);
      return;
    }

    if (compact) {
      setIsOpen((prev) => !prev);
      setError(null);
      return;
    }

    setIsOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = addRecommendation({
      recipe,
      recommendedBy: targetUsername,
      note,
    });

    if (!result.ok) {
      setError(result.error ?? "No se pudo guardar la recomendación.");
      return;
    }

    setError(null);
    setNote("");
    setCustomUsername("");
    setIsOpen(false);
    setFeedback(
      `Recomendación guardada para @${targetUsername.toLowerCase()}.`,
    );
  };

  return (
    <div className={compact ? "flex flex-col gap-2" : "w-full space-y-3"}>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={existingForActive ? "secondary" : "ghost"}
          size="sm"
          onClick={handleQuickRecommend}
          aria-expanded={isOpen}
          className="border border-separator"
        >
          {existingForActive ? (
            <Check className="size-4 text-brand-primary" aria-hidden="true" />
          ) : (
            <MessageSquarePlus className="size-4" aria-hidden="true" />
          )}
          <span>
            {activeDeveloper
              ? existingForActive
                ? `Recomendado a @${activeDeveloper.login}`
                : `Recomendar como @${activeDeveloper.login}`
              : "Recomendar a un dev"}
          </span>
        </Button>
      </div>

      {isOpen && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-3 rounded-control border border-separator bg-surface-elevated p-3.5 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-content-main">
              {activeDeveloper
                ? `Recomendar "${recipe.title}" como @${activeDeveloper.login}`
                : `Recomendar "${recipe.title}"`}
            </p>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar formulario de recomendación"
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-control text-content-muted hover:bg-surface-elevated hover:text-content-main"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {!activeDeveloper && (
            <Input
              id={userInputId}
              label="Usuario de GitHub"
              placeholder="Ej. ada-demo"
              value={customUsername}
              onChange={(event) => {
                setCustomUsername(event.target.value);
                setError(null);
              }}
              autoComplete="off"
              spellCheck={false}
            />
          )}

          <Input
            id={noteInputId}
            label="Nota breve (opcional)"
            placeholder="Ej. Ideal para el deploy del viernes"
            maxLength={MAX_RECOMMENDATION_NOTE_LENGTH}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              setError(null);
            }}
            hint={`${note.length}/${MAX_RECOMMENDATION_NOTE_LENGTH} caracteres`}
            error={error ?? undefined}
          />

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary" size="sm">
              <Send className="size-3.5" aria-hidden="true" />
              <span>Guardar recomendación</span>
            </Button>
          </div>
        </form>
      )}

      <div aria-live="polite" className="min-h-0">
        {feedback && (
          <p className="text-xs font-medium text-brand-primary">{feedback}</p>
        )}
      </div>
    </div>
  );
}
