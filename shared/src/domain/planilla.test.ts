import { describe, expect, it } from "vitest";
import { MEDIO_EFECTIVO, MEDIO_TRANSFERENCIA, MEDIO_VISA, MEDIOS, gasto, vista } from "./fixtures.test-helpers.js";
import { armarPlanilla, mesesDelAnio } from "./planilla.js";

const metrogas = gasto("metrogas", "Metrogas", { medioId: MEDIO_VISA.id });
const seguro = gasto("seguro", "Seguro camioneta", { medioId: MEDIO_VISA.id });
const edenor = gasto("edenor", "Edenor", { medioId: MEDIO_TRANSFERENCIA.id });
const netflix = gasto("netflix", "Netflix", { medioId: MEDIO_VISA.id, moneda: "USD" });
const viejo = gasto("viejo", "Gasto de 2025", { medioId: MEDIO_EFECTIVO.id, desde: "2025-01", hasta: "2025-12" });

const VISTAS = [
  vista(metrogas, "2026-11", "2026-11-10", { monto: 29400, pagado: true, estado: "pagado" }),
  vista(metrogas, "2026-12", "2026-12-09", { monto: 31200 }),
  vista(seguro, "2026-11", "2026-11-15", { monto: 92000, pagado: true, estado: "pagado" }),
  vista(seguro, "2026-12", "2026-12-15", { monto: 92000, montoSugerido: true, estado: "sugerido" }),
  vista(edenor, "2026-11", "2026-11-03", { monto: null, noSePaga: true, estado: "noSePaga" }),
  vista(edenor, "2026-12", "2026-12-02", { monto: null, estado: "faltaMonto", vencido: true }),
  vista(netflix, "2026-12", "2026-12-04", { monto: 12 }),
  vista(viejo, "2025-06", "2025-06-10", { monto: 500 }),
];

const planilla = armarPlanilla({ anio: 2026, gastos: [seguro, edenor, metrogas, netflix, viejo], medios: MEDIOS, vistas: VISTAS });

describe("mesesDelAnio", () => {
  it("devuelve los doce meses", () => {
    expect(mesesDelAnio(2026)).toEqual([
      "2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06",
      "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12",
    ]);
  });
});

describe("armarPlanilla", () => {
  it("agrupa por medio en el orden de los medios y sin grupos vacíos", () => {
    expect(planilla.grupos.map(({ medio }) => medio.nombre)).toEqual(["Visa 1234", "Transferencia"]);
  });

  it("ordena las filas por nombre y solo incluye gastos con vencimientos en el año", () => {
    expect(planilla.grupos[0].filas.map(({ gasto: { nombre } }) => nombre)).toEqual(["Metrogas", "Netflix", "Seguro camioneta"]);
  });

  it("cada fila tiene 12 celdas, vacías donde no vence", () => {
    const fila = planilla.grupos[0].filas[0];
    expect(fila.celdas).toHaveLength(12);
    expect(fila.celdas[0]).toEqual({ mes: "2026-01", vista: null });
    expect(fila.celdas[11].vista?.monto).toBe(31200);
  });

  it("los subtotales suman pagados, anotados y sugeridos, por moneda", () => {
    const visa = planilla.grupos[0].subtotales;
    expect(visa[10]).toEqual({ mes: "2026-11", total: { ARS: 121400, USD: 0 }, incluyeSugerido: false, vacio: false });
    expect(visa[11]).toEqual({ mes: "2026-12", total: { ARS: 123200, USD: 12 }, incluyeSugerido: true, vacio: false });
  });

  it("no suma meses que no se pagan ni vencimientos sin monto", () => {
    const transferencia = planilla.grupos[1].subtotales;
    expect(transferencia[10]).toMatchObject({ vacio: true, total: { ARS: 0, USD: 0 } });
    expect(transferencia[11]).toMatchObject({ vacio: true });
  });

  it("el total del mes suma todos los grupos", () => {
    expect(planilla.totales[11]).toEqual({ mes: "2026-12", total: { ARS: 123200, USD: 12 }, incluyeSugerido: true, vacio: false });
    expect(planilla.totales[0]).toMatchObject({ vacio: true });
  });
});
