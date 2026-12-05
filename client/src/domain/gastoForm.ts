import { mesSchema, mesesEntre, type Frecuencia, type GastoCreateInput, type GastoDTO, type ItemListaDTO, type Mes, type Moneda } from "@vencimientos/shared";

export interface GastoFormValues {
  nombre: string;
  tipoId: string;
  medioId: string;
  moneda: Moneda;
  frecuencia: Frecuencia;
  diaHabitual: string;
  desde: Mes;
  termina: boolean;
  hasta: Mes;
}

interface Regla {
  campo: keyof GastoFormValues;
  mensaje: string;
  incumple: (valores: GastoFormValues) => boolean;
}

const NOMBRE_MAXIMO = 60;
const PRIMER_DIA = 1;
const ULTIMO_DIA = 31;
const DIA_ESCRITO = /^\d{1,2}$/;

const unicoId = (items: ItemListaDTO[]): string => (items.length === 1 ? items[0].id : "");

const ultimoMesPropuesto = (desde: Mes, mesActual: Mes): Mes => (mesesEntre(desde, mesActual) >= 0 ? mesActual : desde);

const esMes = (texto: string): boolean => mesSchema.safeParse(texto).success;

const diaValido = (texto: string): boolean => {
  const limpio = texto.trim();
  if (limpio === "") return true;
  const dia = Number(limpio);
  return DIA_ESCRITO.test(limpio) && dia >= PRIMER_DIA && dia <= ULTIMO_DIA;
};

const REGLAS: Regla[] = [
  { campo: "nombre", mensaje: "Escribí cómo se llama", incumple: ({ nombre }) => nombre.trim() === "" },
  { campo: "nombre", mensaje: "Tiene que tener 60 letras o menos", incumple: ({ nombre }) => nombre.trim().length > NOMBRE_MAXIMO },
  { campo: "tipoId", mensaje: "Elegí un tipo", incumple: ({ tipoId }) => tipoId === "" },
  { campo: "medioId", mensaje: "Elegí cómo se paga", incumple: ({ medioId }) => medioId === "" },
  { campo: "diaHabitual", mensaje: "Tiene que ser un día del 1 al 31", incumple: ({ diaHabitual }) => !diaValido(diaHabitual) },
  { campo: "desde", mensaje: "Elegí desde qué mes", incumple: ({ desde }) => !esMes(desde) },
  { campo: "hasta", mensaje: "Elegí el último mes", incumple: ({ termina, hasta }) => termina && !esMes(hasta) },
  {
    campo: "hasta",
    mensaje: "Tiene que ser el mismo mes o uno después de “Desde”",
    incumple: ({ termina, desde, hasta }) => termina && esMes(desde) && esMes(hasta) && mesesEntre(desde, hasta) < 0,
  },
];

export const valoresIniciales = (
  gasto: GastoDTO | null, mesActual: Mes, tipos: ItemListaDTO[], medios: ItemListaDTO[],
): GastoFormValues => {
  if (gasto === null) {
    return {
      nombre: "",
      tipoId: unicoId(tipos),
      medioId: unicoId(medios),
      moneda: "ARS",
      frecuencia: "mensual",
      diaHabitual: "",
      desde: mesActual,
      termina: false,
      hasta: mesActual,
    };
  }
  return {
    nombre: gasto.nombre,
    tipoId: gasto.tipoId,
    medioId: gasto.medioId,
    moneda: gasto.moneda,
    frecuencia: gasto.frecuencia,
    diaHabitual: gasto.diaHabitual === null ? "" : String(gasto.diaHabitual),
    desde: gasto.desde,
    termina: gasto.hasta !== null,
    hasta: gasto.hasta ?? ultimoMesPropuesto(gasto.desde, mesActual),
  };
};

export const validarGasto = (valores: GastoFormValues): Map<keyof GastoFormValues, string> =>
  new Map(REGLAS.filter(({ incumple }) => incumple(valores)).map(({ campo, mensaje }) => [campo, mensaje]));

export const aGastoInput = (valores: GastoFormValues): GastoCreateInput => {
  const dia = valores.diaHabitual.trim();
  return {
    nombre: valores.nombre.trim(),
    tipoId: valores.tipoId,
    medioId: valores.medioId,
    moneda: valores.moneda,
    frecuencia: valores.frecuencia,
    diaHabitual: dia === "" ? null : Number(dia),
    desde: valores.desde,
    hasta: valores.termina ? valores.hasta : null,
  };
};
