import { describe, expect, it } from "vitest";
import { aPagoInput, inputDelPago, textoEquivalente, textoUltimoCambio, validarPago, valoresDePago } from "./pagoForm.js";

const HOY = "2026-12-05";

describe("formulario de pago", () => {
  it("arranca en hoy y vacío, o con el pago que se cambia", () => {
    expect(valoresDePago(null, HOY)).toEqual({ fecha: HOY, pesos: "", cambio: "" });
    expect(valoresDePago({ id: "p1", fecha: "2026-12-03", pesos: 1400000, cambio: 1400 }, HOY)).toEqual({ fecha: "2026-12-03", pesos: "1.400.000", cambio: "1.400" });
    expect(valoresDePago({ id: "p2", fecha: "2026-12-03", pesos: 50000, cambio: null }, HOY)).toEqual({ fecha: "2026-12-03", pesos: "50.000", cambio: "" });
  });

  it("en dólares pide los pesos y el cambio", () => {
    expect(validarPago({ fecha: HOY, pesos: "", cambio: "mil" }, "USD")).toEqual(new Map([
      ["pesos", "Escribí cuántos pesos te dio, por ejemplo 1.400.000"],
      ["cambio", "Escribí a cuánto estaba el dólar, por ejemplo 1.400"],
    ]));
  });

  it("en pesos no pide cambio", () => {
    expect(validarPago({ fecha: HOY, pesos: "50.000", cambio: "" }, "ARS").size).toBe(0);
  });

  it("arma lo que se manda", () => {
    expect(aPagoInput({ fecha: HOY, pesos: "1.400.000", cambio: "1.400" }, "USD")).toEqual({ fecha: HOY, pesos: 1400000, cambio: 1400 });
    expect(aPagoInput({ fecha: HOY, pesos: "50.000", cambio: "1.400" }, "ARS")).toEqual({ fecha: HOY, pesos: 50000, cambio: null });
  });

  it("mientras escribe dice cuántos dólares son", () => {
    expect(textoEquivalente({ fecha: HOY, pesos: "1.400.000", cambio: "1.400" }, "USD")).toBe("Son US$ 1.000");
    expect(textoEquivalente({ fecha: HOY, pesos: "1.400.000", cambio: "" }, "USD")).toBeNull();
    expect(textoEquivalente({ fecha: HOY, pesos: "50.000", cambio: "" }, "ARS")).toBeNull();
  });

  it("recuerda el último cambio sin cargarlo", () => {
    expect(textoUltimoCambio(1500)).toBe("La última vez lo anotaste a $ 1.500.");
    expect(textoUltimoCambio(null)).toBeNull();
  });
});

describe("inputDelPago", () => {
  it("es el pago sin su id, para volver a anotarlo", () => {
    expect(inputDelPago({ id: "p1", fecha: "2026-12-03", pesos: 750000, cambio: 1500 })).toEqual({ fecha: "2026-12-03", pesos: 750000, cambio: 1500 });
  });
});
