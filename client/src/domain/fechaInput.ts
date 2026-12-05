import dayjs, { type Dayjs } from "dayjs";
import { diaDe, nombreMes, type IsoDate } from "@vencimientos/shared";

export const ELEGI_EL_DIA = "Elegí el día";

const DIAS_DE_LA_SEMANA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const FORMATO_ISO = "YYYY-MM-DD";

const anioDe = (fecha: IsoDate): string => fecha.slice(0, 4);

const diaDeLaSemana = (fecha: IsoDate): string => DIAS_DE_LA_SEMANA[new Date(`${fecha}T12:00:00Z`).getUTCDay()];

export const textoDeFecha = (fecha: IsoDate, hoy: IsoDate): string => {
  const texto = `${diaDeLaSemana(fecha)} ${diaDe(fecha)} de ${nombreMes(fecha)}`;
  return anioDe(fecha) === anioDe(hoy) ? texto : `${texto} de ${anioDe(fecha)}`;
};

export const textoDelSelector = (valor: IsoDate | "", hoy: IsoDate): string => (valor === "" ? ELEGI_EL_DIA : textoDeFecha(valor, hoy));

export const deIsoDate = (fecha: IsoDate): Dayjs => dayjs(fecha);

export const aIsoDate = (dia: Dayjs): IsoDate => dia.format(FORMATO_ISO);
