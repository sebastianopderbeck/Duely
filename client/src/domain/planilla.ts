import { mesDe, type IsoDate, type Mes } from "@vencimientos/shared";

export const COLUMNA_GASTO = "Gasto";
export const TOTAL_DEL_MES = "Total del mes";

export const anioDe = (fecha: IsoDate): number => Number(fecha.slice(0, 4));

export const tituloPlanilla = (anio: number): string => `Planilla ${anio}`;

export const textoAnioAnterior = (anio: number): string => `← ${anio - 1}`;

export const textoAnioSiguiente = (anio: number): string => `${anio + 1} →`;

export const totalDe = (medio: string): string => `Total ${medio}`;

export const sinVencimientosEn = (anio: number): string => `No hay vencimientos en ${anio}.`;

export const mesParaVer = (meses: Mes[], hoy: IsoDate): Mes | null => {
  const mesDeHoy = mesDe(hoy);
  return meses.includes(mesDeHoy) ? mesDeHoy : null;
};
