import { useCallback, useState } from "react";
import { sendContactMessage, type ContactMessage } from "@/entities/contact-message";

type SubmitStatus = "idle" | "sending" | "success" | "error";

/** Estado del envío del formulario de contacto. */
export function useContactForm() {
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);

  /** Envía el mensaje. Devuelve true si el servidor lo aceptó. */
  const submit = useCallback(async (message: ContactMessage): Promise<boolean> => {
    setStatus("sending");
    setError(null);
    setTicketId(null);
    try {
      const result = await sendContactMessage(message);
      setTicketId(result.id);
      setStatus("success");
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo enviar el mensaje.");
      setStatus("error");
      return false;
    }
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
    setTicketId(null);
  }, []);

  return {
    isLoading: status === "sending",
    isSuccess: status === "success",
    error,
    ticketId,
    submit,
    reset,
  };
}
