const { Resend } = require("resend");
const { FieldValue } = require("firebase-admin/firestore");
const { createTicketId } = require("./ticket");
const { formatDateTime } = require("./dates");

// Destinatario del aviso. Se puede sobrescribir con la variable ADMIN_EMAIL.
const DEFAULT_ADMIN_EMAIL = "luis.j.cueva@gmail.com";
// Remitente por defecto. Con onboarding@resend.dev Resend solo entrega al
// dueño de la cuenta. Para enviar a otros destinatarios, usa MAIL_FROM con un
// dominio verificado en Resend.
const DEFAULT_MAIL_FROM = "Portafolio Contact <onboarding@resend.dev>";

/** Error con mensaje seguro para el cliente y código HTTP sugerido. */
class ServiceError extends Error {
    constructor(publicMessage, status = 500) {
        super(publicMessage);
        this.name = "ServiceError";
        this.publicMessage = publicMessage;
        this.status = status;
    }
}

/** Escapa caracteres HTML para evitar inyección en los correos. */
const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[ch]);

// --- Plantillas HTML ---

const createAdminEmailHtml = (data, ticketId) => `
  <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
    <h2 style="color: #2563eb;">Nuevo Mensaje de Contacto</h2>
    <p>Has recibido un mensaje a través de tu portafolio web.</p>
    <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
    <ul>
      <li><strong>Ticket:</strong> ${escapeHtml(ticketId)}</li>
      <li><strong>Nombre:</strong> ${escapeHtml(data.nombreCompleto)}</li>
      <li><strong>Email:</strong> <a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a></li>
      <li><strong>Fecha:</strong> ${escapeHtml(formatDateTime(new Date()))}</li>
    </ul>
    <h3>Mensaje:</h3>
    <div style="background-color: #f9fafb; padding: 15px; border-radius: 6px; border-left: 4px solid #2563eb;">
      <p style="white-space: pre-wrap;">${escapeHtml(data.mensaje)}</p>
    </div>
  </div>
`;

const createSenderEmailHtml = (data, ticketId) => `
  <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
    <h2 style="color: #2563eb;">Gracias por escribirme, ${escapeHtml(data.nombreCompleto)}</h2>
    <p>He recibido tu mensaje correctamente. Te responderé lo antes posible.</p>
    <p><strong>Número de ticket:</strong> ${escapeHtml(ticketId)}</p>
  </div>
`;

// --- Lógica Principal ---

/** Reserva un código libre. Si Firestore no responde, el aviso se envía igual. */
async function reserveTicket(collection) {
    let docRef = collection.doc(createTicketId());
    try {
        for (let attempt = 0; attempt < 5 && (await docRef.get()).exists; attempt += 1) {
            docRef = collection.doc(createTicketId());
        }
    } catch (error) {
        console.error("No se pudo comprobar el código de ticket:", error);
    }
    return docRef;
}

/**
 * Envía el aviso al dueño, guarda el registro y, si está activado, envía la
 * confirmación al remitente.
 *
 * @param {{ nombreCompleto: string, email: string, mensaje: string }} contactData
 *        Datos ya validados.
 * @param {import("firebase-admin")} admin
 * @returns {Promise<{ id: string|null, emailStatus: string, confirmationStatus: string }>}
 * @throws {ServiceError} Si no se pudo enviar el aviso al dueño.
 */
async function sendEmailLogic(contactData, admin) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        throw new ServiceError("El servicio de correo no está configurado.", 500);
    }

    const resend = new Resend(apiKey);
    const db = admin.firestore();
    const mailFrom = process.env.MAIL_FROM || DEFAULT_MAIL_FROM;
    const adminEmail = process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL;

    // 1. Reservar el ID antes de enviar, para incluirlo en el correo.
    const docRef = await reserveTicket(db.collection("mensajes_contacto"));
    const ticketId = docRef.id;

    // 2. Aviso al dueño. replyTo permite responder directamente al remitente.
    const { data, error } = await resend.emails.send({
        from: mailFrom,
        to: adminEmail,
        replyTo: contactData.email,
        subject: `Nuevo mensaje de ${contactData.nombreCompleto}`,
        html: createAdminEmailHtml(contactData, ticketId),
    });

    if (error) {
        console.error("Error enviando aviso al admin:", error);
        throw new ServiceError(
            "No se pudo enviar tu mensaje en este momento. Inténtalo más tarde.",
            502
        );
    }

    // 3. Registro para el seguimiento del ticket.
    let savedId = ticketId;
    try {
        await docRef.create({
            ...contactData,
            id: ticketId,
            timestamp: FieldValue.serverTimestamp(),
            estado: "Recibido",
            emailId: data?.id || null,
        });
    } catch (firestoreError) {
        console.error("Error guardando en Firestore:", firestoreError);
        savedId = null;
    }

    // 4. Confirmación al remitente. Desactivada por defecto: requiere un
    //    dominio verificado en MAIL_FROM. Un fallo aquí no invalida el envío.
    let confirmationStatus = "disabled";
    if (process.env.SEND_CONFIRMATION === "true") {
        try {
            const confirmation = await resend.emails.send({
                from: mailFrom,
                to: contactData.email,
                subject: "Recibí tu mensaje",
                html: createSenderEmailHtml(contactData, ticketId),
            });
            confirmationStatus = confirmation.error ? "failed" : "sent";
            if (confirmation.error) {
                console.error("Error enviando confirmación:", confirmation.error);
            }
        } catch (confirmationError) {
            console.error("Excepción enviando confirmación:", confirmationError);
            confirmationStatus = "failed";
        }
    }

    return {
        id: savedId,
        emailStatus: "sent_to_admin",
        confirmationStatus,
    };
}

module.exports = { sendEmailLogic, ServiceError, escapeHtml };
