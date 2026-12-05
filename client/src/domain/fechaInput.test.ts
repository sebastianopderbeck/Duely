import { describe, expect, it } from "vitest";
import { aIsoDate, deIsoDate, textoDeFecha, textoDelSelector } from "./fechaInput.js";

const HOY = "2026-12-05";

describe("textoDeFecha", () => {
  it("dice el día de la semana, el número y el mes", () => {
    expect(textoDeFecha("2026-12-09", HOY)).toBe("miércoles 9 de diciembre");
    expect(textoDeFecha("2026-12-05", HOY)).toBe("sábado 5 de diciembre");
  });

  it("si es de otro año, lo agrega", () => {
    expect(textoDeFecha("2027-01-01", HOY)).toBe("viernes 1 de enero de 2027");
  });
});

describe("ida y vuelta con el calendario", () => {
  it("no corre el día por la zona horaria", () => {
    expect(aIsoDate(deIsoDate("2026-12-31"))).toBe("2026-12-31");
    expect(aIsoDate(deIsoDate("2027-03-01"))).toBe("2027-03-01");
  });
});

describe("textoDelSelector", () => {
  it("sin fecha invita a elegir una", () => {
    expect(textoDelSelector("", HOY)).toBe("Elegí el día");
    expect(textoDelSelector("2026-12-09", HOY)).toBe("miércoles 9 de diciembre");
  });
});
