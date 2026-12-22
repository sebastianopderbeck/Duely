import { describe, expect, it } from "vitest";
import { TOTALES_EN_CERO, porFechaYNombre, resumirInicio, type ResumenInicio } from "@duely/shared";
import { TIPOS, TIPO_CASA, gasto, vista } from "../testing/fixtures.js";
import {
  LEYENDA_CALENDARIO,
  anchoDeBarra,
  marcaFaltanMontos,
  avisosDelInicio,
  listarNombres,
  marcaSugeridos,
  textoAvance,
  textoDolares,
  textoMesAnterior,
  textoMesSiguiente,
  textoParte,
  textoPorcentaje,
  textoPorcentajeParte,
  textoVolverAlMes,
  tituloCalendario,
  tituloDelMes,
  tituloPlataPorTipo,
  tituloQuedan,
} from "./resumen.js";

const HOY = "2026-12-05";

const inicio = (extra: Partial<ResumenInicio> = {}): ResumenInicio => ({
  mes: "2026-12",
  quedan: TOTALES_EN_CERO,
  sugeridos: 0,
  pagado: TOTALES_EN_CERO,
  totalDelMes: TOTALES_EN_CERO,
  porcentajePagado: 0,
  vencidos: [],
  totalVencido: TOTALES_EN_CERO,
  vencidoIncluyeSugerido: false,
  estaSemana: [],
  totalEstaSemana: TOTALES_EN_CERO,
  estaSemanaIncluyeSugerido: false,
  sinMonto: [],
  porTipo: [],
  delCalendario: [],
  ...extra,
});

const edenor = gasto("edenor", "Edenor");
const delMes = (nombre: string) => vista(gasto(nombre, nombre), "2026-12", "2026-12-10");

const VISTAS = [
  vista(edenor, "2026-11", "2026-11-20", { monto: 48300, vencido: true }),
  vista(gasto("telecentro", "Telecentro"), "2026-12", "2026-12-05", { monto: 15000 }),
  vista(gasto("metrogas", "Metrogas"), "2026-12", "2026-12-09", { monto: 31200 }),
  vista(gasto("aysa", "Aysa"), "2026-12", "2026-12-11", { monto: null, estado: "faltaMonto" }),
  vista(edenor, "2026-12", "2026-12-20", { monto: null, estado: "faltaMonto" }),
].sort(porFechaYNombre);

const campos = ({ clave, titulo, valor, detalle, boton, tono }: ReturnType<typeof avisosDelInicio>[number]) =>
  [clave, titulo, valor, detalle, boton, tono];

describe("tarjeta principal", () => {
  it("dice cuánto queda en el mes", () => {
    expect(tituloQuedan("2026-12")).toBe("Te queda pagar en diciembre");
  });

  it.each([
    [0, null],
    [1, "≈ incluye 1 monto sugerido"],
    [2, "≈ incluye 2 montos sugeridos"],
  ])("con %i sugeridos la marca es %s", (cantidad, marca) => {
    expect(marcaSugeridos(cantidad)).toBe(marca);
  });

  it.each([
    [0, null],
    [1, "Falta anotar 1 monto"],
    [2, "Faltan anotar 2 montos"],
  ])("con %i montos sin anotar la marca es %s", (cantidad, marca) => {
    expect(marcaFaltanMontos(cantidad)).toBe(marca);
  });

  it("cuenta lo pagado contra el total del mes", () => {
    const resumen = inicio({ pagado: { ARS: 8000, USD: 0 }, totalDelMes: { ARS: 146200, USD: 0 } });
    expect(textoAvance(resumen)).toBe("Ya pagaste $ 8.000 de $ 146.200");
  });

  it("sin montos en el mes no muestra el avance", () => {
    expect(textoAvance(inicio())).toBeNull();
  });

  it("dice el porcentaje pagado", () => {
    expect(textoPorcentaje(5)).toBe("5 % pagado");
  });

  it("los dólares van aparte", () => {
    expect(textoDolares(inicio({ quedan: { ARS: 0, USD: 12 } }))).toBe("Aparte, en dólares: te quedan US$ 12");
    expect(textoDolares(inicio({ quedan: { ARS: 1000, USD: 0 } }))).toBeNull();
  });
});

describe("listarNombres", () => {
  it.each([
    [["Aysa"], "Aysa"],
    [["Aysa", "Edenor"], "Aysa y Edenor"],
    [["Aysa", "Edenor", "Gas"], "Aysa, Edenor y Gas"],
    [["Aysa", "Edenor", "Gas", "Luz", "Agua"], "Aysa, Edenor, Gas y 2 más"],
  ])("con %j dice %s", (lista, texto) => {
    expect(listarNombres(lista.map(delMes), HOY)).toBe(texto);
  });

  it("aclara si es de otro mes", () => {
    expect(listarNombres([vista(edenor, "2026-11", "2026-11-20")], HOY)).toBe("Edenor de noviembre");
  });
});

