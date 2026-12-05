import { describe, expect, it } from "vitest";
import { anotado } from "../testing/fixtures.js";
import { anotadoOptimista, buscarAnotado, esInputVacio, reemplazarAnotado } from "./anotados.js";

const AHORA = new Date("2026-12-05T15:00:00.000Z");
const NOVIEMBRE = anotado("2026-11", 48300, { gastoId: "g1", fecha: "2026-11-20" });
const DICIEMBRE = anotado("2026-12", 50000, { gastoId: "g1", fecha: "2026-12-20" });
const OTRO_GASTO = anotado("2026-12", 9000, { gastoId: "g2" });

describe("esInputVacio", () => {
  it("sin fecha, monto ni marcas está vacío", () => {
    expect(esInputVacio({ fecha: null, monto: null, pagado: false, noSePaga: false })).toBe(true);
  });

  it.each([
    { fecha: "2026-12-20", monto: null, pagado: false, noSePaga: false },
    { fecha: null, monto: 1, pagado: false, noSePaga: false },
    { fecha: null, monto: null, pagado: false, noSePaga: true },
  ])("%o no está vacío", (input) => {
    expect(esInputVacio(input)).toBe(false);
  });
});

describe("buscarAnotado", () => {
  it("encuentra el de ese gasto y mes", () => {
    expect(buscarAnotado([NOVIEMBRE, DICIEMBRE, OTRO_GASTO], "g1", "2026-12")).toBe(DICIEMBRE);
    expect(buscarAnotado([NOVIEMBRE], "g1", "2026-12")).toBeNull();
  });
});

describe("reemplazarAnotado", () => {
  it("cambia el de ese gasto y mes sin tocar los demás", () => {
    const nuevo = { ...DICIEMBRE, pagado: true };
    expect(reemplazarAnotado([NOVIEMBRE, DICIEMBRE, OTRO_GASTO], "g1", "2026-12", nuevo)).toEqual([NOVIEMBRE, OTRO_GASTO, nuevo]);
  });

  it("agrega uno nuevo", () => {
    expect(reemplazarAnotado([NOVIEMBRE], "g1", "2026-12", DICIEMBRE)).toEqual([NOVIEMBRE, DICIEMBRE]);
  });

  it("con null lo quita", () => {
    expect(reemplazarAnotado([NOVIEMBRE, DICIEMBRE], "g1", "2026-12", null)).toEqual([NOVIEMBRE]);
  });
});

describe("anotadoOptimista", () => {
  it("arma lo que el server va a guardar, con la fecha de pago de ahora", () => {
    expect(anotadoOptimista("g1", "2026-12", { fecha: "2026-12-20", monto: 50000, pagado: true, noSePaga: false }, null, AHORA)).toEqual({
      gastoId: "g1",
      mes: "2026-12",
      fecha: "2026-12-20",
      monto: 50000,
      pagado: true,
      pagadoEn: "2026-12-05T15:00:00.000Z",
      noSePaga: false,
    });
  });

  it("si ya estaba pagado, conserva cuándo se pagó", () => {
    const previo = { ...DICIEMBRE, pagado: true, pagadoEn: "2026-12-01T10:00:00.000Z" };
    const input = { fecha: "2026-12-21", monto: 51000, pagado: true, noSePaga: false };
    expect(anotadoOptimista("g1", "2026-12", input, previo, AHORA)?.pagadoEn).toBe("2026-12-01T10:00:00.000Z");
  });

  it("sin pagar no tiene fecha de pago", () => {
    const previo = { ...DICIEMBRE, pagado: true, pagadoEn: "2026-12-01T10:00:00.000Z" };
    const input = { fecha: "2026-12-20", monto: 50000, pagado: false, noSePaga: false };
    expect(anotadoOptimista("g1", "2026-12", input, previo, AHORA)?.pagadoEn).toBeNull();
  });

  it("un input vacío borra lo anotado", () => {
    expect(anotadoOptimista("g1", "2026-12", { fecha: null, monto: null, pagado: false, noSePaga: false }, DICIEMBRE, AHORA)).toBeNull();
  });
});
