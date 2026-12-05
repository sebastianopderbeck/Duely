import type { IsoDate } from "./mes.js";

export const ZONA_ARGENTINA = "America/Argentina/Buenos_Aires";

const formatoIso = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA_ARGENTINA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const hoyEnArgentina = (ahora: Date): IsoDate => formatoIso.format(ahora);
