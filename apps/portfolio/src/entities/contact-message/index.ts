export type { ContactMessage, MessageStatus, SendResult } from "./model/types";
export {
  NETWORK_ERROR_MESSAGE,
  TIMEOUT_ERROR_MESSAGE,
  getMessageStatus,
  sendContactMessage,
} from "./api/contactApi";
