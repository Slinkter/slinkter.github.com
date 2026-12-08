const { randomInt } = require("node:crypto");

// Sin 0/O, 1/I/L: se confunden al leer o dictar el código.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const LENGTH = 6;

/** Código corto de seguimiento, p. ej. MSJ-7K3F9Q. */
const createTicketId = () =>
    `MSJ-${Array.from({ length: LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

/**
 * Acepta el código corto en minúsculas, con espacios o sin guion.
 * Los ID antiguos de Firestore distinguen mayúsculas y se devuelven igual.
 */
const normalizeTicketId = (value) => {
    const trimmed = value.trim();
    const match = /^msj[- ]?([a-z0-9]{6})$/i.exec(trimmed);
    return match ? `MSJ-${match[1].toUpperCase()}` : trimmed;
};

module.exports = { createTicketId, normalizeTicketId };
