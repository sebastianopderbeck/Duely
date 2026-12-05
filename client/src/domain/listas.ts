import type { ItemListaDTO } from "@vencimientos/shared";
import { ERROR_GUARDAR } from "./textos.js";

export const TITULO_TIPOS = "Tipos de gasto";
export const TITULO_MEDIOS = "Formas de pago";
export const PREGUNTA_AGREGAR = "¿Cuál querés agregar?";
export const EN_USO = "No se puede quitar: lo usa algún gasto.";

const NOMBRE_MAXIMO = 40;
const CONFLICTO = 409;

export type Direccion = -1 | 1;

export const mensajeQuitado = (nombre: string): string => `Listo, ${nombre} quedó quitado`;

export const moverItem = (ids: string[], id: string, direccion: Direccion): string[] => {
  const desde = ids.indexOf(id);
  const hasta = desde + direccion;
  if (desde === -1 || hasta < 0 || hasta >= ids.length) return ids;
  const movidos = [...ids];
  [movidos[desde], movidos[hasta]] = [movidos[hasta], movidos[desde]];
  return movidos;
};

export const insertarEn = (ids: string[], id: string, indice: number): string[] => [...ids.slice(0, indice), id, ...ids.slice(indice)];

const normalizar = (nombre: string): string => nombre.trim().toLocaleLowerCase("es");

export const validarNombreDeLista = (nombre: string, items: ItemListaDTO[], idPropio: string | null = null): string | null => {
  const limpio = nombre.trim();
  if (limpio === "") return "Escribí un nombre";
  if (limpio.length > NOMBRE_MAXIMO) return `Tiene que tener ${NOMBRE_MAXIMO} letras o menos`;
  const repetido = items.some(({ id, nombre: otro }) => id !== idPropio && normalizar(otro) === normalizar(limpio));
  return repetido ? "Ya hay uno que se llama así" : null;
};

const tieneEstado = (error: unknown): error is { status: number } =>
  typeof error === "object" && error !== null && "status" in error && typeof error.status === "number";

export const mensajeDeErrorAlQuitar = (error: unknown): string => (tieneEstado(error) && error.status === CONFLICTO ? EN_USO : ERROR_GUARDAR);

export const ordenarSegun = (items: ItemListaDTO[], ids: string[]): ItemListaDTO[] =>
  ids
    .flatMap((id) => items.filter((item) => item.id === id))
    .map((item, orden) => ({ ...item, orden }));
