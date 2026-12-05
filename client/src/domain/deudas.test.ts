import { describe, expect, it } from "vitest";
import type { DeudaDTO, PagoDTO } from "@duely/shared";
import {
  RUTA_DEUDAS, SIN_DEUDAS, encabezadoDeDeudas, etiquetaBarra, etiquetaPago, mensajeCambioGuardado, mensajeDeudaAgregada, preguntaPesos, textoMonedaFija, mensajeDeudaBorrada, mensajePagoAnotado, mensajePagoBorrado, rutaDeuda, textoFalta, textoPagado, textoPago,
  textoTeDeben, textoTotal, tituloDeudaForm, tituloMesDePagos, tituloPagoForm, tituloSaldadas,
} from "./deudas.js";

const pago = (id: string, fecha: string, pesos: number, cambio: number | null = null): PagoDTO => ({ id, fecha, pesos, cambio });
const JUAN: DeudaDTO = { id: "d-juan", persona: "Juan", moneda: "USD", total: 10000, pagos: [pago("p1", "2026-11-20", 1400000, 1400), pago("p2", "2026-12-03", 750000, 1500)] };
const MARTA: DeudaDTO = { id: "d-marta", persona: "Marta", moneda: "ARS", total: 300000, pagos: [pago("p3", "2026-12-01", 100000)] };
const PEDRO_SALDADA: DeudaDTO = { id: "d-pedro", persona: "Pedro", moneda: "USD", total: 1000, pagos: [pago("p4", "2026-10-10", 1400000, 1400)] };
const HOY = "2026-12-05";

describe("rutas", () => {
  it("la lista y cada deuda", () => {
    expect(RUTA_DEUDAS).toBe("/deudas");
    expect(rutaDeuda("d-juan")).toBe("/deudas/d-juan");
  });
});

describe("textos de una deuda", () => {
  it("dice el total, lo pagado con el porcentaje y lo que falta", () => {
    expect(textoTotal(JUAN)).toBe("Te debe US$ 10.000");
    expect(textoPagado(JUAN)).toBe("Ya te pagó US$ 1.500 (15 %)");
    expect(textoFalta(JUAN)).toBe("Falta US$ 8.500");
    expect(textoFalta(MARTA)).toBe("Falta $ 200.000");
  });

  it("cuando terminó de pagar lo dice, y si pagó de más dice cuánto", () => {
    expect(textoTotal({ ...JUAN, total: 1500 })).toBe("Te debía US$ 1.500");
    expect(textoFalta({ ...JUAN, total: 1500 })).toBe("¡Ya te pagó todo!");
    expect(textoFalta({ ...JUAN, total: 1200 })).toBe("Te pagó US$ 300 de más");
  });
});

describe("arriba de la lista", () => {
  it("suma lo que falta por moneda", () => {
    expect(textoTeDeben([JUAN, MARTA])).toBe("Te deben $ 200.000 y US$ 8.500 en total.");
  });

  it("sin nada pendiente lo dice", () => {
    expect(textoTeDeben([])).toBe("Nadie te debe plata por ahora.");
  });

  it("sin ninguna deuda invita a anotar la primera", () => {
    expect(encabezadoDeDeudas([])).toBe(SIN_DEUDAS);
    expect(encabezadoDeDeudas([JUAN])).toBe("Te deben US$ 8.500 en total.");
  });

  it("las saldadas se cuentan en el título", () => {
    expect(tituloSaldadas(2)).toBe("Ya terminaron de pagarte (2)");
  });
});

describe("pagos", () => {
  it("en dólares muestra los pesos, el cambio y los dólares", () => {
    expect(textoPago(JUAN.pagos[1], "USD")).toEqual({ fecha: "3 de dic.", detalle: "$ 750.000 a $ 1.500", valor: "US$ 500" });
  });

  it("en pesos muestra solo lo que pagó", () => {
    expect(textoPago(MARTA.pagos[0], "ARS")).toEqual({ fecha: "1 de dic.", detalle: null, valor: "$ 100.000" });
  });

  it("los meses se titulan con el año", () => {
    expect(tituloMesDePagos("2026-12")).toBe("Diciembre 2026");
  });
});

describe("formularios y avisos", () => {
  it("títulos de los formularios", () => {
    expect(tituloDeudaForm(null)).toBe("Agregar una deuda");
    expect(tituloDeudaForm(JUAN)).toBe("Cambiar la deuda de Juan");
    expect(tituloPagoForm(JUAN, null)).toBe("Pago de Juan");
    expect(tituloPagoForm(JUAN, JUAN.pagos[0])).toBe("Cambiar el pago de Juan");
  });

  it("avisos al guardar y borrar", () => {
    expect(mensajeDeudaAgregada("Juan")).toBe("Listo, anotaste la deuda de Juan");
    expect(mensajeDeudaBorrada("Juan")).toBe("Borraste la deuda de Juan");
    expect(mensajePagoBorrado(JUAN.pagos[1], HOY)).toBe("Borraste el pago del 3 de dic.");
  });

  it("al anotar un pago dice cuánto, y festeja si terminó de pagar", () => {
    expect(mensajePagoAnotado(JUAN, JUAN)).toBe("Listo, anotado. A Juan le falta US$ 8.500");
    expect(mensajePagoAnotado(JUAN, { ...JUAN, total: 1500 })).toBe("¡Juan terminó de pagarte!");
  });

  it("un pago más a una deuda que ya estaba pagada no vuelve a festejar", () => {
    expect(mensajePagoAnotado(PEDRO_SALDADA, PEDRO_SALDADA)).toBe("Listo, anotado");
  });

  it("una corrección que termina la deuda festeja, y si no, avisa que guardó", () => {
    expect(mensajeCambioGuardado(JUAN, { ...JUAN, total: 1500 })).toBe("¡Juan terminó de pagarte!");
    expect(mensajeCambioGuardado(JUAN, { ...JUAN, total: 12000 })).toBe("Listo, guardado");
    expect(mensajeCambioGuardado(PEDRO_SALDADA, { ...PEDRO_SALDADA, total: 900 })).toBe("Listo, guardado");
  });
});

describe("etiquetas y preguntas", () => {
  it("la barra dice cuánto pagó y cada pago su fecha", () => {
    expect(etiquetaBarra(JUAN)).toBe("Juan ya te pagó el 15 %");
    expect(etiquetaPago(JUAN.pagos[1])).toBe("Pago del 3 de dic.");
  });

  it("la pregunta del monto depende de la moneda", () => {
    expect(preguntaPesos("USD")).toBe("¿Cuántos pesos te dio?");
    expect(preguntaPesos("ARS")).toBe("¿Cuánto te pagó?");
  });

  it("si la moneda no se puede cambiar, dice cuál es y por qué", () => {
    expect(textoMonedaFija("USD")).toBe("Es en dólares. No se puede cambiar porque ya tiene pagos anotados.");
    expect(textoMonedaFija("ARS")).toBe("Es en pesos. No se puede cambiar porque ya tiene pagos anotados.");
  });
});
