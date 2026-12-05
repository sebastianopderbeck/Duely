import { z } from "zod";
import { MONEDAS } from "./domain/formato.js";
import { FRECUENCIAS } from "./domain/frecuencia.js";
import { diasDelMes, mesesEntre } from "./domain/mes.js";

const NOMBRE_DE_LISTA_MAX = 40;
const NOMBRE_DE_GASTO_MAX = 60;
const PERSONA_MAX = 60;
const DIA_MAXIMO = 31;

export const monedaSchema = z.enum(MONEDAS);
export const frecuenciaSchema = z.enum(FRECUENCIAS);

export const mesSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])-\d{2}$/)
  .refine((fecha) => {
    const dia = Number(fecha.slice(8, 10));
    return dia >= 1 && dia <= diasDelMes(fecha.slice(0, 7));
  });

const diaHabitualSchema = z.number().int().min(1).max(DIA_MAXIMO);

export const itemListaDtoSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  orden: z.number().int(),
});

export const itemListaInputSchema = z.object({
  nombre: z.string().trim().min(1).max(NOMBRE_DE_LISTA_MAX),
});

export const ordenInputSchema = z.object({
  ids: z.array(z.string()).min(1),
});

export const gastoDtoSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  tipoId: z.string(),
  medioId: z.string(),
  moneda: monedaSchema,
  frecuencia: frecuenciaSchema,
  diaHabitual: diaHabitualSchema.nullable(),
  desde: mesSchema,
  hasta: mesSchema.nullable(),
  cargadoEn: mesSchema,
});

const hastaNoAntesDeDesde = ({ desde, hasta }: { desde?: string; hasta?: string | null }): boolean =>
  desde === undefined || hasta === undefined || hasta === null || mesesEntre(desde, hasta) >= 0;

export const gastoCreateSchema = z
  .object({
    nombre: z.string().trim().min(1).max(NOMBRE_DE_GASTO_MAX),
    tipoId: z.string().min(1),
    medioId: z.string().min(1),
    moneda: monedaSchema.optional(),
    frecuencia: frecuenciaSchema.optional(),
    diaHabitual: diaHabitualSchema.nullable().optional(),
    desde: mesSchema.optional(),
    hasta: mesSchema.nullable().optional(),
  })
  .refine(hastaNoAntesDeDesde);

export const gastoUpdateSchema = z
  .object({
    nombre: z.string().trim().min(1).max(NOMBRE_DE_GASTO_MAX),
    tipoId: z.string().min(1),
    medioId: z.string().min(1),
    moneda: monedaSchema,
    frecuencia: frecuenciaSchema,
    diaHabitual: diaHabitualSchema.nullable(),
    desde: mesSchema,
    hasta: mesSchema.nullable(),
  })
  .partial()
  .refine(hastaNoAntesDeDesde);

export const vencimientoDtoSchema = z.object({
  gastoId: z.string(),
  mes: mesSchema,
  fecha: isoDateSchema.nullable(),
  monto: z.number().positive().nullable(),
  pagado: z.boolean(),
  pagadoEn: z.string().nullable(),
  noSePaga: z.boolean(),
});

export const vencimientoInputSchema = z
  .object({
    fecha: isoDateSchema.nullable(),
    monto: z.number().positive().nullable(),
    pagado: z.boolean(),
    noSePaga: z.boolean(),
  })
  .refine(({ pagado, monto }) => !pagado || monto !== null);

export const pagoDtoSchema = z.object({
  id: z.string(),
  fecha: isoDateSchema,
  pesos: z.number().positive(),
  cambio: z.number().positive().nullable(),
});

export const deudaDtoSchema = z.object({
  id: z.string(),
  persona: z.string(),
  moneda: monedaSchema,
  total: z.number().positive(),
  pagos: z.array(pagoDtoSchema),
});

export const deudaCreateSchema = z.object({
  persona: z.string().trim().min(1).max(PERSONA_MAX),
  moneda: monedaSchema,
  total: z.number().positive(),
});

export const deudaUpdateSchema = deudaCreateSchema.partial();

export const pagoInputSchema = z.object({
  fecha: isoDateSchema,
  pesos: z.number().positive(),
  cambio: z.number().positive().nullable(),
});

export const meDtoSchema = z.object({
  email: z.string(),
  name: z.string(),
});

export type ItemListaDTO = z.infer<typeof itemListaDtoSchema>;
export type ItemListaInput = z.infer<typeof itemListaInputSchema>;
export type OrdenInput = z.infer<typeof ordenInputSchema>;
export type GastoDTO = z.infer<typeof gastoDtoSchema>;
export type GastoCreateInput = z.infer<typeof gastoCreateSchema>;
export type GastoUpdateInput = z.infer<typeof gastoUpdateSchema>;
export type VencimientoDTO = z.infer<typeof vencimientoDtoSchema>;
export type VencimientoInput = z.infer<typeof vencimientoInputSchema>;
export type PagoDTO = z.infer<typeof pagoDtoSchema>;
export type DeudaDTO = z.infer<typeof deudaDtoSchema>;
export type DeudaCreateInput = z.infer<typeof deudaCreateSchema>;
export type DeudaUpdateInput = z.infer<typeof deudaUpdateSchema>;
export type PagoInput = z.infer<typeof pagoInputSchema>;
export type MeDTO = z.infer<typeof meDtoSchema>;
