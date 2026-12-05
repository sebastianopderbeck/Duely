import { finDeMes, mesDe, sumarDias, type IsoDate } from "./mes.js";

export const DIAS_EXTRA_HORIZONTE = 14;

export const finDelHorizonte = (hoy: IsoDate): IsoDate => {
  const finDelMes = finDeMes(mesDe(hoy));
  const enDosSemanas = sumarDias(hoy, DIAS_EXTRA_HORIZONTE);
  return enDosSemanas > finDelMes ? enDosSemanas : finDelMes;
};
