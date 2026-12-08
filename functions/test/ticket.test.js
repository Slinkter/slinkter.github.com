const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

const { createTicketId, normalizeTicketId } = require("../ticket");
const { formatDate, formatDateTime } = require("../dates");

describe("createTicketId", () => {
    it("genera MSJ- y 6 caracteres sin letras ambiguas", () => {
        for (let i = 0; i < 200; i += 1) {
            assert.match(createTicketId(), /^MSJ-[2-9A-HJKMNP-Z]{6}$/);
        }
    });
});

describe("normalizeTicketId", () => {
    it("acepta minúsculas, espacios y falta de guion", () => {
        for (const input of ["msj-7k3f9q", "  MSJ 7K3F9Q ", "msj7k3f9q"]) {
            assert.equal(normalizeTicketId(input), "MSJ-7K3F9Q");
        }
    });

    it("no altera los ID antiguos", () => {
        assert.equal(normalizeTicketId("hl3KVvu3ZDRcjgU36knz"), "hl3KVvu3ZDRcjgU36knz");
    });
});

describe("fechas en hora de Lima", () => {
    it("convierte desde UTC, incluso cuando cambia el día", () => {
        const date = new Date("2026-12-09T03:08:00Z");
        assert.match(formatDate(date), /^8\/12\/2026$/);
        assert.match(formatDateTime(date), /10:08/);
    });
});
