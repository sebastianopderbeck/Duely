import { describe, expect, it } from "vitest";
import { TIPOS, TIPO_SEGUROS, TIPO_SUSCRIPCIONES, gasto, vista } from "./fixtures.test-helpers.js";
import { resumirMes } from "./loQueViene.js";
import { porcentajePagado, rangoDelResumen, resumirInicio } from "./resumen.js";
import { TOTALES_EN_CERO } from "./totales.js";
import { porFechaYNombre, type VencimientoVista } from "./vencimientos.js";

const HOY = "2026-12-05";

const edenor = gasto("edenor", "Edenor");
const netflix = gasto("netflix", "Netflix", { tipoId: TIPO_SUSCRIPCIONES.id });
const gas = gasto("gas", "Gas");
const telecentro = gasto("telecentro", "Telecentro");
const metrogas = gasto("metrogas", "Metrogas");
const aysa = gasto("aysa", "Aysa");
const seguro = gasto("seguro", "Seguro camioneta", { tipoId: TIPO_SEGUROS.id });
const spotify = gasto("spotify", "Spotify", { tipoId: TIPO_SUSCRIPCIONES.id, moneda: "USD" });
const visa = gasto("visa", "Visa");

const edenorNov = vista(edenor, "2026-11", "2026-11-20", { monto: 48300, vencido: true });
const netflixPagado = vista(netflix, "2026-12", "2026-12-02", { monto: 8000, pagado: true, estado: "pagado" });
const gasNoSePaga = vista(gas, "2026-12", "2026-12-03", { monto: null, noSePaga: true, estado: "noSePaga" });
const telecentroHoy = vista(telecentro, "2026-12", "2026-12-05", { monto: 15000 });
const metrogasDic = vista(metrogas, "2026-12", "2026-12-09", { monto: 31200 });
const aysaSinMonto = vista(aysa, "2026-12", "2026-12-11", { monto: null, estado: "faltaMonto" });
const seguroSugerido = vista(seguro, "2026-12", "2026-12-15", { monto: 92000, montoSugerido: true, estado: "sugerido" });
const spotifyUsd = vista(spotify, "2026-12", "2026-12-18", { monto: 12 });
const edenorDic = vista(edenor, "2026-12", "2026-12-20", { monto: null, estado: "faltaMonto" });
const visaEnEnero = vista(visa, "2026-12", "2027-01-03", { monto: 50000 });

const VISTAS: VencimientoVista[] = [
  edenorNov, netflixPagado, gasNoSePaga, telecentroHoy, metrogasDic, aysaSinMonto, seguroSugerido, spotifyUsd, edenorDic, visaEnEnero,
].sort(porFechaYNombre);

const nombres = (items: VencimientoVista[]): string[] => items.map(({ gasto: { nombre } }) => nombre);

