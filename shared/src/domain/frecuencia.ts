import { mesesEntre, sumarMeses, type Mes } from "./mes.js";

export const FRECUENCIAS = ["mensual", "bimestral", "trimestral", "semestral", "anual"] as const;
export type Frecuencia = (typeof FRECUENCIAS)[number];

export const MESES_POR_FRECUENCIA = new Map<Frecuencia, number>([
  ["mensual", 1],
  ["bimestral", 2],
  ["trimestral", 3],
  ["semestral", 6],
  ["anual", 12],
]);

export const ETIQUETAS_FRECUENCIA = new Map<Frecuencia, string>([
  ["mensual", "Todos los meses"],
  ["bimestral", "Cada 2 meses"],
  ["trimestral", "Cada 3 meses"],
  ["semestral", "Cada 6 meses"],
  ["anual", "Una vez por año"],
]);

export interface Calendario {
  frecuencia: Frecuencia;
  desde: Mes;
  hasta: Mes | null;
}

export const venceEn = ({ frecuencia, desde, hasta }: Calendario, mes: Mes): boolean => {
  const distancia = mesesEntre(desde, mes);
  const dentroDelFin = hasta === null || mesesEntre(mes, hasta) >= 0;
  return distancia >= 0 && distancia % (MESES_POR_FRECUENCIA.get(frecuencia) ?? 1) === 0 && dentroDelFin;
};

export const mesesQueVence = (calendario: Calendario, desde: Mes, hasta: Mes): Mes[] =>
  Array.from({ length: Math.max(mesesEntre(desde, hasta) + 1, 0) }, (_, indice) => sumarMeses(desde, indice))
    .filter((mes) => venceEn(calendario, mes));
