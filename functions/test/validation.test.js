// Pruebas unitarias de validation.js y de las utilidades de emailSender.js.
// Ejecutar: node --test functions/test/*.test.js
"use strict";

const { describe, it, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");

const { validateContact, LIMITS } = require("../validation.js");
const { sendEmailLogic, ServiceError, escapeHtml } = require("../emailSender.js");

const validBody = () => ({
    nombreCompleto: "Ana Pérez",
    email: "ana@example.com",
    mensaje: "Hola, me interesa el proyecto.",
});

describe("validateContact", () => {
    it("acepta datos válidos y recorta espacios", () => {
        const result = validateContact({
            nombreCompleto: "   Ana Pérez  ",
            email: "\tana@example.com \n",
            mensaje: "  Hola  ",
        });

        assert.deepEqual(result, {
            ok: true,
            data: {
                nombreCompleto: "Ana Pérez",
                email: "ana@example.com",
                mensaje: "Hola",
            },
        });
    });

    it("rechaza cuerpo null, undefined, arreglo y primitivos", () => {
        for (const body of [null, undefined, [], [validBody()], "texto", 42]) {
            const result = validateContact(body);
            assert.equal(result.ok, false);
            assert.deepEqual(result.errors, ["El cuerpo de la petición no es válido."]);
        }
    });

    it("devuelve un error por cada campo vacío (3 errores)", () => {
        const result = validateContact({ nombreCompleto: "", email: "   ", mensaje: "" });

        assert.equal(result.ok, false);
        assert.equal(result.errors.length, 3);
        assert.deepEqual(result.errors, [
            "El nombre es obligatorio.",
            "El correo es obligatorio.",
            "El mensaje es obligatorio.",
        ]);
    });

    it("rechaza un correo con formato inválido", () => {
        for (const email of ["sin-arroba", "a@b", "a b@example.com", "a@@example.com"]) {
            const result = validateContact({ ...validBody(), email });
            assert.equal(result.ok, false, `debería rechazar ${email}`);
            assert.deepEqual(result.errors, ["El correo no tiene un formato válido."]);
        }
    });

    it("rechaza nombre que supera LIMITS.nombreCompleto", () => {
        const result = validateContact({
            ...validBody(),
            nombreCompleto: "a".repeat(LIMITS.nombreCompleto + 1),
        });

        assert.equal(result.ok, false);
        assert.deepEqual(result.errors, [
            `El nombre no puede superar ${LIMITS.nombreCompleto} caracteres.`,
        ]);
    });

    it("acepta nombre exactamente en el límite", () => {
        const result = validateContact({
            ...validBody(),
            nombreCompleto: "a".repeat(LIMITS.nombreCompleto),
        });
        assert.equal(result.ok, true);
    });

    it("rechaza correo que supera LIMITS.email aunque el formato sea correcto", () => {
        const email = `${"a".repeat(LIMITS.email - 4)}@b.co`;
        assert.ok(email.length > LIMITS.email);

        const result = validateContact({ ...validBody(), email });

        assert.equal(result.ok, false);
        assert.deepEqual(result.errors, ["El correo no tiene un formato válido."]);
    });

    it("rechaza mensaje que supera LIMITS.mensaje", () => {
        const result = validateContact({
            ...validBody(),
            mensaje: "m".repeat(LIMITS.mensaje + 1),
        });

        assert.equal(result.ok, false);
        assert.deepEqual(result.errors, [
            `El mensaje no puede superar ${LIMITS.mensaje} caracteres.`,
        ]);
    });

    it("descarta campos extra y devuelve solo los tres campos conocidos", () => {
        const result = validateContact({
            ...validBody(),
            rol: "admin",
            telefono: "123",
        });

        assert.equal(result.ok, true);
        assert.deepEqual(Object.keys(result.data).sort(), ["email", "mensaje", "nombreCompleto"]);
        assert.equal("rol" in result.data, false);
        assert.equal("telefono" in result.data, false);
    });

    it("trata como vacíos los campos que no son string", () => {
        const result = validateContact({ nombreCompleto: 123, email: null, mensaje: {} });

        assert.equal(result.ok, false);
        assert.equal(result.errors.length, 3);
        assert.deepEqual(result.errors, [
            "El nombre es obligatorio.",
            "El correo es obligatorio.",
            "El mensaje es obligatorio.",
        ]);
    });

    it("trata como vacíos arreglos como valor de campo", () => {
        const result = validateContact({ nombreCompleto: ["Ana"], email: ["ana@example.com"], mensaje: ["hola"] });

        assert.equal(result.ok, false);
        assert.equal(result.errors.length, 3);
    });
});

describe("escapeHtml", () => {
    it("escapa <, >, & y comillas simples y dobles", () => {
        assert.equal(escapeHtml("<"), "&lt;");
        assert.equal(escapeHtml(">"), "&gt;");
        assert.equal(escapeHtml("&"), "&amp;");
        assert.equal(escapeHtml('"'), "&quot;");
        assert.equal(escapeHtml("'"), "&#39;");
    });

    it("escapa una cadena mixta sin alterar el resto del texto", () => {
        assert.equal(
            escapeHtml(`<a href="x">'&'</a>`),
            "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;"
        );
    });

    it("convierte no-strings a texto antes de escapar", () => {
        assert.equal(escapeHtml(42), "42");
        assert.equal(escapeHtml(null), "null");
    });
});

describe("ServiceError", () => {
    it("conserva publicMessage, status y name", () => {
        const err = new ServiceError("Mensaje público", 502);

        assert.ok(err instanceof Error);
        assert.ok(err instanceof ServiceError);
        assert.equal(err.name, "ServiceError");
        assert.equal(err.message, "Mensaje público");
        assert.equal(err.publicMessage, "Mensaje público");
        assert.equal(err.status, 502);
    });

    it("usa status 500 por defecto", () => {
        const err = new ServiceError("Otro mensaje");
        assert.equal(err.status, 500);
        assert.equal(err.publicMessage, "Otro mensaje");
    });
});

describe("sendEmailLogic", () => {
    let savedKey;

    beforeEach(() => {
        savedKey = process.env.RESEND_API_KEY;
        delete process.env.RESEND_API_KEY;
    });

    afterEach(() => {
        if (savedKey === undefined) {
            delete process.env.RESEND_API_KEY;
        } else {
            process.env.RESEND_API_KEY = savedKey;
        }
    });

    it("sin RESEND_API_KEY rechaza con ServiceError 500 sin tocar Firestore ni la red", async () => {
        // Un admin que lanza si se usa: cualquier acceso a Firestore haría fallar la prueba.
        const admin = {
            firestore() {
                throw new Error("firestore no debe usarse sin API key");
            },
        };

        await assert.rejects(
            sendEmailLogic(validBody(), admin),
            (err) => {
                assert.ok(err instanceof ServiceError);
                assert.equal(err.status, 500);
                assert.equal(err.publicMessage, "El servicio de correo no está configurado.");
                return true;
            }
        );
    });
});