describe("resumirInicio", () => {
  const resumen = resumirInicio(VISTAS, TIPOS, HOY);

  it("es del mes de hoy", () => {
    expect(resumen.mes).toBe("2026-12");
  });

  it("suma lo que queda por moneda, igual que «Lo que viene»", () => {
    expect(resumen.quedan).toEqual({ ARS: 188200, USD: 12 });
    expect(resumen.quedan).toEqual(resumirMes(VISTAS, HOY).quedan);
    expect(resumen.sugeridos).toBe(1);
  });

  it("suma lo pagado y el total del mes", () => {
    expect(resumen.pagado).toEqual({ ARS: 8000, USD: 0 });
    expect(resumen.totalDelMes).toEqual({ ARS: 196200, USD: 12 });
    expect(resumen.porcentajePagado).toBe(4);
  });

  it("junta lo vencido de cualquier mes", () => {
    expect(resumen.vencidos).toEqual([edenorNov]);
    expect(resumen.totalVencido).toEqual({ ARS: 48300, USD: 0 });
    expect(resumen.vencidoIncluyeSugerido).toBe(false);
  });

  it("avisa si lo vencido incluye un sugerido", () => {
    const seguroVencido = vista(seguro, "2026-11", "2026-11-15", { monto: 92000, montoSugerido: true, estado: "sugerido", vencido: true });
    expect(resumirInicio([seguroVencido], TIPOS, HOY).vencidoIncluyeSugerido).toBe(true);
  });

  it("no llega al 100 % mientras falten montos por anotar", () => {
    const soloSinMonto = resumirInicio([netflixPagado, aysaSinMonto, edenorDic], TIPOS, HOY);
    expect(soloSinMonto.quedan.ARS).toBe(0);
    expect(soloSinMonto.porcentajePagado).toBe(99);
  });

  it("llega al 100 % cuando está todo pagado", () => {
    expect(resumirInicio([netflixPagado, gasNoSePaga], TIPOS, HOY).porcentajePagado).toBe(100);
  });

  it("toma lo pendiente de hoy a 7 días", () => {
    expect(nombres(resumen.estaSemana)).toEqual(["Telecentro", "Metrogas", "Aysa"]);
    expect(resumen.totalEstaSemana).toEqual({ ARS: 46200, USD: 0 });
    expect(resumen.estaSemanaIncluyeSugerido).toBe(false);
  });

  it("avisa si lo de esta semana incluye un sugerido", () => {
    const sugeridoEstaSemana = vista(seguro, "2026-12", "2026-12-08", { monto: 92000, montoSugerido: true, estado: "sugerido" });
    expect(resumirInicio([sugeridoEstaSemana], TIPOS, HOY).estaSemanaIncluyeSugerido).toBe(true);
  });

  it("lista lo del mes sin monto", () => {
    expect(nombres(resumen.sinMonto)).toEqual(["Aysa", "Edenor"]);
    expect(resumen.sinMonto).toHaveLength(resumirMes(VISTAS, HOY).faltanMontos);
  });

  it("arma el calendario por fecha y no por mes", () => {
    expect(nombres(resumen.delCalendario)).toEqual(["Netflix", "Telecentro", "Metrogas", "Aysa", "Seguro camioneta", "Spotify", "Edenor"]);
  });

  it("toma una factura de otro mes que vence en este", () => {
    const luzDeNoviembre = vista(gasto("luz", "Luz"), "2026-11", "2026-12-02", { monto: 100 });
    const conLuz = resumirInicio([...VISTAS, luzDeNoviembre].sort(porFechaYNombre), TIPOS, HOY);
    expect(conLuz.delCalendario).toContain(luzDeNoviembre);
    expect(conLuz.quedan).toEqual(resumen.quedan);
  });

  it("reparte por tipo, en pesos, de mayor a menor", () => {
    const partes = resumen.porTipo.map(({ tipo, monto, porcentaje, incluyeSugerido }) => [tipo.nombre, monto, porcentaje, incluyeSugerido]);
    expect(partes).toEqual([["Casa", 96200, 49, false], ["Seguros", 92000, 47, true], ["Suscripciones", 8000, 4, false]]);
  });

  it("resume un mes que ya pasó", () => {
    const noviembre = resumirInicio(VISTAS, TIPOS, HOY, "2026-11");
    expect(noviembre.mes).toBe("2026-11");
    expect(noviembre.quedan).toEqual({ ARS: 48300, USD: 0 });
    expect(noviembre.totalDelMes).toEqual({ ARS: 48300, USD: 0 });
    expect(nombres(noviembre.delCalendario)).toEqual(["Edenor"]);
    expect(noviembre.porTipo.map(({ tipo, monto }) => [tipo.nombre, monto])).toEqual([["Casa", 48300]]);
  });

  it("en un mes que viene, el calendario toma la factura de este mes que vence ahí", () => {
    const enero = resumirInicio(VISTAS, TIPOS, HOY, "2027-01");
    expect(enero.quedan).toEqual({ ARS: 0, USD: 0 });
    expect(nombres(enero.delCalendario)).toEqual(["Visa"]);
  });

  it("lo vencido y lo de esta semana siguen contando desde hoy en cualquier mes", () => {
    const noviembre = resumirInicio(VISTAS, TIPOS, HOY, "2026-11");
    expect(noviembre.vencidos).toEqual(resumen.vencidos);
    expect(noviembre.estaSemana).toEqual(resumen.estaSemana);
  });

  it("sin nada anotado da cero", () => {
    const vacio = resumirInicio([vista(gasto("a", "A"), "2026-12", "2026-12-10", { monto: null, estado: "faltaMonto" })], TIPOS, HOY);
    expect(vacio.totalDelMes).toEqual(TOTALES_EN_CERO);
    expect(vacio.porcentajePagado).toBe(0);
    expect(vacio.porTipo).toEqual([]);
  });
});

describe("rangoDelResumen", () => {
  const gastos = [gasto("a", "A", { desde: "2026-11" }), gasto("b", "B", { desde: "2026-03" })];

  it("en el mes de hoy es el mismo rango que «Lo que viene»", () => {
    expect(rangoDelResumen(gastos, HOY, "2026-12")).toEqual({ desde: "2026-03", hasta: "2026-12" });
  });

  it("en un mes que ya pasó no cambia el rango", () => {
    expect(rangoDelResumen(gastos, HOY, "2026-05")).toEqual({ desde: "2026-03", hasta: "2026-12" });
  });

  it("en un mes que viene llega hasta ese mes", () => {
    expect(rangoDelResumen(gastos, HOY, "2027-03")).toEqual({ desde: "2026-03", hasta: "2027-03" });
  });

  it("si el horizonte ya pasa al mes siguiente, no lo recorta", () => {
    expect(rangoDelResumen(gastos, "2026-12-25", "2026-12")).toEqual({ desde: "2026-03", hasta: "2027-01" });
  });
});

describe("porcentajePagado", () => {
  it.each([
    [0, 0, 0],
    [8000, 196200, 4],
    [996, 1000, 99],
    [1000, 1000, 100],
  ])("con %i pagado de %i da %i", (pagado, total, esperado) => {
    expect(porcentajePagado(pagado, total, false)).toBe(esperado);
  });

  it("si todavía queda algo no dice 100", () => {
    expect(porcentajePagado(1000, 1000, true)).toBe(99);
    expect(porcentajePagado(500, 1000, true)).toBe(50);
  });
});
