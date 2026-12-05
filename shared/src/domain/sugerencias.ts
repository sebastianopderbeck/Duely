import type { VencimientoDTO } from "../dtos.js";
import { diaDe, fechaEnMes, finDeMes, mesDe, type IsoDate, type Mes } from "./mes.js";

const delMasRecienteAlMasViejo = (a: VencimientoDTO, b: VencimientoDTO): number => b.mes.localeCompare(a.mes);

const tieneMontoConfirmado = ({ monto, noSePaga }: VencimientoDTO): boolean => monto !== null && !noSePaga;

export const sugerirMonto = (anteriores: VencimientoDTO[]): number | null => {
  const [ultimo, anteultimo] = anteriores.filter(tieneMontoConfirmado).sort(delMasRecienteAlMasViejo);
  if (!ultimo || !anteultimo) return null;
  return ultimo.monto === anteultimo.monto ? ultimo.monto : null;
};

const esFinDeMes = (fecha: IsoDate): boolean => fecha === finDeMes(mesDe(fecha));

const quedoRecortada = (fecha: IsoDate, diaHabitual: number | null): boolean =>
  esFinDeMes(fecha) && (diaHabitual === null || diaHabitual > diaDe(fecha));

const diaSugerido = (mes: Mes, diaHabitual: number | null): IsoDate =>
  diaHabitual === null ? finDeMes(mes) : fechaEnMes(mes, diaHabitual);

export const sugerirFecha = (mes: Mes, anteriores: VencimientoDTO[], diaHabitual: number | null): IsoDate => {
  const ultimaFecha = [...anteriores].sort(delMasRecienteAlMasViejo).find(({ fecha }) => fecha !== null)?.fecha ?? null;
  if (ultimaFecha === null || quedoRecortada(ultimaFecha, diaHabitual)) return diaSugerido(mes, diaHabitual);
  return fechaEnMes(mes, diaDe(ultimaFecha));
};
