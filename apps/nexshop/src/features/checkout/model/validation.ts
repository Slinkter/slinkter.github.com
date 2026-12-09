import { z } from "zod";

/**
 * Valida un número de tarjeta usando el algoritmo de Luhn (módulo 10).
 * Acepta espacios o guiones como separadores visuales, exige 13–19 dígitos
 * y rechaza secuencias compuestas únicamente de ceros.
 */
export function validateLuhn(cardNumber: string): boolean {
  const digits = cardNumber.replace(/[\s-]+/g, "");
  if (!/^\d{13,19}$/.test(digits)) {
    return false;
  }
  if (/^0+$/.test(digits)) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits.charAt(i));
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Valida una fecha de expiración `MM/YY` y verifica que sea el mes actual
 * o una fecha futura respecto a `referenceDate`.
 */
export function validateExpiryMMYY(
  rawExpiry: string,
  referenceDate: Date = new Date(),
): boolean {
  const trimmed = rawExpiry.trim();
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(trimmed);
  if (!match) {
    return false;
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth() + 1;

  if (year < currentYear) {
    return false;
  }
  if (year === currentYear && month < currentMonth) {
    return false;
  }
  return true;
}

/** Valida que el código de seguridad CVC tenga 3 o 4 dígitos numéricos. */
export function validateCvc(rawCvc: string): boolean {
  return /^\d{3,4}$/.test(rawCvc.trim());
}

/** Extrae únicamente los últimos 4 dígitos de una tarjeta para enmascaramiento. */
export function extractLast4(cardNumber: string): string {
  const digits = cardNumber.replace(/\D+/g, "");
  return digits.slice(-4);
}

/** Esquema Zod v4 completo del formulario de checkout simulado. */
export const checkoutFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(3, "Ingresa tu nombre completo (mínimo 3 caracteres)."),
    email: z
      .string()
      .trim()
      .email("Ingresa un correo electrónico válido."),
    address: z
      .string()
      .trim()
      .min(5, "Ingresa una dirección de entrega válida."),
    city: z.string().trim().min(2, "Ingresa tu ciudad."),
    postalCode: z
      .string()
      .trim()
      .min(3, "Ingresa un código postal válido.")
      .max(16, "El código postal es demasiado largo."),
    paymentMethod: z.enum(["card", "demo-transfer"]),
    cardHolder: z.string().trim().optional().default(""),
    cardNumber: z.string().trim().optional().default(""),
    cardExpiry: z.string().trim().optional().default(""),
    cardCvc: z.string().trim().optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod !== "card") {
      return;
    }

    if (data.cardHolder.trim().length < 3) {
      ctx.addIssue({
        code: "custom",
        path: ["cardHolder"],
        message: "Ingresa el nombre del titular de la tarjeta.",
      });
    }

    if (!validateLuhn(data.cardNumber)) {
      ctx.addIssue({
        code: "custom",
        path: ["cardNumber"],
        message: "El número de tarjeta no supera la validación Luhn.",
      });
    }

    if (!validateExpiryMMYY(data.cardExpiry)) {
      ctx.addIssue({
        code: "custom",
        path: ["cardExpiry"],
        message: "Usa formato MM/YY con una fecha vigente.",
      });
    }

    if (!validateCvc(data.cardCvc)) {
      ctx.addIssue({
        code: "custom",
        path: ["cardCvc"],
        message: "El código CVC debe tener 3 o 4 dígitos.",
      });
    }
  });

/** Valores del formulario de compra antes de validar. */
export type CheckoutFormValues = z.input<typeof checkoutFormSchema>;
/** Errores por campo; `form` agrupa los generales. */
export type CheckoutFieldErrors = Partial<
  Record<keyof CheckoutFormValues | "form", string>
>;
