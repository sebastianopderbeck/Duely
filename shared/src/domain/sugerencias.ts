import type { VencimientoDTO } from "../dtos.js";
import { diaDe, fechaEnMes, finDeMes, type IsoDate, type Mes } from "./mes.js";

const delMasRecienteAlMasViejo = (a: VencimientoDTO, b: VencimientoDTO): number => b.mes.localeCompare(a.mes);

const tieneMontoConfirmado = ({ monto, noSePaga }: VencimientoDTO): boolean => monto !== null && !noSePaga;

export const sugerirMonto = (anteriores: VencimientoDTO[]): number | null => {
  const [ultimo, anteultimo] = anteriores.filter(tieneMontoConfirmado).sort(delMasRecienteAlMasViejo);
  if (!ultimo || !anteultimo) return null;
  return ultimo.monto === anteultimo.monto ? ultimo.monto : null;
};

export const sugerirFecha = (mes: Mes, anteriores: VencimientoDTO[], diaHabitual: number | null): IsoDate => {
  const ultimaFecha = [...anteriores].sort(delMasRecienteAlMasViejo).find(({ fecha }) => fecha !== null)?.fecha ?? null;
  if (ultimaFecha !== null) return fechaEnMes(mes, diaDe(ultimaFecha));
  if (diaHabitual !== null) return fechaEnMes(mes, diaHabitual);
  return finDeMes(mes);
};
