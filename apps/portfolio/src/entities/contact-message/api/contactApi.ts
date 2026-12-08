import { API_URL, STATUS_URL } from "@/shared/config/env";
import type { ContactMessage, MessageStatus, SendResult } from "../model/types";

const REQUEST_TIMEOUT_MS = 15_000;

export const NETWORK_ERROR_MESSAGE =
  "No se pudo conectar con el servicio de contacto. Revisa tu conexión e inténtalo más tarde.";
export const TIMEOUT_ERROR_MESSAGE = "El servicio tardó demasiado en responder. Inténtalo nuevamente.";

interface ApiEnvelope<T> {
  readonly success: boolean;
  readonly message?: string;
  readonly data?: T;
}

/** fetch con tiempo límite; traduce fallos de red y de tiempo a mensajes comprensibles. */
async function requestWithTimeout(url: string, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(TIMEOUT_ERROR_MESSAGE, { cause: error });
    }
    throw new Error(NETWORK_ERROR_MESSAGE, { cause: error });
  } finally {
    clearTimeout(timer);
  }
}

/** Lee el JSON; si el servidor devuelve HTML o vacío, informa el código HTTP. */
async function readEnvelope<T>(response: Response): Promise<ApiEnvelope<T>> {
  try {
    return (await response.json()) as ApiEnvelope<T>;
  } catch (cause) {
    throw new Error(`Respuesta no válida del servidor (HTTP ${response.status}).`, { cause });
  }
}

/** Envía el formulario (POST sendContactEmail). */
export async function sendContactMessage(message: ContactMessage): Promise<SendResult> {
  const response = await requestWithTimeout(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
  });
  const body = await readEnvelope<SendResult>(response);
  if (!response.ok || !body.success || !body.data) {
    throw new Error(body.message ?? "No se pudo enviar el mensaje.");
  }
  return body.data;
}

/** Consulta el estado de un ticket (GET checkMessageStatus?id=). */
export async function getMessageStatus(id: string): Promise<MessageStatus> {
  const url = `${STATUS_URL}?id=${encodeURIComponent(id)}`;
  const response = await requestWithTimeout(url, { method: "GET" });
  const body = await readEnvelope<MessageStatus>(response);
  if (!response.ok || !body.success || !body.data) {
    throw new Error(body.message ?? "No se encontró el mensaje.");
  }
  return body.data;
}
