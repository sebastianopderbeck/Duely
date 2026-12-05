import type { Mes, VencimientoDTO, VencimientoInput } from "@vencimientos/shared";

const esDe = (gastoId: string, mes: Mes) => (anotado: VencimientoDTO): boolean =>
  anotado.gastoId === gastoId && anotado.mes === mes;

export const esInputVacio = ({ fecha, monto, pagado, noSePaga }: VencimientoInput): boolean =>
  fecha === null && monto === null && !pagado && !noSePaga;

export const buscarAnotado = (anotados: VencimientoDTO[], gastoId: string, mes: Mes): VencimientoDTO | null =>
  anotados.find(esDe(gastoId, mes)) ?? null;

export const reemplazarAnotado = (
  anotados: VencimientoDTO[], gastoId: string, mes: Mes, nuevo: VencimientoDTO | null,
): VencimientoDTO[] => {
  const otros = anotados.filter((anotado) => !esDe(gastoId, mes)(anotado));
  return nuevo === null ? otros : [...otros, nuevo];
};

export const anotadoOptimista = (
  gastoId: string, mes: Mes, input: VencimientoInput, previo: VencimientoDTO | null, ahora: Date,
): VencimientoDTO | null => {
  if (esInputVacio(input)) return null;
  const pagadoEn = input.pagado ? previo?.pagadoEn ?? ahora.toISOString() : null;
  return { gastoId, mes, ...input, pagadoEn };
};
