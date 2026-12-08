import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getMessageStatus } from "@/entities/contact-message";
import { MessageTracker } from "./MessageTracker";

vi.mock("@/entities/contact-message", () => ({
  getMessageStatus: vi.fn(),
}));

const statusMock = vi.mocked(getMessageStatus);

const SUCCESS_RESULT = {
  id: "ABC-1",
  estado: "Recibido",
  fecha: "08/12/2026",
  nombre: "Ana",
} as const;

describe("MessageTracker", () => {
  beforeEach(() => {
    statusMock.mockReset();
  });

  it("renderiza el campo 'Código de ticket', el botón 'Rastrear' y muestra 'Pendiente' sin búsqueda", () => {
    render(<MessageTracker />);

    expect(screen.getByLabelText("Código de ticket")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rastrear" })).toBeInTheDocument();
    expect(screen.getByText("Pendiente")).toBeInTheDocument();
    expect(statusMock).not.toHaveBeenCalled();
  });

  it("busca el código recortado (trim) y muestra nombre, fecha y estado en role=status", async () => {
    const user = userEvent.setup();
    statusMock.mockResolvedValueOnce(SUCCESS_RESULT);
    render(<MessageTracker />);

    await user.type(screen.getByLabelText("Código de ticket"), "  ABC-1  ");
    await user.click(screen.getByRole("button", { name: "Rastrear" }));

    expect(statusMock).toHaveBeenCalledTimes(1);
    expect(statusMock).toHaveBeenCalledWith("ABC-1");

    const result = await screen.findByRole("status");
    expect(within(result).getByText("Ana")).toBeInTheDocument();
    expect(within(result).getByText("08/12/2026")).toBeInTheDocument();
    expect(within(result).getByText("Recibido")).toBeInTheDocument();
    expect(screen.queryByText("Pendiente")).not.toBeInTheDocument();
  });

  it("muestra role=alert con el mensaje del Error cuando la búsqueda falla", async () => {
    const user = userEvent.setup();
    statusMock.mockRejectedValueOnce(new Error("No se encontró el mensaje."));
    render(<MessageTracker />);

    await user.type(screen.getByLabelText("Código de ticket"), "XYZ-9");
    await user.click(screen.getByRole("button", { name: "Rastrear" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("No se encontró el mensaje.");
  });

  it("usa el mensaje de fallback cuando lo rechazado no es un Error", async () => {
    const user = userEvent.setup();
    statusMock.mockRejectedValueOnce("fallo desconocido");
    render(<MessageTracker />);

    await user.type(screen.getByLabelText("Código de ticket"), "XYZ-9");
    await user.click(screen.getByRole("button", { name: "Rastrear" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("No se encontró el mensaje.");
  });

  it("mientras busca muestra 'Procesando' en role=status dentro del botón", async () => {
    const user = userEvent.setup();
    let resolve!: (value: typeof SUCCESS_RESULT) => void;
    statusMock.mockReturnValueOnce(
      new Promise((res) => {
        resolve = res;
      }),
    );
    render(<MessageTracker />);

    await user.type(screen.getByLabelText("Código de ticket"), "ABC-1");
    await user.click(screen.getByRole("button", { name: /Rastrear/ }));

    const button = screen.getByRole("button", { name: /Procesando/ });
    expect(within(button).getByRole("status")).toHaveTextContent("Procesando");

    resolve(SUCCESS_RESULT);
    expect(await screen.findByText("Ana")).toBeInTheDocument();
  });
});
