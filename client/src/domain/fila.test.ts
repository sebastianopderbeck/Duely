import { describe, expect, it } from "vitest";
import { MEDIOS, MEDIO_VISA, TIPOS, TIPO_SEGUROS, gasto, vista } from "../testing/fixtures.js";
import { descripcionGasto, preguntaPagaste, textoFecha, textoMonto, tituloEditor, tituloPagados } from "./fila.js";

const HOY = "2026-12-05";
const SEGURO = gasto("g1", "Seguro camioneta", { tipoId: TIPO_SEGUROS.id, medioId: MEDIO_VISA.id });
const PATENTE_USD = gasto("g2", "Hosting", { moneda: "USD" });

describe("textoFecha", () => {
  it("una fecha anotada se ve corta", () => {
    expect(textoFecha(vista(SEGURO, "2026-12", "2026-12-15"), HOY)).toBe("15 de dic.");
  });

  it("una fecha sugerida lleva ≈", () => {
    expect(textoFecha(vista(SEGURO, "2026-12", "2026-12-11", { fechaSugerida: true }), HOY)).toBe("≈ 11 de dic.");
  });

  it("la de hoy dice «hoy»", () => {
    expect(textoFecha(vista(SEGURO, "2026-12", HOY), HOY)).toBe("hoy");
    expect(textoFecha(vista(SEGURO, "2026-12", HOY, { fechaSugerida: true }), HOY)).toBe("≈ hoy");
  });
});

describe("textoMonto", () => {
  it("muestra el monto en su moneda", () => {
    expect(textoMonto(vista(SEGURO, "2026-12", "2026-12-15", { monto: 92000 }))).toBe("$ 92.000");
    expect(textoMonto(vista(PATENTE_USD, "2026-12", "2026-12-15", { monto: 12 }))).toBe("US$ 12");
  });

  it("sin monto dice que falta", () => {
    expect(textoMonto(vista(SEGURO, "2026-12", "2026-12-15", { monto: null }))).toBe("Falta el monto");
  });
});

describe("descripcionGasto", () => {
  it("dice el tipo y cómo se paga", () => {
    expect(descripcionGasto(SEGURO, TIPOS, MEDIOS)).toBe("Seguros · Visa 1234");
  });

  it("si falta alguno, muestra el otro", () => {
    expect(descripcionGasto(SEGURO, [], MEDIOS)).toBe("Visa 1234");
  });
});

describe("preguntaPagaste", () => {
  it("pregunta por el monto sugerido", () => {
    expect(preguntaPagaste(vista(SEGURO, "2026-12", "2026-12-15", { monto: 92000 }))).toBe("¿Pagaste $ 92.000?");
  });
});

describe("tituloPagados", () => {
  it("nombra el mes", () => {
    expect(tituloPagados("2026-12")).toBe("Ya pagados en diciembre");
  });
});

describe("tituloEditor", () => {
  it("dice qué gasto y de qué mes", () => {
    expect(tituloEditor(vista(SEGURO, "2026-12", "2026-12-15"), HOY)).toBe("Seguro camioneta · diciembre");
  });

  it("si es de otro año, lo suma", () => {
    expect(tituloEditor(vista(SEGURO, "2027-01", "2027-01-15"), HOY)).toBe("Seguro camioneta · enero de 2027");
  });
});
