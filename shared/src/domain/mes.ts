export type Mes = string;
export type IsoDate = string;

const MESES_POR_ANIO = 12;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

const dosDigitos = (valor: number): string => String(valor).padStart(2, "0");

const partesDeMes = (mes: Mes): { anio: number; numero: number } => {
  const [anio, numero] = mes.split("-").map(Number);
  return { anio, numero };
};

const indiceDeMes = (mes: Mes): number => {
  const { anio, numero } = partesDeMes(mes);
  return anio * MESES_POR_ANIO + (numero - 1);
};

const mesDeIndice = (indice: number): Mes => {
  const anio = Math.floor(indice / MESES_POR_ANIO);
  const numero = indice - anio * MESES_POR_ANIO + 1;
  return `${anio}-${dosDigitos(numero)}`;
};

export const sumarMeses = (mes: Mes, n: number): Mes => mesDeIndice(indiceDeMes(mes) + n);

export const mesesEntre = (desde: Mes, hasta: Mes): number => indiceDeMes(hasta) - indiceDeMes(desde);

export const mesDe = (fecha: IsoDate): Mes => fecha.slice(0, 7);

export const diaDe = (fecha: IsoDate): number => Number(fecha.slice(8, 10));

export const diasDelMes = (mes: Mes): number => {
  const { anio, numero } = partesDeMes(mes);
  return new Date(Date.UTC(anio, numero, 0)).getUTCDate();
};

export const fechaEnMes = (mes: Mes, dia: number): IsoDate => `${mes}-${dosDigitos(Math.min(dia, diasDelMes(mes)))}`;

export const finDeMes = (mes: Mes): IsoDate => fechaEnMes(mes, diasDelMes(mes));

export const sumarDias = (fecha: IsoDate, n: number): IsoDate => {
  const [anio, numero, dia] = fecha.split("-").map(Number);
  return new Date(Date.UTC(anio, numero - 1, dia) + n * MS_POR_DIA).toISOString().slice(0, 10);
};
