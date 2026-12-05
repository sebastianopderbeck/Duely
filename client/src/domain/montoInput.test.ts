import { describe, expect, it } from "vitest";
import { montoATexto, parseMonto } from "./montoInput.js";

describe("parseMonto", () => {
  it.each([
    ["92.000", 92000],
    ["92000", 92000],
    ["$ 92.000", 92000],
    ["$92.000", 92000],
    ["US$ 12", 12],
    ["1.234,50", 1234.5],
    ["1234,5", 1234.5],
    ["  92.000 ", 92000],
    ["1.250.000", 1250000],
  ])("lee «%s» como %s", (texto, monto) => {
    expect(parseMonto(texto)).toBe(monto);
  });

  it.each(["abc", "0", "-5", "", "   ", "92.5", "1,234.50", "12,345", "9.2000", "$"])("rechaza «%s»", (texto) => {
    expect(parseMonto(texto)).toBeNull();
  });
});

describe("montoATexto", () => {
  it.each([
    [92000, "92.000"],
    [1234.5, "1.234,50"],
    [12, "12"],
    [null, ""],
  ])("%s se escribe «%s»", (monto, texto) => {
    expect(montoATexto(monto)).toBe(texto);
  });

  it("lo que escribe se vuelve a leer igual", () => {
    for (const monto of [92000, 1234.5, 1250000, 0.5]) {
      expect(parseMonto(montoATexto(monto))).toBe(monto);
    }
  });
});
