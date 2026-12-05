import type { GastoDTO, VencimientoDTO } from "../dtos.js";
import { mesesQueVence } from "./frecuencia.js";
import { finDelHorizonte } from "./horizonte.js";
import { mesesEntre, type IsoDate, type Mes } from "./mes.js";
import { sugerirFecha, sugerirMonto } from "./sugerencias.js";

export type Estado = "noSePaga" | "pagado" | "anotado" | "sugerido" | "faltaMonto" | "todaviaNo";

export interface VencimientoVista {
  gasto: GastoDTO;
  mes: Mes;
  fecha: IsoDate;
  fechaSugerida: boolean;
  monto: number | null;
  montoSugerido: boolean;
  pagado: boolean;
  noSePaga: boolean;
  vencido: boolean;
  estado: Estado;
  anotado: VencimientoDTO | null;
}

export interface ArmarVencimientosInput {
  gastos: GastoDTO[];
  anotados: VencimientoDTO[];
  desde: Mes;
  hasta: Mes;
  hoy: IsoDate;
}

interface EstadoInput {
  anotado: VencimientoDTO | null;
  montoSugerido: number | null;
  fecha: IsoDate;
  horizonte: IsoDate;
}

export const claveVencimiento = (gastoId: string, mes: Mes): string => `${gastoId}|${mes}`;

const estadoDe = ({ anotado, montoSugerido, fecha, horizonte }: EstadoInput): Estado => {
  if (anotado?.noSePaga) return "noSePaga";
  if (anotado?.pagado) return "pagado";
  if (anotado?.monto != null) return "anotado";
  if (montoSugerido !== null) return "sugerido";
  return fecha <= horizonte ? "faltaMonto" : "todaviaNo";
};

const dentroDelRango = (mes: Mes, desde: Mes, hasta: Mes): boolean => mesesEntre(desde, mes) >= 0 && mesesEntre(mes, hasta) >= 0;

const mesMasNuevo = (a: Mes, b: Mes): Mes => (a > b ? a : b);

const mesesDelGasto = (gasto: GastoDTO, propios: VencimientoDTO[], desde: Mes, hasta: Mes): Mes[] => {
  const anotadosEnRango = propios.map(({ mes }) => mes).filter((mes) => dentroDelRango(mes, desde, hasta));
  const desdeQueLoCargo = mesMasNuevo(desde, gasto.cargadoEn);
  return [...new Set([...mesesQueVence(gasto, desdeQueLoCargo, hasta), ...anotadosEnRango])].sort();
};

const armarVista = (gasto: GastoDTO, mes: Mes, propios: VencimientoDTO[], hoy: IsoDate, horizonte: IsoDate): VencimientoVista => {
  const anotado = propios.find((item) => item.mes === mes) ?? null;
  const anteriores = propios.filter((item) => item.mes < mes);
  const noSePaga = anotado?.noSePaga ?? false;
  const pagado = anotado?.pagado ?? false;
  const montoAnotado = anotado?.monto ?? null;
  const montoSugerido = montoAnotado === null && !noSePaga ? sugerirMonto(anteriores) : null;
  const fecha = anotado?.fecha ?? sugerirFecha(mes, anteriores, gasto.diaHabitual);
  return {
    gasto,
    mes,
    fecha,
    fechaSugerida: anotado?.fecha == null,
    monto: montoAnotado ?? montoSugerido,
    montoSugerido: montoSugerido !== null,
    pagado,
    noSePaga,
    vencido: fecha < hoy && !pagado && !noSePaga,
    estado: estadoDe({ anotado, montoSugerido, fecha, horizonte }),
    anotado,
  };
};

export const porFechaYNombre = (a: VencimientoVista, b: VencimientoVista): number =>
  a.fecha.localeCompare(b.fecha) || a.gasto.nombre.localeCompare(b.gasto.nombre, "es");

export const armarVencimientos = ({ gastos, anotados, desde, hasta, hoy }: ArmarVencimientosInput): VencimientoVista[] => {
  const horizonte = finDelHorizonte(hoy);
  return gastos
    .flatMap((gasto) => {
      const propios = anotados.filter(({ gastoId }) => gastoId === gasto.id);
      return mesesDelGasto(gasto, propios, desde, hasta).map((mes) => armarVista(gasto, mes, propios, hoy, horizonte));
    })
    .sort(porFechaYNombre);
};
