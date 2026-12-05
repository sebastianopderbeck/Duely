import { describe, expect, it } from "vitest";
import { TOTALES_EN_CERO, estaEnCero, formatTotales, sumarPorMoneda } from "./totales.js";

describe("sumarPorMoneda", () => {
  it("suma por separado pesos y dólares", () => {
    expect(sumarPorMoneda([
      { moneda: "ARS", monto: 10 },
      { moneda: "USD", monto: 3 },
      { moneda: "ARS", monto: 5 },
    ])).toEqual({ ARS: 15, USD: 3 });
  });
});

describe("formatTotales", () => {
  it("muestra solo pesos cuando no hay dólares", () => {
    expect(formatTotales({ ARS: 279200, USD: 0 }, false)).toBe("$ 279.200");
  });

  it("muestra pesos y dólares, con ≈ si es aproximado", () => {
    expect(formatTotales({ ARS: 279200, USD: 12 }, true)).toBe("≈ $ 279.200 y US$ 12");
  });

  it("muestra solo dólares cuando no hay pesos", () => {
    expect(formatTotales({ ARS: 0, USD: 12 }, false)).toBe("US$ 12");
  });

  it("muestra $ 0 cuando no hay nada", () => {
    expect(formatTotales(TOTALES_EN_CERO, false)).toBe("$ 0");
  });
});

describe("estaEnCero", () => {
  it("es verdadero solo si las dos monedas están en cero", () => {
    expect(estaEnCero(TOTALES_EN_CERO)).toBe(true);
    expect(estaEnCero({ ARS: 0, USD: 1 })).toBe(false);
  });
});
