import { describe, expect, it } from "vitest";
import { TIPO_CASA, TIPO_SEGUROS, TIPOS, gasto } from "./fixtures.test-helpers.js";
import { estaDeBaja, separarGastos } from "./gastos.js";

const MES = "2026-12";

describe("estaDeBaja", () => {
  it("un gasto cuyo último mes es el actual está dado de baja", () => {
    expect(estaDeBaja(gasto("a", "A", { hasta: "2026-12" }), MES)).toBe(true);
  });

  it("un gasto que termina más adelante sigue activo", () => {
    expect(estaDeBaja(gasto("a", "A", { hasta: "2027-03" }), MES)).toBe(false);
  });

  it("un gasto sin último mes sigue activo", () => {
    expect(estaDeBaja(gasto("a", "A"), MES)).toBe(false);
  });
});

describe("separarGastos", () => {
  const gastos = [
    gasto("seguro-vida", "Seguro vida", { tipoId: TIPO_SEGUROS.id }),
    gasto("metrogas", "Metrogas", { tipoId: TIPO_CASA.id }),
    gasto("edenor", "Edenor", { tipoId: TIPO_CASA.id }),
    gasto("purificador", "Purificador", { tipoId: TIPO_CASA.id, hasta: "2026-11" }),
  ];
  const { activos, deBaja } = separarGastos(gastos, TIPOS, MES);

  it("agrupa los activos por tipo en el orden de los tipos, sin grupos vacíos", () => {
    expect(activos.map(({ tipo }) => tipo.nombre)).toEqual(["Casa", "Seguros"]);
  });

  it("ordena cada grupo por nombre", () => {
    expect(activos[0].gastos.map(({ nombre }) => nombre)).toEqual(["Edenor", "Metrogas"]);
  });

  it("separa los dados de baja", () => {
    expect(deBaja.map(({ nombre }) => nombre)).toEqual(["Purificador"]);
  });
});
