import { describe, expect, it } from "vitest";
import { gasto, vista } from "./fixtures.test-helpers.js";
import { ORDEN_DE_GRUPOS, agruparLoQueViene, grupoDe, rangoLoQueViene, resumirMes } from "./loQueViene.js";
import type { VencimientoVista } from "./vencimientos.js";

const HOY = "2026-12-05";

const edenor = gasto("edenor", "Edenor");
const metrogas = gasto("metrogas", "Metrogas");
const claro = gasto("claro", "Claro");
const aysa = gasto("aysa", "Aysa");
const seguro = gasto("seguro", "Seguro camioneta");
const netflix = gasto("netflix", "Netflix", { moneda: "USD" });

const edenorNoviembre = vista(edenor, "2026-11", "2026-11-03", { monto: 48300, vencido: true });
const metrogasHoy = vista(metrogas, "2026-12", "2026-12-05", { monto: 31200 });
const claroEnUnaSemana = vista(claro, "2026-12", "2026-12-12", { monto: 21000 });
const aysaSinMonto = vista(aysa, "2026-12", "2026-12-13", { monto: null, estado: "faltaMonto" });
const seguroSugerido = vista(seguro, "2026-12", "2026-12-20", { monto: 92000, montoSugerido: true, estado: "sugerido" });
const netflixPagado = vista(netflix, "2026-12", "2026-12-04", { monto: 12, pagado: true, estado: "pagado" });
const edenorNoSePaga = vista(edenor, "2026-12", "2026-12-03", { monto: null, noSePaga: true, estado: "noSePaga" });
const aysaEnero = vista(aysa, "2027-01", "2027-01-13", { monto: null, estado: "todaviaNo" });

const VISTAS: VencimientoVista[] = [
  edenorNoviembre, metrogasHoy, claroEnUnaSemana, aysaSinMonto, seguroSugerido, netflixPagado, edenorNoSePaga, aysaEnero,
];

const nombres = (items: VencimientoVista[]): string[] => items.map(({ gasto: { nombre } }) => nombre);

describe("agruparLoQueViene", () => {
  const grupos = agruparLoQueViene(VISTAS, HOY);

  it("arma los grupos en orden de urgencia", () => {
    expect(grupos.map(({ grupo }) => grupo)).toEqual(["yaVencio", "estaSemana", "masAdelante"]);
  });

  it("pone lo vencido de cualquier mes en ya venció", () => {
    expect(nombres(grupos[0].items)).toEqual(["Edenor"]);
  });

  it("pone lo de hoy y los próximos 7 días en esta semana", () => {
    expect(nombres(grupos[1].items)).toEqual(["Metrogas", "Claro"]);
  });

  it("pone el resto del horizonte en más adelante, también sin monto o sugerido", () => {
    expect(nombres(grupos[2].items)).toEqual(["Aysa", "Seguro camioneta"]);
  });

  it("no muestra pagados, meses que no se pagan ni lo que está más allá del horizonte", () => {
    const todos = grupos.flatMap(({ items }) => items);
    expect(todos).not.toContain(netflixPagado);
    expect(todos).not.toContain(edenorNoSePaga);
    expect(todos).not.toContain(aysaEnero);
  });

  it("no devuelve grupos vacíos", () => {
    expect(agruparLoQueViene([claroEnUnaSemana], HOY).map(({ grupo }) => grupo)).toEqual(["estaSemana"]);
  });

  it("a fin de mes incluye los primeros días del mes siguiente hasta el horizonte", () => {
    const enero8 = vista(claro, "2027-01", "2027-01-08", { monto: 21000 });
    const enero9 = vista(metrogas, "2027-01", "2027-01-09", { monto: 31200 });
    const items = agruparLoQueViene([enero8, enero9], "2026-12-25").flatMap((grupo) => grupo.items);
    expect(items).toEqual([enero8]);
  });
});

describe("resumirMes", () => {
  const resumen = resumirMes(VISTAS, HOY);

  it("es el resumen del mes de hoy", () => {
    expect(resumen.mes).toBe("2026-12");
  });

  it("suma lo que queda del mes, anotado y sugerido, por moneda", () => {
    expect(resumen.quedan).toEqual({ ARS: 31200 + 21000 + 92000, USD: 0 });
    expect(resumen.quedanIncluyeSugerido).toBe(true);
  });

  it("cuenta los vencimientos del mes que no tienen monto", () => {
    expect(resumen.faltanMontos).toBe(1);
  });

  it("suma aparte lo vencido de meses anteriores", () => {
    expect(resumen.vencidoAnterior).toEqual({ ARS: 48300, USD: 0 });
  });

  it("lista y suma lo pagado del mes", () => {
    expect(resumen.pagados).toEqual([netflixPagado]);
    expect(resumen.totalPagado).toEqual({ ARS: 0, USD: 12 });
  });

  it("pagar lo vencido de noviembre baja lo vencido y no cambia los pagados del mes", () => {
    const edenorPagado = { ...edenorNoviembre, pagado: true, vencido: false, estado: "pagado" as const };
    const despues = resumirMes(VISTAS.map((item) => (item === edenorNoviembre ? edenorPagado : item)), HOY);
    expect(despues.vencidoAnterior).toEqual({ ARS: 0, USD: 0 });
    expect(despues.pagados).toEqual([netflixPagado]);
  });
});

describe("rangoLoQueViene", () => {
  it("va desde el primer mes del gasto más viejo hasta el mes del fin del horizonte", () => {
    expect(rangoLoQueViene([gasto("a", "A", { desde: "2026-11" }), gasto("b", "B", { desde: "2026-03" })], "2026-12-25")).toEqual({ desde: "2026-03", hasta: "2027-01" });
  });

  it("sin gastos arranca en el mes de hoy", () => {
    expect(rangoLoQueViene([], HOY)).toEqual({ desde: "2026-12", hasta: "2026-12" });
  });
});

describe("grupoDe", () => {
  it.each([
    ["2026-12-04", "yaVencio"],
    ["2026-12-05", "estaSemana"],
    ["2026-12-12", "estaSemana"],
    ["2026-12-13", "masAdelante"],
  ])("con hoy 2026-12-05, el %s va en %s", (fecha, grupo) => {
    expect(grupoDe(fecha, "2026-12-05")).toBe(grupo);
  });

  it("los grupos van de lo más urgente a lo más lejano", () => {
    expect(ORDEN_DE_GRUPOS).toEqual(["yaVencio", "estaSemana", "masAdelante"]);
  });
});
