import { useNavigate, useParams } from "react-router-dom";
import { PeopleDirectoryWidget } from "@/widgets/people-directory";

const parseRoutePersonId = (rawId: string | undefined): number | null => {
  if (rawId === undefined) return null;
  if (!/^\d+$/.test(rawId)) return 0;
  const parsed = Number(rawId);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 0;
};

/** Página principal (`/`, `/person/:id`) con directorio buscable O(1), clima/hora y publicaciones. */
export function DirectoryPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const routePersonId = parseRoutePersonId(id);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-content-main sm:text-3xl">
          Directorio Social &amp; Clima Simulado
        </h1>
        <p className="max-w-3xl text-sm text-content-muted sm:text-base">
          Explora perfiles con búsqueda instantánea e índice O(1), consulta su clima y hora
          local y revisa sus publicaciones cargadas en paralelo con degradación elegante.
        </p>
      </header>

      <PeopleDirectoryWidget
        selectedPersonId={routePersonId}
        onSelectPerson={(personId) => {
          void navigate(`/person/${personId}`);
        }}
        onResetSelection={() => {
          void navigate("/");
        }}
      />
    </div>
  );
}
