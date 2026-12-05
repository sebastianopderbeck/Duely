import type { GastoDTO, ItemListaDTO } from "../dtos.js";
import { sumarMeses, type Mes } from "./mes.js";
import { sumarPorMoneda, type Totales } from "./totales.js";
import type { VencimientoVista } from "./vencimientos.js";

const MESES_POR_ANIO = 12;

export interface CeldaPlanilla {
  mes: Mes;
  vista: VencimientoVista | null;
}

export interface FilaPlanilla {
  gasto: GastoDTO;
  celdas: CeldaPlanilla[];
}

export interface TotalMes {
  mes: Mes;
  total: Totales;
  incluyeSugerido: boolean;
  vacio: boolean;
}

export interface GrupoPlanilla {
  medio: ItemListaDTO;
  filas: FilaPlanilla[];
  subtotales: TotalMes[];
}

export interface Planilla {
  meses: Mes[];
  grupos: GrupoPlanilla[];
  totales: TotalMes[];
}

export interface ArmarPlanillaInput {
  anio: number;
  gastos: GastoDTO[];
  medios: ItemListaDTO[];
  vistas: VencimientoVista[];
}

export const mesesDelAnio = (anio: number): Mes[] =>
  Array.from({ length: MESES_POR_ANIO }, (_, indice) => sumarMeses(`${anio}-01`, indice));

const suma = (vista: VencimientoVista | null): vista is VencimientoVista =>
  vista !== null && !vista.noSePaga && vista.monto !== null;

const totalDelMes = (mes: Mes, vistas: (VencimientoVista | null)[]): TotalMes => {
  const sumables = vistas.filter(suma);
  return {
    mes,
    total: sumarPorMoneda(sumables.map(({ gasto: { moneda }, monto }) => ({ moneda, monto: monto ?? 0 }))),
    incluyeSugerido: sumables.some(({ montoSugerido }) => montoSugerido),
    vacio: sumables.length === 0,
  };
};

const totalesPorMes = (meses: Mes[], filas: FilaPlanilla[]): TotalMes[] =>
  meses.map((mes, indice) => totalDelMes(mes, filas.map(({ celdas }) => celdas[indice].vista)));

export const armarPlanilla = ({ anio, gastos, medios, vistas }: ArmarPlanillaInput): Planilla => {
  const meses = mesesDelAnio(anio);
  const delAnio = vistas.filter(({ mes }) => meses.includes(mes));
  const filaDe = (gasto: GastoDTO): FilaPlanilla => ({
    gasto,
    celdas: meses.map((mes) => ({ mes, vista: delAnio.find((vista) => vista.gasto.id === gasto.id && vista.mes === mes) ?? null })),
  });
  const conVencimientos = gastos.filter((gasto) => delAnio.some((vista) => vista.gasto.id === gasto.id));
  const grupos = [...medios]
    .sort((a, b) => a.orden - b.orden)
    .map((medio) => {
      const filas = conVencimientos
        .filter(({ medioId }) => medioId === medio.id)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
        .map(filaDe);
      return { medio, filas, subtotales: totalesPorMes(meses, filas) };
    })
    .filter(({ filas }) => filas.length > 0);
  return { meses, grupos, totales: totalesPorMes(meses, grupos.flatMap(({ filas }) => filas)) };
};
