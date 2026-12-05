import { describe, expect, it } from "vitest";
import { anotado, gasto, vista } from "../testing/fixtures.js";
import {
  aVencimientoInput,
  inputDeAnotado,
  inputDespintado,
  inputPagado,
  validarVencimiento,
  valoresDelVencimiento,
} from "./vencimientoForm.js";

const METROGAS = gasto("g1", "Metrogas");

const sugerido = vista(METROGAS, "2026-12", "2026-12-15", {
  monto: 92000,
  montoSugerido: true,
  fechaSugerida: true,
  estado: "sugerido",
});

const sinMonto = vista(METROGAS, "2026-12", "2026-12-15", { monto: null, estado: "faltaMonto" });

describe("valoresDelVencimiento", () => {
  it("trae la fecha y el monto, aunque sean sugeridos", () => {
    expect(valoresDelVencimiento(sugerido)).toEqual({ fecha: "2026-12-15", monto: "92.000" });
  });

  it("sin monto, el campo queda vacío", () => {
    expect(valoresDelVencimiento(sinMonto)).toEqual({ fecha: "2026-12-15", monto: "" });
  });
});

describe("validarVencimiento", () => {
  it("con fecha y monto no hay errores", () => {
    expect(validarVencimiento({ fecha: "2026-12-15", monto: "92.000" }).size).toBe(0);
  });

  it("el monto puede quedar vacío si no se paga todavía", () => {
    expect(validarVencimiento({ fecha: "2026-12-15", monto: "" }).size).toBe(0);
  });

  it("un monto que no es un número se explica con un ejemplo", () => {
    expect(validarVencimiento({ fecha: "2026-12-15", monto: "abc" }).get("monto")).toBe("Escribí el monto con números, por ejemplo 92.000");
  });

  it("para pintarlo hace falta el monto", () => {
    expect(validarVencimiento({ fecha: "2026-12-15", monto: "" }, { pagado: true }).get("monto")).toBe("Escribí cuánto pagaste");
  });

  it.each(["", "2026-02-30", "15/12"])("una fecha «%s» pide elegir una", (fecha) => {
    expect(validarVencimiento({ fecha, monto: "92.000" }).get("fecha")).toBe("Elegí una fecha");
  });
});

describe("aVencimientoInput", () => {
  it("un sugerido sin tocar guarda el monto y la fecha sugeridos", () => {
    const input = aVencimientoInput(valoresDelVencimiento(sugerido), sugerido, { pagado: false, noSePaga: false });
    expect(input).toEqual({ fecha: "2026-12-15", monto: 92000, pagado: false, noSePaga: false });
  });

  it("guarda lo que ella escribió", () => {
    const input = aVencimientoInput({ fecha: "2026-12-18", monto: "$ 95.500" }, sugerido, { pagado: true, noSePaga: false });
    expect(input).toEqual({ fecha: "2026-12-18", monto: 95500, pagado: true, noSePaga: false });
  });

  it("un monto vacío se guarda como sin monto", () => {
    expect(aVencimientoInput({ fecha: "2026-12-15", monto: "" }, sinMonto, { pagado: false, noSePaga: false }).monto).toBeNull();
  });

  it("«este mes no se paga» no confirma lo sugerido y nunca queda pagado", () => {
    const input = aVencimientoInput(valoresDelVencimiento(sugerido), sugerido, { pagado: true, noSePaga: true });
    expect(input).toEqual({ fecha: null, monto: null, pagado: false, noSePaga: true });
  });

  it("«este mes no se paga» conserva lo que ya estaba anotado", () => {
    const conAnotado = vista(METROGAS, "2026-12", "2026-12-15", { anotado: anotado("2026-12", 80000, { fecha: "2026-12-10" }) });
    const input = aVencimientoInput({ fecha: "2026-12-20", monto: "1" }, conAnotado, { pagado: false, noSePaga: true });
    expect(input).toEqual({ fecha: "2026-12-10", monto: 80000, pagado: false, noSePaga: true });
  });
});

describe("inputDeAnotado", () => {
  it("sin nada anotado da el cuerpo vacío, que lo borra", () => {
    expect(inputDeAnotado(null)).toEqual({ fecha: null, monto: null, pagado: false, noSePaga: false });
  });

  it("devuelve lo que estaba anotado", () => {
    const antes = anotado("2026-12", 92000, { fecha: "2026-12-15", pagado: true, pagadoEn: "2026-12-14T12:00:00.000Z" });
    expect(inputDeAnotado(antes)).toEqual({ fecha: "2026-12-15", monto: 92000, pagado: true, noSePaga: false });
  });
});

describe("inputPagado", () => {
  it("pinta con la fecha y el monto que se ven, sugeridos incluidos", () => {
    expect(inputPagado(sugerido)).toEqual({ fecha: "2026-12-15", monto: 92000, pagado: true, noSePaga: false });
  });
});

describe("inputDespintado", () => {
  it("deja lo anotado y lo vuelve a pendiente", () => {
    const pagada = vista(METROGAS, "2026-12", "2026-12-09", {
      pagado: true,
      monto: 31200,
      anotado: anotado("2026-12", 31200, { fecha: "2026-12-09", pagado: true, pagadoEn: "2026-12-09T12:00:00.000Z" }),
    });
    expect(inputDespintado(pagada)).toEqual({ fecha: "2026-12-09", monto: 31200, pagado: false, noSePaga: false });
  });
});
