import type { DeudaCreateInput, DeudaDTO, Moneda } from "@vencimientos/shared";
import { montoATexto, parseMonto } from "./montoInput.js";

export interface DeudaFormValues {
  persona: string;
  moneda: Moneda;
  total: string;
}

export type ErroresDeDeuda = Map<keyof DeudaFormValues, string>;

interface Regla {
  campo: keyof DeudaFormValues;
  mensaje: string;
  incumple: (valores: DeudaFormValues) => boolean;
}

const PERSONA_MAXIMA = 60;

const REGLAS: Regla[] = [
  { campo: "persona", mensaje: "Escribí quién te debe", incumple: ({ persona }) => persona.trim() === "" },
  { campo: "persona", mensaje: "Tiene que tener 60 letras o menos", incumple: ({ persona }) => persona.trim().length > PERSONA_MAXIMA },
  { campo: "total", mensaje: "Escribí cuánto te debe, por ejemplo 10.000", incumple: ({ total }) => parseMonto(total) === null },
];

export const valoresDeDeuda = (deuda: DeudaDTO | null): DeudaFormValues =>
  deuda === null
    ? { persona: "", moneda: "USD", total: "" }
    : { persona: deuda.persona, moneda: deuda.moneda, total: montoATexto(deuda.total) };

export const validarDeuda = (valores: DeudaFormValues): ErroresDeDeuda =>
  REGLAS.filter(({ incumple }) => incumple(valores)).reduce<ErroresDeDeuda>(
    (errores, { campo, mensaje }) => (errores.has(campo) ? errores : new Map([...errores, [campo, mensaje]])),
    new Map(),
  );

export const aDeudaInput = ({ persona, moneda, total }: DeudaFormValues): DeudaCreateInput => ({
  persona: persona.trim(),
  moneda,
  total: parseMonto(total) ?? 0,
});
