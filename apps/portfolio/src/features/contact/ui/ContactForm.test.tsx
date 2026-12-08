import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { sendContactMessage } from "@/entities/contact-message";
import { ContactForm } from "./ContactForm";

vi.mock("@/entities/contact-message", () => ({
  sendContactMessage: vi.fn(),
}));

const sendMock = vi.mocked(sendContactMessage);

const SUCCESS_RESULT = {
  id: "TICKET-1",
  emailStatus: "sent_to_admin",
  confirmationStatus: "disabled",
} as const;

async function fillForm(user: ReturnType<typeof userEvent.setup>, values = {
  nombre: "Ana Pérez",
  email: "ana@ejemplo.com",
  mensaje: "Hola, quiero cotizar un proyecto.",
}) {
  await user.type(screen.getByLabelText("Nombre Completo"), values.nombre);
  await user.type(screen.getByLabelText("Correo Electrónico"), values.email);
  await user.type(screen.getByLabelText("Mensaje"), values.mensaje);
}

describe("ContactForm", () => {
  beforeEach(() => {
    sendMock.mockReset();
  });

  it("renderiza los campos Nombre Completo, Correo Electrónico y Mensaje", () => {
    render(<ContactForm />);

    expect(screen.getByLabelText("Nombre Completo")).toBeInTheDocument();
    expect(screen.getByLabelText("Correo Electrónico")).toBeInTheDocument();
    expect(screen.getByLabelText("Mensaje")).toBeInTheDocument();
  });

  it("envía los valores recortados (trim) a sendContactMessage", async () => {
    const user = userEvent.setup();
    sendMock.mockResolvedValue(SUCCESS_RESULT);
    render(<ContactForm />);

    await user.type(screen.getByLabelText("Nombre Completo"), "  Ana Pérez  ");
    await user.type(screen.getByLabelText("Correo Electrónico"), "  ana@ejemplo.com ");
    await user.type(screen.getByLabelText("Mensaje"), "  Hola, quiero cotizar.  ");
    await user.click(screen.getByRole("button", { name: /Enviar mensaje/ }));

    await waitFor(() => expect(sendMock).toHaveBeenCalledTimes(1));
    expect(sendMock).toHaveBeenCalledWith({
      nombreCompleto: "Ana Pérez",
      email: "ana@ejemplo.com",
      mensaje: "Hola, quiero cotizar.",
    });
  });

  it("muestra el error en role=alert y conserva los valores si el envío falla", async () => {
    const user = userEvent.setup();
    sendMock.mockRejectedValue(new Error("Servicio caído"));
    render(<ContactForm />);

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: /Enviar mensaje/ }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Servicio caído");
    expect(screen.getByLabelText("Nombre Completo")).toHaveValue("Ana Pérez");
    expect(screen.getByLabelText("Correo Electrónico")).toHaveValue("ana@ejemplo.com");
    expect(screen.getByLabelText("Mensaje")).toHaveValue("Hola, quiero cotizar un proyecto.");
  });

  it("muestra la confirmación con el código de seguimiento tras un envío exitoso", async () => {
    const user = userEvent.setup();
    sendMock.mockResolvedValue(SUCCESS_RESULT);
    render(<ContactForm />);

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: /Enviar mensaje/ }));

    expect(await screen.findByText("¡Mensaje enviado!")).toBeInTheDocument();
    expect(screen.getByText("TICKET-1")).toBeInTheDocument();
  });

  it("el botón 'Enviar otro mensaje' vuelve al formulario", async () => {
    const user = userEvent.setup();
    sendMock.mockResolvedValue(SUCCESS_RESULT);
    render(<ContactForm />);

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: /Enviar mensaje/ }));
    await user.click(await screen.findByRole("button", { name: "Enviar otro mensaje" }));

    expect(screen.getByLabelText("Nombre Completo")).toBeInTheDocument();
    expect(screen.queryByText("¡Mensaje enviado!")).not.toBeInTheDocument();
  });

  it("mientras envía muestra 'Procesando' en role=status y deshabilita los campos", async () => {
    const user = userEvent.setup();
    let resolveSend: (value: typeof SUCCESS_RESULT) => void = () => undefined;
    sendMock.mockReturnValue(
      new Promise<typeof SUCCESS_RESULT>((resolve) => {
        resolveSend = resolve;
      }),
    );
    render(<ContactForm />);

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: /Enviar mensaje/ }));

    expect(await screen.findByRole("status")).toHaveTextContent("Procesando");
    expect(screen.getByLabelText("Nombre Completo")).toBeDisabled();
    expect(screen.getByLabelText("Correo Electrónico")).toBeDisabled();
    expect(screen.getByLabelText("Mensaje")).toBeDisabled();

    resolveSend(SUCCESS_RESULT);
    expect(await screen.findByText("¡Mensaje enviado!")).toBeInTheDocument();
  });
});
