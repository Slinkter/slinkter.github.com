import { afterEach, describe, expect, it, vi } from "vitest";
import { STATUS_URL } from "@/shared/config/env";
import type { ContactMessage } from "../model/types";
import {
  NETWORK_ERROR_MESSAGE,
  TIMEOUT_ERROR_MESSAGE,
  getMessageStatus,
  sendContactMessage,
} from "./contactApi";

const message: ContactMessage = {
  nombreCompleto: "Ana Pérez",
  email: "ana@example.com",
  mensaje: "Hola, me gustaría contactarte.",
};

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function stubFetch(impl: (url: string, init?: RequestInit) => Promise<Response>) {
  const fetchMock = vi.fn(impl);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("sendContactMessage", () => {
  it("devuelve data cuando la respuesta es 200 con success true", async () => {
    const data = { id: "T1", emailStatus: "sent_to_admin", confirmationStatus: "disabled" };
    const fetchMock = stubFetch(async () => jsonResponse({ success: true, data }, 200));

    await expect(sendContactMessage(message)).resolves.toEqual(data);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual(message);
  });

  it("lanza el mensaje del servidor cuando la respuesta es 400", async () => {
    stubFetch(async () =>
      jsonResponse({ success: false, message: "El correo no es válido." }, 400),
    );

    await expect(sendContactMessage(message)).rejects.toThrow("El correo no es válido.");
  });

  it("lanza NETWORK_ERROR_MESSAGE cuando fetch rechaza con TypeError", async () => {
    stubFetch(async () => {
      throw new TypeError("Failed to fetch");
    });

    await expect(sendContactMessage(message)).rejects.toThrow(NETWORK_ERROR_MESSAGE);
  });

  it("informa el código HTTP cuando la respuesta no es JSON válido", async () => {
    stubFetch(
      async () =>
        new Response("<html><body>Bad Gateway</body></html>", {
          status: 502,
          headers: { "Content-Type": "text/html" },
        }),
    );

    await expect(sendContactMessage(message)).rejects.toThrow("HTTP 502");
  });
});

describe("getMessageStatus", () => {
  it("devuelve data y codifica el id en la URL", async () => {
    const data = { id: "ID 1/2", estado: "recibido", fecha: "2026-12-08", nombre: "Ana" };
    const fetchMock = stubFetch(async () => jsonResponse({ success: true, data }, 200));

    await expect(getMessageStatus("ID 1/2")).resolves.toEqual(data);

    const url = String(fetchMock.mock.calls[0]?.[0]);
    expect(url).toContain("?id=");
    expect(url).toBe(`${STATUS_URL}?id=ID%201%2F2`);
  });

  it("lanza el mensaje del servidor cuando la respuesta es 404", async () => {
    stubFetch(async () =>
      jsonResponse({ success: false, message: "Mensaje no encontrado." }, 404),
    );

    await expect(getMessageStatus("X")).rejects.toThrow("Mensaje no encontrado.");
  });
});

describe("timeout de sendContactMessage", () => {
  it("aborta a los 15 s y lanza TIMEOUT_ERROR_MESSAGE", async () => {
    vi.useFakeTimers();
    stubFetch(
      (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("The operation was aborted.", "AbortError"));
          });
        }),
    );

    const pending = sendContactMessage(message);
    const assertion = expect(pending).rejects.toThrow(TIMEOUT_ERROR_MESSAGE);
    vi.advanceTimersByTime(15_000);

    await assertion;
  });
});
