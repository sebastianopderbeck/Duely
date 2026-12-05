import { describe, expect, it } from "vitest";
import { mesesDelAnio } from "@vencimientos/shared";
import {
  COLUMNA_GASTO, TOTAL_DEL_MES, anioDe, mesParaVer, sinVencimientosEn, textoAnioAnterior, textoAnioSiguiente, tituloPlanilla, totalDe,
} from "./planilla.js";

describe("textos de la planilla", () => {
  it("título, flechas y totales", () => {
    expect(tituloPlanilla(2026)).toBe("Planilla 2026");
    expect(textoAnioAnterior(2026)).toBe("← 2025");
    expect(textoAnioSiguiente(2026)).toBe("2027 →");
    expect(totalDe("Visa 1234")).toBe("Total Visa 1234");
    expect(TOTAL_DEL_MES).toBe("Total del mes");
    expect(COLUMNA_GASTO).toBe("Gasto");
    expect(sinVencimientosEn(2025)).toBe("No hay vencimientos en 2025.");
  });
});

describe("anioDe", () => {
  it("toma el año de una fecha", () => {
    expect(anioDe("2026-12-05")).toBe(2026);
  });
});

describe("mesParaVer", () => {
  it("en el año actual muestra el mes de hoy", () => {
    expect(mesParaVer(mesesDelAnio(2026), "2026-12-05")).toBe("2026-12");
  });

  it("en otro año arranca en enero", () => {
    expect(mesParaVer(mesesDelAnio(2027), "2026-12-05")).toBeNull();
  });
});
