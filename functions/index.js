const { onRequest } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const cors = require("cors");
const admin = require("firebase-admin");

const { sendEmailLogic, ServiceError } = require("./emailSender");
const { validateContact } = require("./validation");
const { normalizeTicketId } = require("./ticket");
const { formatDate } = require("./dates");

// Inicializar Firebase Admin una sola vez
admin.initializeApp();

const REGION = "us-central1";

// Orígenes autorizados a llamar al backend (portada en producción y entorno local).
const ALLOWED_ORIGINS = new Set([
    "https://slinkter.github.io",
    "http://localhost:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]);

// Si el origen no está permitido, cors no añade cabeceras y el navegador bloquea la respuesta.
const corsHandler = cors({
    origin: (origin, callback) => {
        // Sin cabecera Origin (curl, health checks) no hay contexto de navegador.
        callback(null, !origin || ALLOWED_ORIGINS.has(origin));
    },
    methods: ["GET", "POST", "OPTIONS"],
});

const sendJson = (response, status, body) => response.status(status).json(body);

/**
 * POST: valida el contacto y envía el correo.
 * Responde 400, 405 o 5xx con un mensaje seguro para el cliente.
 */
exports.sendContactEmail = onRequest(
    {
        region: REGION,
        timeoutSeconds: 60,
        memory: "256MiB",
        secrets: ["RESEND_API_KEY"],
        invoker: "public",
    },
    (request, response) => {
        corsHandler(request, response, async () => {
            if (request.method !== "POST") {
                return sendJson(response, 405, {
                    success: false,
                    message: "Método no permitido. Usa POST.",
                });
            }

            const validation = validateContact(request.body);
            if (!validation.ok) {
                return sendJson(response, 400, {
                    success: false,
                    message: validation.errors.join(" "),
                });
            }

            try {
                const result = await sendEmailLogic(validation.data, admin);

                logger.info("Mensaje de contacto procesado", {
                    id: result.id,
                    emailStatus: result.emailStatus,
                    confirmationStatus: result.confirmationStatus,
                });

                return sendJson(response, 200, {
                    success: true,
                    message: "Mensaje enviado correctamente",
                    data: result,
                });
            } catch (error) {
                if (error instanceof ServiceError) {
                    logger.error("Error controlado en sendContactEmail", error);
                    return sendJson(response, error.status, {
                        success: false,
                        message: error.publicMessage,
                    });
                }

                logger.error("Error inesperado en sendContactEmail", error);
                return sendJson(response, 500, {
                    success: false,
                    message: "Error interno del servidor.",
                });
            }
        });
    }
);

const TICKET_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * GET `?id=`: devuelve el estado de un ticket.
 * No expone el correo ni el mensaje porque el endpoint es público.
 */
exports.checkMessageStatus = onRequest(
    {
        region: REGION,
        timeoutSeconds: 30,
        memory: "256MiB",
        invoker: "public",
    },
    (request, response) => {
        corsHandler(request, response, async () => {
            if (request.method !== "GET") {
                return sendJson(response, 405, {
                    success: false,
                    message: "Método no permitido. Usa GET.",
                });
            }

            const id =
                typeof request.query.id === "string"
                    ? normalizeTicketId(request.query.id)
                    : request.query.id;

            if (typeof id !== "string" || !TICKET_ID_RE.test(id)) {
                return sendJson(response, 400, {
                    success: false,
                    message: "El número de ticket no es válido.",
                });
            }

            try {
                const docSnap = await admin
                    .firestore()
                    .collection("mensajes_contacto")
                    .doc(id)
                    .get();

                if (!docSnap.exists) {
                    return sendJson(response, 404, {
                        success: false,
                        message: "Mensaje no encontrado.",
                    });
                }

                const data = docSnap.data();

                // Solo datos seguros: sin correo ni mensaje.
                return sendJson(response, 200, {
                    success: true,
                    data: {
                        id: docSnap.id,
                        estado: data.estado || "Recibido",
                        fecha: data.timestamp
                            ? formatDate(data.timestamp.toDate())
                            : "Desconocida",
                        nombre: data.nombreCompleto,
                    },
                });
            } catch (error) {
                logger.error("Error consultando estado:", error);
                return sendJson(response, 500, {
                    success: false,
                    message: "Error interno al consultar estado.",
                });
            }
        });
    }
);
