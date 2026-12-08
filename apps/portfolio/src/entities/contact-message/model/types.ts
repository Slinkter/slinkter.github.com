export interface ContactMessage {
  readonly nombreCompleto: string;
  readonly email: string;
  readonly mensaje: string;
}

export interface SendResult {
  readonly id: string | null;
  readonly emailStatus: string;
  readonly confirmationStatus: string;
}

export interface MessageStatus {
  readonly id: string;
  readonly estado: string;
  readonly fecha: string;
  readonly nombre: string;
}
