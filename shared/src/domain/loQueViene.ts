import type { GastoDTO } from "../dtos.js";
import { finDelHorizonte } from "./horizonte.js";
import { mesDe, sumarDias, type IsoDate, type Mes } from "./mes.js";
import { sumarPorMoneda, type Totales } from "./totales.js";
import type { VencimientoVista } from "./vencimientos.js";

export const DIAS_ESTA_SEMANA = 7;

export type Grupo = "yaVencio" | "estaSemana" | "masAdelante";

export const TITULOS_GRUPO = new Map<Grupo, string>([
  ["yaVencio", "Ya venció"],
  ["estaSemana", "Esta semana"],
  ["masAdelante", "Más adelante"],
]);

export const ORDEN_DE_GRUPOS: Grupo[] = ["yaVencio", "estaSemana", "masAdelante"];

export interface GrupoLoQueViene {
  grupo: Grupo;
  items: VencimientoVista[];
}

export interface ResumenDelMes {
  mes: Mes;
  quedan: Totales;
  quedanIncluyeSugerido: boolean;
  faltanMontos: number;
  vencidoAnterior: Totales;
  pagados: VencimientoVista[];
  totalPagado: Totales;
}

export const estaPendiente = ({ pagado, noSePaga }: VencimientoVista): boolean => !pagado && !noSePaga;

const tieneMonto = ({ monto }: VencimientoVista): boolean => monto !== null;

export const montosPorMoneda = (vistas: VencimientoVista[]): Totales =>
  sumarPorMoneda(vistas.filter(tieneMonto).map(({ gasto: { moneda }, monto }) => ({ moneda, monto: monto ?? 0 })));

export const grupoDe = (fecha: IsoDate, hoy: IsoDate): Grupo => {
  if (fecha < hoy) return "yaVencio";
  return fecha <= sumarDias(hoy, DIAS_ESTA_SEMANA) ? "estaSemana" : "masAdelante";
};

export const agruparLoQueViene = (vistas: VencimientoVista[], hoy: IsoDate): GrupoLoQueViene[] => {
  const horizonte = finDelHorizonte(hoy);
  const visibles = vistas.filter((vista) => estaPendiente(vista) && vista.fecha <= horizonte);
  return ORDEN_DE_GRUPOS
    .map((grupo) => ({ grupo, items: visibles.filter(({ fecha }) => grupoDe(fecha, hoy) === grupo) }))
    .filter(({ items }) => items.length > 0);
};

export const resumirMes = (vistas: VencimientoVista[], hoy: IsoDate): ResumenDelMes => {
  const mes = mesDe(hoy);
  const delMes = vistas.filter((vista) => vista.mes === mes);
  const pendientes = delMes.filter(estaPendiente);
  const pagados = delMes.filter(({ pagado }) => pagado);
  const vencidosAnteriores = vistas.filter((vista) => vista.mes < mes && vista.vencido);
  return {
    mes,
    quedan: montosPorMoneda(pendientes),
    quedanIncluyeSugerido: pendientes.some(({ montoSugerido }) => montoSugerido),
    faltanMontos: pendientes.filter((vista) => !tieneMonto(vista)).length,
    vencidoAnterior: montosPorMoneda(vencidosAnteriores),
    pagados,
    totalPagado: montosPorMoneda(pagados),
  };
};

export const rangoLoQueViene = (gastos: GastoDTO[], hoy: IsoDate): { desde: Mes; hasta: Mes } => {
  const mesActual = mesDe(hoy);
  const desde = gastos.map((gasto) => gasto.desde).reduce((menor, mes) => (mes < menor ? mes : menor), mesActual);
  return { desde, hasta: mesDe(finDelHorizonte(hoy)) };
};