describe("avisosDelInicio", () => {
  it("arma los tres avisos del mes", () => {
    expect(avisosDelInicio(resumirInicio(VISTAS, TIPOS, HOY), HOY).map(campos)).toEqual([
      ["vencido", "Ya venció", "$ 48.300", "Edenor de noviembre", "Ver cuáles", "error"],
      ["estaSemana", "Esta semana vencen", "3 gastos", "$ 46.200 y 1 sin monto", "Ver cuáles", "normal"],
      ["faltaMonto", "Falta anotar", "2 montos", "Aysa y Edenor", "Anotarlos", "sugerido"],
    ]);
  });

  it.each([
    [inicio({ estaSemana: [delMes("A")], totalEstaSemana: { ARS: 46200, USD: 0 } }), "$ 46.200 en total"],
    [inicio({ estaSemana: [vista(edenor, "2026-12", "2026-12-08", { monto: null })] }), "1 sin monto"],
    [inicio({ estaSemana: [delMes("A")], totalEstaSemana: { ARS: 92000, USD: 0 }, estaSemanaIncluyeSugerido: true }), "≈ $ 92.000 en total"],
  ])("esta semana detalla %#", (resumen, detalle) => {
    expect(avisosDelInicio(resumen, HOY)[1].detalle).toBe(detalle);
  });

  it("un gasto solo va en singular", () => {
    const resumen = inicio({ estaSemana: [delMes("A")], totalEstaSemana: { ARS: 1000, USD: 0 }, sinMonto: [delMes("B")] });
    const [, estaSemana, faltaMonto] = avisosDelInicio(resumen, HOY);
    expect(estaSemana.valor).toBe("1 gasto");
    expect(faltaMonto.valor).toBe("1 monto");
  });

  it("marca lo vencido que incluye un sugerido", () => {
    const resumen = inicio({ vencidos: [delMes("A")], totalVencido: { ARS: 92000, USD: 0 }, vencidoIncluyeSugerido: true });
    expect(avisosDelInicio(resumen, HOY)[0].valor).toBe("≈ $ 92.000");
  });

  it("lo vencido sin monto cuenta los gastos", () => {
    const resumen = inicio({ vencidos: [vista(edenor, "2026-11", "2026-11-20", { monto: null, vencido: true })] });
    expect(avisosDelInicio(resumen, HOY)[0].valor).toBe("1 gasto");
  });

  it("en otro mes no avisa nada, porque los avisos hablan de hoy", () => {
    expect(avisosDelInicio(resumirInicio(VISTAS, TIPOS, HOY, "2026-11"), HOY)).toEqual([]);
    expect(avisosDelInicio(resumirInicio(VISTAS, TIPOS, HOY, "2027-01"), HOY)).toEqual([]);
  });

  it("sin nada que avisar lo dice tranquilo", () => {
    expect(avisosDelInicio(inicio(), HOY).map(campos)).toEqual([
      ["vencido", "Ya venció", null, "No tenés nada vencido", null, "tranquilo"],
      ["estaSemana", "Esta semana vencen", null, "Esta semana no vence nada", null, "tranquilo"],
      ["faltaMonto", "Falta anotar", null, "Están todos los montos anotados", null, "tranquilo"],
    ]);
  });
});

describe("cambiar de mes", () => {
  it("titula el mes con su año", () => {
    expect(tituloDelMes("2026-12")).toBe("Diciembre 2026");
  });

  it.each([
    ["2026-12", "← Noviembre", "Enero →"],
    ["2027-01", "← Diciembre", "Febrero →"],
  ])("desde %s ofrece ir a %s y a %s", (mes, anterior, siguiente) => {
    expect(textoMesAnterior(mes)).toBe(anterior);
    expect(textoMesSiguiente(mes)).toBe(siguiente);
  });

  it("en el mes de hoy no ofrece volver", () => {
    expect(textoVolverAlMes("2026-12", HOY)).toBeNull();
  });

  it.each(["2026-11", "2027-03"])("desde %s ofrece volver al mes de hoy", (mes) => {
    expect(textoVolverAlMes(mes, HOY)).toBe("Volver a diciembre");
  });
});

describe("calendario y reparto", () => {
  it("titula el calendario con el mes", () => {
    expect(tituloCalendario("2026-12")).toBe("Diciembre, día por día");
  });

  it("explica cada color del calendario", () => {
    expect(LEYENDA_CALENDARIO).toEqual([
      { aspecto: "pagado", texto: "Pagado" },
      { aspecto: "normal", texto: "Por pagar" },
      { aspecto: "sugerido", texto: "Sugerido" },
      { aspecto: "faltaMonto", texto: "Falta el monto" },
      { aspecto: "vencido", texto: "Venció" },
    ]);
  });

  it("pregunta en qué se va la plata del mes", () => {
    expect(tituloPlataPorTipo("2026-12")).toBe("¿En qué se va la plata de diciembre?");
  });

  it("marca la parte que incluye un sugerido", () => {
    expect(textoParte({ tipo: TIPO_CASA, monto: 92000, porcentaje: 63, incluyeSugerido: true })).toBe("≈ $ 92.000");
    expect(textoParte({ tipo: TIPO_CASA, monto: 46200, porcentaje: 32, incluyeSugerido: false })).toBe("$ 46.200");
  });

  it("dice el porcentaje de cada parte", () => {
    expect(textoPorcentajeParte(63)).toBe("63 %");
  });

  it.each([
    [92000, 92000, 100],
    [46200, 92000, 50.21739130434783],
    [0, 0, 0],
  ])("la barra de %i contra la mayor de %i mide %f %%", (monto, mayor, ancho) => {
    expect(anchoDeBarra(monto, mayor)).toBeCloseTo(ancho);
  });
});
