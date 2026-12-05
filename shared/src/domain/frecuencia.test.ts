import { describe, expect, it } from "vitest";
import { ETIQUETAS_FRECUENCIA, mesesQueVence, venceEn, type Calendario } from "./frecuencia.js";

const bimestral: Calendario = { frecuencia: "bimestral", desde: "2026-03", hasta: null };

describe("venceEn", () => {
  it("un bimestral vence dos meses después de su primer mes", () => {
    expect(venceEn(bimestral, "2026-05")).toBe(true);
  });

  it("un bimestral no vence en el mes del medio", () => {
    expect(venceEn(bimestral, "2026-04")).toBe(false);
  });

  it("no vence antes de su primer mes", () => {
    expect(venceEn(bimestral, "2026-01")).toBe(false);
  });

  it("no vence después de su último mes", () => {
    expect(venceEn({ frecuencia: "mensual", desde: "2026-01", hasta: "2026-06" }, "2026-07")).toBe(false);
  });

  it("vence en su último mes", () => {
    expect(venceEn({ frecuencia: "mensual", desde: "2026-01", hasta: "2026-06" }, "2026-06")).toBe(true);
  });
});

describe("mesesQueVence", () => {
  it("un anual vence una vez por año dentro del rango", () => {
    expect(mesesQueVence({ frecuencia: "anual", desde: "2025-03", hasta: null }, "2026-01", "2027-12")).toEqual(["2026-03", "2027-03"]);
  });

  it("un trimestral que arranca a fin de año vence una sola vez en ese año", () => {
    expect(mesesQueVence({ frecuencia: "trimestral", desde: "2026-11", hasta: null }, "2026-01", "2026-12")).toEqual(["2026-11"]);
  });

  it("un semestral vence cada seis meses", () => {
    expect(mesesQueVence({ frecuencia: "semestral", desde: "2026-02", hasta: null }, "2026-01", "2026-12")).toEqual(["2026-02", "2026-08"]);
  });
});

describe("ETIQUETAS_FRECUENCIA", () => {
  it("dice cada cuánto en palabras simples", () => {
    expect([...ETIQUETAS_FRECUENCIA.values()]).toEqual([
      "Todos los meses", "Cada 2 meses", "Cada 3 meses", "Cada 6 meses", "Una vez por año",
    ]);
  });
});
