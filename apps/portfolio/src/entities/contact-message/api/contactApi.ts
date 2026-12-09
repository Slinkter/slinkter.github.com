import { z } from "zod";
import { API_URL, STATUS_URL } from "@/shared/config";
import type { ContactMessage, MessageStatus, SendResult } from "../model/types";

const REQUEST_TIMEOUT_MS = 15_000;

/** Mensaje para el usuario cuando no hay conexión con el servicio. */
export const NETWORK_ERROR_MESSAGE =
  "No se pudo conectar con el servicio de contacto. Revisa tu conexión e inténtalo más tarde.";
/** Mensaje para el usuario cuando el servicio no responde a tiempo. */
export const TIMEOUT_ERROR_MESSAGE = "El servicio tardó demasiado en responder. Inténtalo nuevamente.";

const sendResultSchema = z.object({
  id: z.string().nullable(),
  emailStatus: z.string().default(""),
  confirmationStatus: z.string().default(""),
});

const messageStatusSchema = z.object({
  id: z.string(),
  estado: z.string(),
  fecha: z.string(),
  nombre: z.string(),
});

function createEnvelopeSchema<T extends z.ZodType>(dataSchema: T) {
  return z.object({
    success: z.boolean(),
    message: z.string().optional(),
    data: dataSchema.optional(),
  });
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

/** Lee y valida el JSON; si el servidor devuelve HTML, vacío o esquema inválido, informa el código HTTP. */
async function readEnvelope<T extends z.ZodType>(
  response: Response,
  dataSchema: T,
): Promise<z.infer<ReturnType<typeof createEnvelopeSchema<T>>>> {
  let raw: unknown;
  try {
    raw = await response.json();
  } catch (cause) {
    throw new Error(`Respuesta no válida del servidor (HTTP ${response.status}).`, { cause });
  }
  const parsed = createEnvelopeSchema(dataSchema).safeParse(raw);
  if (!parsed.success) {
    throw new Error(`Respuesta no válida del servidor (HTTP ${response.status}).`);
  }
  return parsed.data;
}

/** Envía el formulario (POST sendContactEmail). */
export async function sendContactMessage(message: ContactMessage): Promise<SendResult> {
  const response = await requestWithTimeout(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
  });
  const body = await readEnvelope(response, sendResultSchema);
  if (!response.ok || !body.success || !body.data) {
    throw new Error(body.message ?? "No se pudo enviar el mensaje.");
  }
  return body.data;
}

/** Consulta el estado de un ticket (GET checkMessageStatus?id=). */
export async function getMessageStatus(id: string): Promise<MessageStatus> {
  const url = `${STATUS_URL}?id=${encodeURIComponent(id)}`;
  const response = await requestWithTimeout(url, { method: "GET" });
  const body = await readEnvelope(response, messageStatusSchema);
  if (!response.ok || !body.success || !body.data) {
    throw new Error(body.message ?? "No se encontró el mensaje.");
  }
  return body.data;
}
