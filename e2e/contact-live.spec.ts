import { expect, test } from "@playwright/test";

// Prueba en vivo: envía un correo real a través de las Cloud Functions de producción.
// Solo se ejecuta con LIVE_CONTACT=1. Sin esa variable queda marcada como skipped.
test.skip(process.env.LIVE_CONTACT !== "1", "Prueba en vivo: envía un correo real");

const LIVE_EMAIL = process.env.LIVE_CONTACT_EMAIL ?? "prueba@example.com";

test("Envío real del formulario de contacto y rastreo del ticket", async ({ page }) => {
  const stamp = new Date().toISOString();
  const nombre = `Prueba E2E en vivo ${stamp}`;
  const mensaje = `Mensaje de prueba en vivo enviado el ${stamp}`;

  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();

  await page.getByLabel("Nombre Completo", { exact: true }).fill(nombre);
  await page.getByLabel("Correo Electrónico", { exact: true }).fill(LIVE_EMAIL);
  await page.getByLabel("Mensaje", { exact: true }).fill(mensaje);

  // Espera la respuesta real de la función de envío antes de comprobar la UI.
  const sendResponse = page.waitForResponse(
    (response) => response.request().method() === "POST" && response.url().startsWith("https://"),
  );
  await page.getByRole("button", { name: "Enviar mensaje", exact: true }).click();
  const response = await sendResponse;
  expect(response.ok()).toBe(true);

  await expect(page.getByText("¡Mensaje enviado!", { exact: true })).toBeVisible();

  const ticket = (await page.locator("code").first().textContent())?.trim() ?? "";
  expect(ticket).not.toBe("");

  // Rastrear el ticket recién creado con el rastreador de la misma portada.
  const trackerHeading = page.getByRole("heading", { name: /Rastrea tu Mensaje/i });
  await trackerHeading.scrollIntoViewIfNeeded();
  await page.getByLabel("Código de ticket", { exact: true }).fill(ticket);
  await page.getByRole("button", { name: "Rastrear", exact: true }).click();

  await expect(page.getByText("Ticket encontrado", { exact: true })).toBeVisible();
});
