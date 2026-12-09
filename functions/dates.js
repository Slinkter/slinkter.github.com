// Cloud Functions corre en UTC: la zona se fija para mostrar la hora de Perú.
const OPTIONS = { timeZone: "America/Lima" };

/** Fecha y hora en formato peruano y hora de Lima. */
const formatDateTime = (date) => date.toLocaleString("es-PE", OPTIONS);
/** Solo la fecha, en formato peruano y hora de Lima. */
const formatDate = (date) => date.toLocaleDateString("es-PE", OPTIONS);

module.exports = { formatDateTime, formatDate };
