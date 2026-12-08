import { useState, type FormEvent } from "react";
import { CalendarDays, CheckCircle2, Search, User } from "lucide-react";
import { Button, Input } from "@portfolio/ui";
import { getMessageStatus, type MessageStatus } from "@/entities/contact-message";

/** Consulta el estado de un mensaje por su código de seguimiento. */
export function MessageTracker() {
  const [ticketId, setTicketId] = useState("");
  const [status, setStatus] = useState<MessageStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setStatus(null);
    try {
      setStatus(await getMessageStatus(ticketId.trim()));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se encontró el mensaje.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-start gap-8 md:grid-cols-2 md:gap-12">
      <div className="flex h-full flex-col justify-center rounded-3xl border border-separator bg-surface-elevated p-6 shadow-xl shadow-slate-200/50 dark:shadow-none sm:p-8 md:p-10">
        <h3 className="mb-8 text-center text-xl font-extrabold uppercase tracking-tight text-content-main">
          Consultar estado
        </h3>
        <form onSubmit={handleSearch} className="mb-6 flex flex-col gap-4">
          <Input
            id="ticketId"
            label="Código de ticket"
            placeholder="MSJ-7K3F9Q"
            autoComplete="off"
            spellCheck={false}
            value={ticketId}
            onChange={(event) => setTicketId(event.target.value)}
            className="text-center font-mono text-lg tracking-widest"
            required
          />
          <Button type="submit" isLoading={isLoading} icon={Search}>
            Rastrear
          </Button>
        </form>
        {error && (
          <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 p-4 text-center text-sm font-medium text-danger-content">
            {error}
          </div>
        )}
      </div>

      <div className="flex h-full flex-col justify-center rounded-3xl border border-separator bg-surface-elevated p-6 shadow-xl shadow-slate-200/50 dark:shadow-none sm:p-8 md:p-10">
        {status ? (
          <div role="status">
            <div className="mb-8 flex items-center gap-4 border-b border-separator pb-6">
              <CheckCircle2 className="size-9 text-brand-primary" aria-hidden="true" />
              <div>
                <h4 className="text-xl font-extrabold tracking-tight text-content-main">Ticket encontrado</h4>
                <p className="font-mono text-xs text-content-muted">ID: {status.id}</p>
              </div>
            </div>
            <dl className="grid grid-cols-1 gap-4">
              <div className="flex items-center gap-4 rounded-lg p-3">
                <User className="size-5 text-brand-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xs uppercase tracking-wide text-content-muted">Solicitante</dt>
                  <dd className="font-medium text-content-main">{status.nombre}</dd>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-lg p-3">
                <CalendarDays className="size-5 text-brand-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xs uppercase tracking-wide text-content-muted">Fecha</dt>
                  <dd className="font-medium text-content-main">{status.fecha}</dd>
                </div>
              </div>
            </dl>
            <div className="mt-6 flex items-center justify-between rounded-lg bg-surface-base p-4">
              <span className="text-sm font-medium text-content-muted">Estado:</span>
              <span className="rounded-full border border-brand-primary/30 bg-brand-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-primary">
                {status.estado}
              </span>
            </div>
          </div>
        ) : (
          <div className="select-none" aria-hidden="true">
            <div className="mb-6 flex items-center gap-4 border-b border-separator pb-4">
              <div className="size-9 rounded-full skeleton" />
              <div className="space-y-2">
                <div className="h-5 w-32 rounded skeleton" />
                <div className="h-3 w-20 rounded skeleton" />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between rounded-lg bg-surface-base p-4">
              <span className="text-sm font-medium text-content-muted">Estado:</span>
              <span className="rounded-full bg-surface-section px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-content-muted">
                Pendiente
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
