import { CheckCircle2 } from "lucide-react";
import { Button } from "@portfolio/ui";

export interface ContactSuccessProps {
  ticketId: string | null;
  onReset: () => void;
}

/** Confirmación tras enviar el formulario, con el código de seguimiento. */
export function ContactSuccess({ ticketId, onReset }: ContactSuccessProps) {
  return (
    <div className="flex flex-col items-center gap-4 px-4 py-8 text-center" role="status">
      <CheckCircle2 className="size-12 text-brand-primary" aria-hidden="true" />
      <h4 className="text-xl font-bold text-content-main">¡Mensaje enviado!</h4>
      <p className="text-content-muted">
        Solicitud recibida. Tu mensaje ha sido procesado. Guarda el código para consultar su estado.
      </p>
      {ticketId && (
        <div className="w-full rounded-lg border border-brand-primary/30 bg-brand-primary/10 p-4">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brand-primary">
            Código de seguimiento
          </span>
          <code className="font-mono text-2xl font-bold text-content-main">{ticketId}</code>
        </div>
      )}
      <Button variant="ghost" onClick={onReset}>
        Enviar otro mensaje
      </Button>
    </div>
  );
}
