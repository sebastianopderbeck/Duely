import { ETIQUETAS_FRECUENCIA, FRECUENCIAS, mesesDelAnio, nombreMesCapitalizado, type Frecuencia, type Mes, type Moneda } from "@vencimientos/shared";

export interface Opcion<T extends string = string> {
  id: T;
  nombre: string;
}

export type Termina = "no" | "si";

export interface PartesDelMes {
  anio: string;
  mes: string;
}

const MAXIMO_DE_BOTONES = 6;
const ANIOS_ANTES = 2;
const ANIOS_DESPUES = 3;

export const OPCIONES_MONEDA: Opcion<Moneda>[] = [{ id: "ARS", nombre: "Pesos" }, { id: "USD", nombre: "Dólares" }];

export const OPCIONES_FRECUENCIA: Opcion<Frecuencia>[] = FRECUENCIAS.map((frecuencia) => ({ id: frecuencia, nombre: ETIQUETAS_FRECUENCIA.get(frecuencia) ?? frecuencia }));

export const OPCIONES_TERMINA: Opcion<Termina>[] = [{ id: "no", nombre: "No" }, { id: "si", nombre: "Sí" }];

export const usaBotones = (cantidad: number): boolean => cantidad <= MAXIMO_DE_BOTONES;

export const partesDelMes = (mes: Mes): PartesDelMes => ({ anio: mes.slice(0, 4), mes: mes.slice(5, 7) });

export const armarMes = (anio: string, mes: string): Mes => `${anio}-${mes}`;

export const MESES_PARA_ELEGIR: Opcion[] = mesesDelAnio(2000).map((mes) => ({ id: partesDelMes(mes).mes, nombre: nombreMesCapitalizado(mes) }));

export const aniosParaElegir = (mesActual: Mes, valores: Mes[] = []): number[] => {
  const actual = Number(partesDelMes(mesActual).anio);
  const alrededor = Array.from({ length: ANIOS_ANTES + ANIOS_DESPUES + 1 }, (_, indice) => actual - ANIOS_ANTES + indice);
  const elegidos = valores.map((valor) => Number(partesDelMes(valor).anio));
  return [...new Set([...alrededor, ...elegidos])].sort((a, b) => a - b);
};
