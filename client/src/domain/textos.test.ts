import { describe, expect, it } from "vitest";
import { TOTALES_EN_CERO } from "@duely/shared";
import { gasto, resumen, vista } from "../testing/fixtures.js";
import {
  AVISO_SUGERIDO,
  CARGANDO,
  ERROR_CARGA,
  ERROR_GUARDAR,
  ERROR_SALIR,
  NADA_PENDIENTE,
  SIN_GASTOS,
  entrasteCon,
  etiquetaFueraDelMes,
  etiquetaOtroMes,
  mensajeDespintado,
  mensajePagado,
  saludo,
  textoPagados,
  textoQuedan,
  textoVencidoAnterior,
} from "./textos.js";

const HOY = "2026-12-05";
const vistaMetrogasDiciembre = vista(gasto("g1", "Metrogas"), "2026-12", "2026-12-15");
const vistaEdenorNoviembre = vista(gasto("g2", "Edenor"), "2026-11", "2026-11-20");
const a = vista(gasto("a", "A"), "2026-12", "2026-12-01");
const b = vista(gasto("b", "B"), "2026-12", "2026-12-02");
const c = vista(gasto("c", "C"), "2026-12", "2026-12-03");

describe("textoQuedan", () => {
  it("dice cuánto queda por pagar en el mes", () => {
    expect(textoQuedan(resumen({ quedan: { ARS: 279200, USD: 0 }, mes: "2026-12" }))).toBe("Te quedan $ 279.200 por pagar en diciembre.");
  });

  it("suma los dólares y cuántos montos faltan", () => {
    expect(textoQuedan(resumen({ quedan: { ARS: 279200, USD: 12 }, faltanMontos: 2 }))).toBe("Te quedan $ 279.200 y US$ 12 por pagar en diciembre (faltan 2 montos).");
  });

  it("con un solo monto faltante va en singular", () => {
    expect(textoQuedan(resumen({ quedan: { ARS: 1000, USD: 0 }, faltanMontos: 1 }))).toBe("Te quedan $ 1.000 por pagar en diciembre (falta 1 monto).");
  });

  it("si incluye un sugerido, el total lleva ≈", () => {
    expect(textoQuedan(resumen({ quedan: { ARS: 92000, USD: 0 }, quedanIncluyeSugerido: true }))).toBe("Te quedan ≈ $ 92.000 por pagar en diciembre.");
  });

  it("sin montos pero con faltantes, pide anotarlos", () => {
    expect(textoQuedan(resumen({ quedan: TOTALES_EN_CERO, faltanMontos: 1 }))).toBe("Te falta anotar 1 monto de diciembre.");
    expect(textoQuedan(resumen({ quedan: TOTALES_EN_CERO, faltanMontos: 3 }))).toBe("Te falta anotar 3 montos de diciembre.");
  });

  it("si no queda nada, la felicita", () => {
    expect(textoQuedan(resumen({ quedan: TOTALES_EN_CERO, faltanMontos: 0 }))).toBe("Ya pagaste todo lo de diciembre.");
  });
});

describe("textoVencidoAnterior", () => {
  it("avisa lo vencido de meses anteriores", () => {
    expect(textoVencidoAnterior(resumen({ vencidoAnterior: { ARS: 48300, USD: 0 } }))).toBe("Y $ 48.300 que ya vencieron en meses anteriores.");
  });

  it("si no hay nada vencido, no dice nada", () => {
    expect(textoVencidoAnterior(resumen())).toBeNull();
  });
});

describe("textoPagados", () => {
  it("cuenta y suma los pagados", () => {
    expect(textoPagados(resumen({ pagados: [a, b, c], totalPagado: { ARS: 166600, USD: 0 } }))).toBe("3 pagos por $ 166.600");
  });

  it("uno va en singular", () => {
    expect(textoPagados(resumen({ pagados: [a], totalPagado: { ARS: 5000, USD: 0 } }))).toBe("1 pago por $ 5.000");
  });

  it("sin pagos todavía", () => {
    expect(textoPagados(resumen())).toBe("Todavía ninguno");
  });
});

describe("avisos al pintar y despintar", () => {
  it("del mes actual, solo el nombre", () => {
    expect(mensajePagado(vistaMetrogasDiciembre, HOY)).toBe("Listo, Metrogas quedó pagado");
    expect(mensajeDespintado(vistaMetrogasDiciembre, HOY)).toBe("Listo, Metrogas volvió a pendientes");
  });

  it("de otro mes, dice cuál", () => {
    expect(mensajePagado(vistaEdenorNoviembre, HOY)).toBe("Listo, Edenor de noviembre quedó pagado");
    expect(mensajeDespintado(vistaEdenorNoviembre, HOY)).toBe("Listo, Edenor de noviembre volvió a pendientes");
  });
});

describe("etiquetaOtroMes", () => {
  it("el mes actual no lleva etiqueta", () => {
    expect(etiquetaOtroMes(vistaMetrogasDiciembre, HOY)).toBeNull();
  });

  it("otro mes del mismo año dice cuál", () => {
    expect(etiquetaOtroMes(vistaEdenorNoviembre, HOY)).toBe("de noviembre");
  });

  it("un mes de otro año suma el año", () => {
    expect(etiquetaOtroMes(vista(gasto("g3", "Patente"), "2027-01", "2027-01-10"), HOY)).toBe("de enero de 2027");
    expect(etiquetaOtroMes(vistaMetrogasDiciembre, "2027-01-03")).toBe("de diciembre de 2026");
  });
});

describe("etiquetaFueraDelMes", () => {
  it("una factura del mes que se ve no lleva etiqueta, aunque no sea el de hoy", () => {
    expect(etiquetaFueraDelMes(vistaEdenorNoviembre, "2026-11", HOY)).toBeNull();
  });

  it("una factura de otro mes que vence en el que se ve dice de cuál es", () => {
    expect(etiquetaFueraDelMes(vista(gasto("g4", "Luz"), "2026-11", "2026-12-02"), "2026-12", HOY)).toBe("de noviembre");
    expect(etiquetaFueraDelMes(vista(gasto("g5", "Visa"), "2026-12", "2027-01-03"), "2027-01", HOY)).toBe("de diciembre");
  });
});

describe("saludo", () => {
  it("usa el primer nombre", () => {
    expect(saludo("Usuaria de Prueba")).toBe("¡Hola, Usuaria!");
  });

  it("sin nombre saluda igual", () => {
    expect(saludo("  ")).toBe("¡Hola!");
  });
});

describe("textos fijos", () => {
  it("el error de guardado dice qué hacer y el aviso de sugerido se explica", () => {
    expect(ERROR_GUARDAR).toBe("No se pudo guardar. Revisá la conexión a internet y probá de nuevo.");
    expect(AVISO_SUGERIDO).toBe("⚠ Monto sugerido: igual que los meses anteriores");
  });

  it("los estados de la pantalla principal hablan claro", () => {
    expect(CARGANDO).toBe("Cargando…");
    expect(ERROR_CARGA).toBe("No se pudieron cargar tus gastos. Probá de nuevo en un rato.");
    expect(SIN_GASTOS).toBe("Todavía no cargaste ningún gasto.");
    expect(NADA_PENDIENTE).toBe("No tenés nada para pagar por ahora.");
  });
});

describe("cuenta", () => {
  it("dice con qué mail entró y cómo avisar si no pudo salir", () => {
    expect(entrasteCon("usuaria@test.dev")).toBe("Entraste con usuaria@test.dev");
    expect(ERROR_SALIR).toBe("No se pudo salir. Revisá la conexión a internet y probá de nuevo.");
  });
});
