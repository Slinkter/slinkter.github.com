// Cloud Functions corre en UTC: la zona se fija para mostrar la hora de Perú.
const OPTIONS = { timeZone: "America/Lima" };

const formatDateTime = (date) => date.toLocaleString("es-PE", OPTIONS);
const formatDate = (date) => date.toLocaleDateString("es-PE", OPTIONS);

module.exports = { formatDateTime, formatDate };
