import { ETIQUETAS_FRECUENCIA, mesesEntre, type GastoDTO, type GastoUpdateInput, type ItemListaDTO, type Mes } from "@vencimientos/shared";

export const AGREGAR_GASTO = "Agregar un gasto";
export const PARAMETRO_NUEVO = "nuevo";
export const RUTA_AGREGAR_GASTO = `/gastos?${PARAMETRO_NUEVO}=1`;
export const SIN_GASTOS_EN_LISTA = "Todavía no cargaste ningún gasto. Empezá con “Agregar un gasto”.";

export type FormaDeBaja = "hasta" | "borrar";

export const tituloDadosDeBaja = (cantidad: number): string => `Dados de baja (${cantidad})`;

export const tituloFormulario = (gasto: GastoDTO | null): string => (gasto === null ? AGREGAR_GASTO : `Cambiar ${gasto.nombre}`);

export const mensajeAgregado = (nombre: string): string => `Listo, ${nombre} quedó agregado`;

export const mensajeDeBaja = (nombre: string): string => `Listo, ${nombre} quedó dado de baja`;

export const mensajeBorrado = (nombre: string): string => `Listo, ${nombre} quedó borrado`;

export const mensajeVuelve = (nombre: string): string => `Listo, ${nombre} volvió a tus gastos`;

export const descripcionEnLista = ({ medioId, frecuencia, moneda }: GastoDTO, medios: ItemListaDTO[]): string =>
  [
    medios.find(({ id }) => id === medioId)?.nombre ?? null,
    ETIQUETAS_FRECUENCIA.get(frecuencia) ?? null,
    moneda === "USD" ? "En dólares" : null,
  ]
    .filter((parte): parte is string => parte !== null)
    .join(" · ");

export const formaDeBaja = ({ desde }: GastoDTO, mesActual: Mes): FormaDeBaja => (mesesEntre(desde, mesActual) >= 0 ? "hasta" : "borrar");

export const cambiosParaDeshacer = ({ nombre, tipoId, medioId, moneda, frecuencia, diaHabitual, desde, hasta }: GastoDTO): GastoUpdateInput => ({
  nombre, tipoId, medioId, moneda, frecuencia, diaHabitual, desde, hasta,
});
