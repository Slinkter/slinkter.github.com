/** Datos que envía el formulario de contacto. */
export interface ContactMessage {
  readonly nombreCompleto: string;
  readonly email: string;
  readonly mensaje: string;
}

/** Resultado del envío; `id` es nulo si no se pudo guardar el ticket. */
export interface SendResult {
  readonly id: string | null;
  readonly emailStatus: string;
  readonly confirmationStatus: string;
}

/** Estado público de un mensaje, sin correo ni contenido. */
export interface MessageStatus {
  readonly id: string;
  readonly estado: string;
  readonly fecha: string;
  readonly nombre: string;
}
