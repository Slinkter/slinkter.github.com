// Validación de la solicitud de contacto. Sin dependencias externas.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Longitud máxima por campo; evita cargas abusivas. */
const LIMITS = {
    nombreCompleto: 100,
    email: 254, // máximo RFC 5321
    mensaje: 2000,
};

/**
 * Valida y normaliza el cuerpo de la petición de contacto.
 *
 * @param {unknown} body - Cuerpo JSON recibido.
 * @returns {{ ok: true, data: { nombreCompleto: string, email: string, mensaje: string } }
 *          | { ok: false, errors: string[] }}
 */
function validateContact(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { ok: false, errors: ["El cuerpo de la petición no es válido."] };
    }

    const nombreCompleto = typeof body.nombreCompleto === "string"
        ? body.nombreCompleto.trim()
        : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const mensaje = typeof body.mensaje === "string" ? body.mensaje.trim() : "";

    const errors = [];

    if (!nombreCompleto) {
        errors.push("El nombre es obligatorio.");
    } else if (nombreCompleto.length > LIMITS.nombreCompleto) {
        errors.push(`El nombre no puede superar ${LIMITS.nombreCompleto} caracteres.`);
    }

    if (!email) {
        errors.push("El correo es obligatorio.");
    } else if (email.length > LIMITS.email || !EMAIL_RE.test(email)) {
        errors.push("El correo no tiene un formato válido.");
    }

    if (!mensaje) {
        errors.push("El mensaje es obligatorio.");
    } else if (mensaje.length > LIMITS.mensaje) {
        errors.push(`El mensaje no puede superar ${LIMITS.mensaje} caracteres.`);
    }

    if (errors.length > 0) {
        return { ok: false, errors };
    }

    return { ok: true, data: { nombreCompleto, email, mensaje } };
}

module.exports = { validateContact, LIMITS };
