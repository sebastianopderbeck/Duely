import { describe, expect, it } from "vitest";
import { formatFecha, formatMonto, nombreMes, nombreMesCapitalizado, prefijoMoneda } from "./formato.js";

describe("formatMonto", () => {
  it("muestra los pesos con separador de miles", () => {
    expect(formatMonto(92000, "ARS")).toBe("$ 92.000");
  });

  it("muestra los centavos con coma cuando el monto no es entero", () => {
    expect(formatMonto(1234.5, "ARS")).toBe("$ 1.234,50");
  });

  it("muestra los dólares con US$", () => {
    expect(formatMonto(12, "USD")).toBe("US$ 12");
  });
});

describe("formatFecha", () => {
  it("muestra día y mes abreviado", () => {
    expect(formatFecha("2026-12-15")).toBe("15 de dic.");
  });

  it("no agrega cero adelante del día", () => {
    expect(formatFecha("2026-09-01")).toBe("1 de sep.");
  });
});

describe("nombreMes", () => {
  it("devuelve el nombre del mes en minúscula", () => {
    expect(nombreMes("2026-12")).toBe("diciembre");
  });

  it("devuelve el nombre capitalizado", () => {
    expect(nombreMesCapitalizado("2026-01")).toBe("Enero");
  });
});

describe("prefijoMoneda", () => {
  it("pesos con $ y dólares con US$", () => {
    expect(prefijoMoneda("ARS")).toBe("$");
    expect(prefijoMoneda("USD")).toBe("US$");
  });
});
