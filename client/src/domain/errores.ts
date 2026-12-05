import { ERROR_GUARDAR } from "./textos.js";

const NO_ENCONTRADO = 404;
const DATOS_RECHAZADOS = 400;

export const ERROR_YA_NO_ESTA = "No se pudo guardar porque ya no está: puede que lo hayas borrado. Cerrá esta ventana y fijate en la lista.";
export const ERROR_DESHACER = "No se pudo deshacer. Revisá la conexión a internet y tocá «Deshacer» de nuevo.";

const tieneEstado = (error: unknown): error is Error & { status: number } =>
  error instanceof Error && "status" in error && typeof error.status === "number";

export const motivoDelError = (error: unknown): string => {
  if (!tieneEstado(error)) return ERROR_GUARDAR;
  if (error.status === NO_ENCONTRADO) return ERROR_YA_NO_ESTA;
  if (error.status === DATOS_RECHAZADOS) return `${error.message}.`;
  return ERROR_GUARDAR;
};
