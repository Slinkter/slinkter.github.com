import { DEFAULT_API_URL, DEFAULT_STATUS_URL } from "./endpoints";

/** URL de sendContactEmail (POST del formulario). */
export const API_URL: string = import.meta.env.VITE_API_URL || DEFAULT_API_URL;

/** URL de checkMessageStatus (consulta de tickets). */
export const STATUS_URL: string = import.meta.env.VITE_STATUS_URL || DEFAULT_STATUS_URL;
