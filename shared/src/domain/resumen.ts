import type { GastoDTO, ItemListaDTO } from "../dtos.js";
import { estaPendiente, grupoDe, montosPorMoneda, rangoLoQueViene } from "./loQueViene.js";
import { mesDe, type IsoDate, type Mes } from "./mes.js";
import type { Totales } from "./totales.js";
import { porFechaYNombre, type VencimientoVista } from "./vencimientos.js";

const PORCENTAJE_COMPLETO = 100;
const CASI_COMPLETO = 99;

export interface ParteDeTipo {
  tipo: ItemListaDTO;
  monto: number;
  porcentaje: number;
  incluyeSugerido: boolean;
}

export interface ResumenInicio {
  mes: Mes;
  quedan: Totales;
  sugeridos: number;
  pagado: Totales;
  totalDelMes: Totales;
  porcentajePagado: number;
  vencidos: VencimientoVista[];
  totalVencido: Totales;
  vencidoIncluyeSugerido: boolean;
  estaSemana: VencimientoVista[];
  totalEstaSemana: Totales;
  estaSemanaIncluyeSugerido: boolean;
  sinMonto: VencimientoVista[];
  porTipo: ParteDeTipo[];
  delCalendario: VencimientoVista[];
}

export const porcentajePagado = (pagado: number, total: number, quedaAlgo: boolean): number => {
  if (total === 0) return 0;
  const porcentaje = Math.floor((pagado * PORCENTAJE_COMPLETO) / total);
  return quedaAlgo ? Math.min(porcentaje, CASI_COMPLETO) : porcentaje;
};

const porcentajeDe = (monto: number, total: number): number =>
  total === 0 ? 0 : Math.round((monto * PORCENTAJE_COMPLETO) / total);

const sumarTotales = (a: Totales, b: Totales): Totales => ({ ARS: a.ARS + b.ARS, USD: a.USD + b.USD });

const sumarMontos = (vistas: VencimientoVista[]): number => vistas.reduce((total, { monto }) => total + (monto ?? 0), 0);

const enPesosConMonto = ({ monto, gasto }: VencimientoVista): boolean => monto !== null && gasto.moneda === "ARS";

const tieneSugerido = (vistas: VencimientoVista[]): boolean => vistas.some(({ montoSugerido }) => montoSugerido);

const quedaEnPesosOSinMonto = ({ gasto, monto }: VencimientoVista): boolean => monto === null || gasto.moneda === "ARS";

export const repartirPorTipo = (delMes: VencimientoVista[], tipos: ItemListaDTO[]): ParteDeTipo[] => {
  const enPesos = delMes.filter(enPesosConMonto);
  const total = sumarMontos(enPesos);
  return tipos
    .map((tipo) => ({ tipo, vistas: enPesos.filter(({ gasto }) => gasto.tipoId === tipo.id) }))
    .filter(({ vistas }) => vistas.length > 0)
    .map(({ tipo, vistas }) => {
      const monto = sumarMontos(vistas);
      return { tipo, monto, porcentaje: porcentajeDe(monto, total), incluyeSugerido: tieneSugerido(vistas) };
    })
    .sort((a, b) => b.monto - a.monto || a.tipo.orden - b.tipo.orden);
};

export const rangoDelResumen = (gastos: GastoDTO[], hoy: IsoDate, mes: Mes): { desde: Mes; hasta: Mes } => {
  const { desde, hasta } = rangoLoQueViene(gastos, hoy);
  return { desde, hasta: mes > hasta ? mes : hasta };
};

export const resumirInicio = (vistas: VencimientoVista[], tipos: ItemListaDTO[], hoy: IsoDate, mes: Mes = mesDe(hoy)): ResumenInicio => {
  const delMes = vistas.filter((vista) => vista.mes === mes && !vista.noSePaga);
  const pendientes = delMes.filter(estaPendiente);
  const quedan = montosPorMoneda(pendientes);
  const pagado = montosPorMoneda(delMes.filter((vista) => vista.pagado));
  const totalDelMes = sumarTotales(quedan, pagado);
  const vencidos = vistas.filter(({ vencido }) => vencido).sort(porFechaYNombre);
  const estaSemana = vistas.filter((vista) => estaPendiente(vista) && grupoDe(vista.fecha, hoy) === "estaSemana");
  return {
    mes,
    quedan,
    sugeridos: pendientes.filter(({ montoSugerido }) => montoSugerido).length,
    pagado,
    totalDelMes,
    porcentajePagado: porcentajePagado(pagado.ARS, totalDelMes.ARS, pendientes.some(quedaEnPesosOSinMonto)),
    vencidos,
    totalVencido: montosPorMoneda(vencidos),
    vencidoIncluyeSugerido: tieneSugerido(vencidos),
    estaSemana,
    totalEstaSemana: montosPorMoneda(estaSemana),
    estaSemanaIncluyeSugerido: tieneSugerido(estaSemana),
    sinMonto: pendientes.filter(({ monto }) => monto === null),
    porTipo: repartirPorTipo(delMes, tipos),
    delCalendario: vistas.filter((vista) => mesDe(vista.fecha) === mes && !vista.noSePaga),
  };
};
