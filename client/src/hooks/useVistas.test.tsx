import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { SIN_FILTROS, type Filtros, type GrupoLoQueViene } from "@duely/shared";
import { MEDIOS, MEDIO_VISA, TIPOS, TIPO_SEGUROS, anotado, gasto } from "../testing/fixtures.js";
import { crearWrapper } from "../testing/renderWithProviders.js";
import { rutasDeDatos, stubApi } from "../testing/stubApi.js";
import { useVistas } from "./useVistas.js";

const EDENOR = gasto("g-edenor", "Edenor", { diaHabitual: 20 });
const METROGAS = gasto("g-metrogas", "Metrogas", { diaHabitual: 9 });
const SEGURO = gasto("g-seguro", "Seguro del auto", { tipoId: TIPO_SEGUROS.id, medioId: MEDIO_VISA.id, diaHabitual: 28 });

const pagado = (gastoId: string, mes: string, monto: number, fecha: string) =>
  anotado(mes, monto, { gastoId, fecha, pagado: true, pagadoEn: `${fecha}T12:00:00.000Z` });

const ANOTADOS = [
  pagado(EDENOR.id, "2026-10", 40000, "2026-10-20"),
  anotado("2026-11", 48300, { gastoId: EDENOR.id, fecha: "2026-11-20" }),
  pagado(METROGAS.id, "2026-10", 30000, "2026-10-09"),
  pagado(METROGAS.id, "2026-11", 30000, "2026-11-09"),
  pagado(SEGURO.id, "2026-10", 92000, "2026-10-28"),
  pagado(SEGURO.id, "2026-11", 92000, "2026-11-28"),
];

const resumenDeGrupos = (grupos: GrupoLoQueViene[]) =>
  grupos.map(({ grupo, items }) => [grupo, items.map(({ gasto: { nombre }, mes }) => `${nombre} ${mes}`)]);

const renderVistas = (filtros: Filtros) =>
  renderHook(() => useVistas(filtros), { wrapper: crearWrapper({}) });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-05T15:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useVistas", () => {
  it("mientras carga lo dice", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => undefined)));
    const { result } = renderVistas(SIN_FILTROS);
    expect(result.current.isLoading).toBe(true);
  });

  it("el resumen dice lo mismo que Lo que viene", async () => {
    stubApi(new Map(rutasDeDatos({ tipos: TIPOS, medios: MEDIOS, gastos: [EDENOR, METROGAS, SEGURO], anotados: ANOTADOS })));
    const { result } = renderVistas(SIN_FILTROS);
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const diciembre = result.current.inicioDe("2026-12");
    expect(diciembre.mes).toBe("2026-12");
    expect(diciembre.quedan).toEqual(result.current.loQueViene.resumen.quedan);
    expect(diciembre.sinMonto).toHaveLength(result.current.loQueViene.resumen.faltanMontos);
  });

  it("el resumen de un mes que viene arma sus vencimientos aunque estén lejos", async () => {
    stubApi(new Map(rutasDeDatos({ tipos: TIPOS, medios: MEDIOS, gastos: [EDENOR, METROGAS, SEGURO], anotados: ANOTADOS })));
    const { result } = renderVistas(SIN_FILTROS);
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const marzo = result.current.inicioDe("2027-03");
    expect(marzo.mes).toBe("2027-03");
    expect(marzo.delCalendario.map(({ gasto: { nombre }, fecha }) => `${nombre} ${fecha}`)).toEqual([
      "Metrogas 2027-03-09", "Edenor 2027-03-20", "Seguro del auto 2027-03-28",
    ]);
  });

  it("el resumen de un mes que pasó muestra lo que se pagó", async () => {
    stubApi(new Map(rutasDeDatos({ tipos: TIPOS, medios: MEDIOS, gastos: [EDENOR, METROGAS, SEGURO], anotados: ANOTADOS })));
    const { result } = renderVistas(SIN_FILTROS);
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const octubre = result.current.inicioDe("2026-10");
    expect(octubre.pagado).toEqual({ ARS: 162000, USD: 0 });
    expect(octubre.quedan).toEqual({ ARS: 0, USD: 0 });
    expect(octubre.porcentajePagado).toBe(100);
  });

  it("arma lo que viene agrupado por urgencia y el resumen del mes", async () => {
    stubApi(new Map(rutasDeDatos({ tipos: TIPOS, medios: MEDIOS, gastos: [EDENOR, METROGAS, SEGURO], anotados: ANOTADOS })));
    const { result } = renderVistas(SIN_FILTROS);
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.hoy).toBe("2026-12-05");
    expect(result.current.sinGastos).toBe(false);
    expect(resumenDeGrupos(result.current.loQueViene.grupos)).toEqual([
      ["yaVencio", ["Edenor 2026-11"]],
      ["estaSemana", ["Metrogas 2026-12"]],
      ["masAdelante", ["Edenor 2026-12", "Seguro del auto 2026-12"]],
    ]);
    expect(result.current.loQueViene.resumen).toMatchObject({
      mes: "2026-12",
      quedan: { ARS: 122000, USD: 0 },
      quedanIncluyeSugerido: true,
      faltanMontos: 1,
      vencidoAnterior: { ARS: 48300, USD: 0 },
    });
  });

  it("con un filtro de tipo, solo muestra y suma esos gastos", async () => {
    stubApi(new Map(rutasDeDatos({ tipos: TIPOS, medios: MEDIOS, gastos: [EDENOR, METROGAS, SEGURO], anotados: ANOTADOS })));
    const { result } = renderVistas({ tipoId: TIPO_SEGUROS.id, medioId: null });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(resumenDeGrupos(result.current.loQueViene.grupos)).toEqual([["masAdelante", ["Seguro del auto 2026-12"]]]);
    expect(result.current.loQueViene.resumen).toMatchObject({ quedan: { ARS: 92000, USD: 0 }, faltanMontos: 0, vencidoAnterior: { ARS: 0, USD: 0 } });
  });

  it("arma la planilla de un año, agrupada por medio de pago", async () => {
    stubApi(new Map(rutasDeDatos({ tipos: TIPOS, medios: MEDIOS, gastos: [EDENOR, METROGAS, SEGURO], anotados: ANOTADOS })));
    const { result } = renderVistas(SIN_FILTROS);
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const planilla = result.current.planillaDe(2026);
    expect(planilla.grupos.map(({ medio, filas }) => [medio.nombre, filas.map(({ gasto: { nombre } }) => nombre)])).toEqual([
      ["Visa 1234", ["Seguro del auto"]],
      ["Transferencia", ["Edenor", "Metrogas"]],
    ]);
    expect(planilla.totales[9].total).toEqual({ ARS: 162000, USD: 0 });
  });

  it("sin gastos lo avisa", async () => {
    stubApi(new Map(rutasDeDatos({ tipos: TIPOS, medios: MEDIOS, gastos: [], anotados: [] })));
    const { result } = renderVistas(SIN_FILTROS);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.sinGastos).toBe(true);
    expect(result.current.loQueViene.grupos).toEqual([]);
  });

  it("si falla un pedido, lo avisa", async () => {
    stubApi(new Map(rutasDeDatos({ tipos: TIPOS, medios: MEDIOS, gastos: [], anotados: [] }).filter(([ruta]) => ruta !== "GET /api/gastos")));
    const { result } = renderVistas(SIN_FILTROS);
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
