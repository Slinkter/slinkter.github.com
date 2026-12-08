import { useState, type ChangeEvent, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Button, Input, TextArea } from "@portfolio/ui";
import { useContactForm } from "../model/useContactForm";
import { ContactSuccess } from "./ContactSuccess";

/**
 * Formulario de contacto con estados de envío, error y éxito.
 * Si el envío falla, los datos escritos se conservan.
 */
export function ContactForm() {
  const { isLoading, isSuccess, error, ticketId, submit, reset } = useContactForm();
  const [values, setValues] = useState({ nombreCompleto: "", email: "", mensaje: "" });

  const handleChange = (field: keyof typeof values) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;
    const sent = await submit({
      nombreCompleto: values.nombreCompleto.trim(),
      email: values.email.trim(),
      mensaje: values.mensaje.trim(),
    });
    if (sent) setValues({ nombreCompleto: "", email: "", mensaje: "" });
  };

  if (isSuccess) {
    return <ContactSuccess ticketId={ticketId} onReset={reset} />;
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg bg-danger/10 p-3 text-sm text-danger-content"
        >
          <span>{error}</span>
        </div>
      )}

      <Input
        id="name"
        name="nombreCompleto"
        label="Nombre Completo"
        autoComplete="name"
        placeholder="Ej. Juan Pérez"
        value={values.nombreCompleto}
        onChange={handleChange("nombreCompleto")}
        required
        disabled={isLoading}
      />

      <Input
        id="email"
        name="email"
        type="email"
        label="Correo Electrónico"
        autoComplete="email"
        placeholder="juan@ejemplo.com"
        value={values.email}
        onChange={handleChange("email")}
        required
        disabled={isLoading}
      />

      <TextArea
        id="message"
        name="mensaje"
        label="Mensaje"
        rows={4}
        placeholder="Cuéntame sobre tu proyecto..."
        value={values.mensaje}
        onChange={handleChange("mensaje")}
        required
        disabled={isLoading}
      />

      <Button type="submit" isLoading={isLoading} icon={Send} className="mt-2 self-start">
        Enviar mensaje
      </Button>
    </form>
  );
}
