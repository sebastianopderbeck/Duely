import { describe, expect, it } from "vitest";
import { anotado } from "./fixtures.test-helpers.js";
import { sugerirFecha, sugerirMonto } from "./sugerencias.js";

describe("sugerirMonto", () => {
  it("sugiere el monto cuando los dos últimos confirmados son iguales", () => {
    expect(sugerirMonto([anotado("2026-10", 92000), anotado("2026-11", 92000)])).toBe(92000);
  });

  it("no sugiere si los dos últimos son distintos", () => {
    expect(sugerirMonto([anotado("2026-10", 90000), anotado("2026-11", 92000)])).toBeNull();
  });

  it("no sugiere con un solo monto confirmado", () => {
    expect(sugerirMonto([anotado("2026-11", 92000)])).toBeNull();
  });

  it("mira solo los dos más recientes, aunque vengan desordenados", () => {
    expect(sugerirMonto([anotado("2026-11", 92000), anotado("2026-08", 50), anotado("2026-10", 92000)])).toBe(92000);
  });

  it("saltea los meses que no se pagan", () => {
    expect(sugerirMonto([anotado("2026-09", 92000), anotado("2026-10", 92000), anotado("2026-11", null, { noSePaga: true })])).toBe(92000);
  });

  it("saltea los meses con fecha pero sin monto", () => {
    expect(sugerirMonto([anotado("2026-09", 92000), anotado("2026-10", 92000), anotado("2026-11", null, { fecha: "2026-11-10" })])).toBe(92000);
  });
});

describe("sugerirFecha", () => {
  it("usa el día del último vencimiento con fecha, ajustado al largo del mes", () => {
    expect(sugerirFecha("2026-11", [anotado("2026-10", 1, { fecha: "2026-10-31" })], null)).toBe("2026-11-30");
  });

  it("sin fechas anteriores usa el día habitual, ajustado a febrero", () => {
    expect(sugerirFecha("2027-02", [], 31)).toBe("2027-02-28");
  });

  it("sin fechas ni día habitual usa el último día del mes", () => {
    expect(sugerirFecha("2026-12", [], null)).toBe("2026-12-31");
  });

  it("prefiere el último vencimiento con fecha antes que el día habitual", () => {
    expect(sugerirFecha("2026-12", [anotado("2026-10", 1, { fecha: "2026-10-08" }), anotado("2026-11", 1, { fecha: "2026-11-12" })], 3)).toBe("2026-12-12");
  });
});
