import { describe, expect, it } from "vitest";
import {
  MESES_PARA_ELEGIR, OPCIONES_FRECUENCIA, OPCIONES_MONEDA, OPCIONES_TERMINA, aniosParaElegir, armarMes, partesDelMes, usaBotones,
} from "./opcionesGasto.js";

describe("opciones del formulario", () => {
  it("moneda, frecuencia y «¿Termina?» en palabras de ella", () => {
    expect(OPCIONES_MONEDA).toEqual([{ id: "ARS", nombre: "Pesos" }, { id: "USD", nombre: "Dólares" }]);
    expect(OPCIONES_FRECUENCIA.map(({ nombre }) => nombre)).toEqual([
      "Todos los meses", "Cada 2 meses", "Cada 3 meses", "Cada 6 meses", "Una vez por año",
    ]);
    expect(OPCIONES_TERMINA).toEqual([{ id: "no", nombre: "No" }, { id: "si", nombre: "Sí" }]);
  });

  it("hasta 6 opciones van como botones; más, como lista", () => {
    expect(usaBotones(6)).toBe(true);
    expect(usaBotones(7)).toBe(false);
  });
});

describe("elegir un mes", () => {
  it("los doce meses por nombre", () => {
    expect(MESES_PARA_ELEGIR[0]).toEqual({ id: "01", nombre: "Enero" });
    expect(MESES_PARA_ELEGIR[11]).toEqual({ id: "12", nombre: "Diciembre" });
  });

  it("años desde dos antes hasta tres después del actual, más los que ya tenga", () => {
    expect(aniosParaElegir("2026-12")).toEqual([2024, 2025, 2026, 2027, 2028, 2029]);
    expect(aniosParaElegir("2026-12", ["2020-05", "2027-01"])).toEqual([2020, 2024, 2025, 2026, 2027, 2028, 2029]);
  });

  it("separa y arma un mes", () => {
    expect(partesDelMes("2026-03")).toEqual({ anio: "2026", mes: "03" });
    expect(armarMes("2027", "11")).toBe("2027-11");
  });
});
