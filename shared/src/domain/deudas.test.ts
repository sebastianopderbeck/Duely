import { describe, expect, it } from "vitest";
import type { DeudaDTO, PagoDTO } from "../dtos.js";
import { deudaConId, faltaEnTotal, pagoNuevo, pagosPorMes, resumirDeuda, separarDeudas, ultimoCambio, valorDelPago } from "./deudas.js";

const pago = (id: string, fecha: string, pesos: number, cambio: number | null = null): PagoDTO => ({ id, fecha, pesos, cambio });

const deuda = (extra: Partial<DeudaDTO> = {}): DeudaDTO => ({ id: "d-juan", persona: "Juan", moneda: "USD", total: 10000, pagos: [], ...extra });

const DOS_PAGOS = [pago("p1", "2026-11-20", 1400000, 1400), pago("p2", "2026-12-03", 750000, 1500)];

describe("valorDelPago", () => {
  it("en una deuda en dólares divide los pesos por el cambio y redondea a centavos", () => {
    expect(valorDelPago(pago("p1", "2026-12-01", 1400000, 1400), "USD")).toBe(1000);
    expect(valorDelPago(pago("p2", "2026-12-01", 1000000, 1534), "USD")).toBe(651.89);
  });

  it("en una deuda en pesos vale lo que pagó", () => {
    expect(valorDelPago(pago("p1", "2026-12-01", 50000), "ARS")).toBe(50000);
  });
});

describe("resumirDeuda", () => {
  it("suma lo pagado y dice cuánto falta", () => {
    expect(resumirDeuda(deuda({ pagos: DOS_PAGOS }))).toEqual({ total: 10000, pagado: 1500, falta: 8500, deMas: 0, porcentaje: 15, saldada: false });
  });

  it("sin pagos falta todo", () => {
    expect(resumirDeuda(deuda())).toMatchObject({ pagado: 0, falta: 10000, porcentaje: 0, saldada: false });
  });

  it("si pagó todo o de más queda saldada y dice cuánto de más", () => {
    expect(resumirDeuda(deuda({ total: 1200, pagos: DOS_PAGOS }))).toEqual({ total: 1200, pagado: 1500, falta: 0, deMas: 300, porcentaje: 100, saldada: true });
  });

  it("no muestra 100 % mientras falte algo", () => {
    expect(resumirDeuda(deuda({ total: 1001.5, pagos: [pago("p1", "2026-12-01", 1400000, 1400)] })).porcentaje).toBe(99);
  });

  it("si ya pagó algo muestra al menos 1 %", () => {
    expect(resumirDeuda(deuda({ pagos: [pago("p1", "2026-12-01", 14000, 1400)] })).porcentaje).toBe(1);
  });

  it("en dólares, si falta menos de US$ 1 por el cambio, ya terminó de pagar", () => {
    expect(resumirDeuda(deuda({ total: 1000, pagos: [pago("p1", "2026-12-01", 1534000, 1534.5)] }))).toEqual({
      total: 1000, pagado: 999.67, falta: 0, deMas: 0, porcentaje: 100, saldada: true,
    });
  });

  it("en dólares, si falta US$ 1 o más todavía no terminó", () => {
    expect(resumirDeuda(deuda({ total: 1001, pagos: [pago("p1", "2026-12-01", 1400000, 1400)] }))).toMatchObject({ falta: 1, porcentaje: 99, saldada: false });
  });

  it("en dólares, menos de US$ 1 de más no cuenta como pagado de más", () => {
    expect(resumirDeuda(deuda({ total: 999.88, pagos: [pago("p1", "2026-12-01", 1400000, 1400)] }))).toMatchObject({ falta: 0, deMas: 0, saldada: true });
  });

  it("en pesos no hay margen: si faltan $ 10 todavía no terminó", () => {
    const enPesos = deuda({ moneda: "ARS", total: 300000, pagos: [pago("p1", "2026-12-01", 299990)] });
    expect(resumirDeuda(enPesos)).toMatchObject({ falta: 10, porcentaje: 99, saldada: false });
  });

  it("los centavos de varios pagos no dejan restos", () => {
    const tercios = [pago("a", "2026-12-01", 1000, 3), pago("b", "2026-12-02", 1000, 3), pago("c", "2026-12-03", 1000, 3)];
    expect(resumirDeuda(deuda({ total: 1000, pagos: tercios })).pagado).toBe(999.99);
  });
});

describe("pagosPorMes", () => {
  it("agrupa por mes, del más nuevo al más viejo", () => {
    const pagos = [pago("a", "2026-11-20", 1), pago("b", "2026-12-01", 1), pago("c", "2026-12-15", 1)];
    expect(pagosPorMes(pagos).map(({ mes, pagos: delMes }) => [mes, delMes.map(({ id }) => id)])).toEqual([
      ["2026-12", ["c", "b"]],
      ["2026-11", ["a"]],
    ]);
  });
});

describe("separarDeudas", () => {
  it("separa las que todavía deben de las saldadas", () => {
    const debe = deuda({ id: "debe", pagos: DOS_PAGOS });
    const saldada = deuda({ id: "saldada", total: 1500, pagos: DOS_PAGOS });
    const { pendientes, saldadas } = separarDeudas([saldada, debe]);
    expect(pendientes.map(({ id }) => id)).toEqual(["debe"]);
    expect(saldadas.map(({ id }) => id)).toEqual(["saldada"]);
  });
});

describe("faltaEnTotal", () => {
  it("suma lo que falta por moneda", () => {
    const enDolares = deuda({ pagos: DOS_PAGOS });
    const enPesos = deuda({ id: "d-marta", persona: "Marta", moneda: "ARS", total: 300000, pagos: [pago("p", "2026-12-01", 100000)] });
    expect(faltaEnTotal([enDolares, enPesos])).toEqual({ ARS: 200000, USD: 8500 });
  });

  it("la suma queda en centavos justos", () => {
    const deudas = Array.from({ length: 10 }, (_, numero) => deuda({ id: `d-${numero}`, total: 1.1 }));
    expect(faltaEnTotal(deudas)).toEqual({ ARS: 0, USD: 11 });
  });

  it("una deuda en dólares a la que le faltan centavos ya no suma", () => {
    expect(faltaEnTotal([deuda({ total: 1000, pagos: [pago("p1", "2026-12-01", 1534000, 1534.5)] })])).toEqual({ ARS: 0, USD: 0 });
  });
});

describe("ultimoCambio", () => {
  it("es el cambio del pago más reciente", () => {
    expect(ultimoCambio(deuda({ pagos: [pago("p2", "2026-12-03", 750000, 1500), pago("p1", "2026-11-20", 1400000, 1400)] }))).toBe(1500);
  });

  it("sin pagos no hay", () => {
    expect(ultimoCambio(deuda())).toBeNull();
  });
});

describe("pagoNuevo", () => {
  it("es el pago que aparece después de anotarlo", () => {
    const antes = deuda({ pagos: [DOS_PAGOS[0]] });
    expect(pagoNuevo(antes, deuda({ pagos: DOS_PAGOS }))).toEqual(DOS_PAGOS[1]);
    expect(pagoNuevo(antes, antes)).toBeNull();
  });
});

describe("deudaConId", () => {
  it("encuentra la deuda o no hay", () => {
    const juan = deuda();
    expect(deudaConId([juan], "d-juan")).toBe(juan);
    expect(deudaConId([juan], "otra")).toBeNull();
  });
});
