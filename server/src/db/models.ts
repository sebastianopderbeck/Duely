import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from "mongoose";
import { FRECUENCIAS, MONEDAS, type DeudaDTO, type GastoDTO, type ItemListaDTO, type VencimientoDTO } from "@vencimientos/shared";

const itemListaSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true },
    orden: { type: Number, required: true },
  },
  { timestamps: true },
);

const gastoSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true },
    tipoId: { type: Schema.Types.ObjectId, ref: "Tipo", required: true },
    medioId: { type: Schema.Types.ObjectId, ref: "Medio", required: true },
    moneda: { type: String, enum: MONEDAS, required: true },
    frecuencia: { type: String, enum: FRECUENCIAS, required: true },
    diaHabitual: { type: Number, default: null },
    desde: { type: String, required: true },
    hasta: { type: String, default: null },
    cargadoEn: { type: String, default: null },
    borradoEn: { type: Date, default: null },
  },
  { timestamps: true },
);

const vencimientoSchema = new Schema(
  {
    gastoId: { type: Schema.Types.ObjectId, ref: "Gasto", required: true },
    mes: { type: String, required: true },
    fecha: { type: String, default: null },
    monto: { type: Number, default: null },
    pagado: { type: Boolean, required: true, default: false },
    pagadoEn: { type: Date, default: null },
    noSePaga: { type: Boolean, required: true, default: false },
  },
  { timestamps: true },
);
vencimientoSchema.index({ gastoId: 1, mes: 1 }, { unique: true });

const pagoSchema = new Schema({
  fecha: { type: String, required: true },
  pesos: { type: Number, required: true },
  cambio: { type: Number, default: null },
});

const deudaSchema = new Schema(
  {
    persona: { type: String, required: true, trim: true },
    moneda: { type: String, enum: MONEDAS, required: true },
    total: { type: Number, required: true },
    pagos: { type: [pagoSchema], default: [] },
    borradoEn: { type: Date, default: null },
  },
  { timestamps: true },
);

export const TipoModel = model("Tipo", itemListaSchema, "tipos");
export const MedioModel = model("Medio", itemListaSchema, "medios");
export const GastoModel = model("Gasto", gastoSchema, "gastos");
export const VencimientoModel = model("Vencimiento", vencimientoSchema, "vencimientos");
export const DeudaModel = model("Deuda", deudaSchema, "deudas");

type ItemListaDoc = HydratedDocument<InferSchemaType<typeof itemListaSchema>> | (InferSchemaType<typeof itemListaSchema> & { _id: Types.ObjectId });
type GastoDoc = HydratedDocument<InferSchemaType<typeof gastoSchema>> | (InferSchemaType<typeof gastoSchema> & { _id: Types.ObjectId });
type VencimientoDoc = HydratedDocument<InferSchemaType<typeof vencimientoSchema>> | (InferSchemaType<typeof vencimientoSchema> & { _id: Types.ObjectId });

export const toItemListaDTO = ({ _id, nombre, orden }: ItemListaDoc): ItemListaDTO => ({ id: _id.toString(), nombre, orden });

export const toGastoDTO = (doc: GastoDoc): GastoDTO => ({
  id: doc._id.toString(),
  nombre: doc.nombre,
  tipoId: doc.tipoId.toString(),
  medioId: doc.medioId.toString(),
  moneda: doc.moneda as GastoDTO["moneda"],
  frecuencia: doc.frecuencia as GastoDTO["frecuencia"],
  diaHabitual: doc.diaHabitual ?? null,
  desde: doc.desde,
  hasta: doc.hasta ?? null,
  cargadoEn: doc.cargadoEn ?? doc.desde,
});

export const toVencimientoDTO = (doc: VencimientoDoc): VencimientoDTO => ({
  gastoId: doc.gastoId.toString(),
  mes: doc.mes,
  fecha: doc.fecha ?? null,
  monto: doc.monto ?? null,
  pagado: doc.pagado,
  pagadoEn: doc.pagadoEn ? doc.pagadoEn.toISOString() : null,
  noSePaga: doc.noSePaga,
});

type DeudaDoc = HydratedDocument<InferSchemaType<typeof deudaSchema>>;

export const toDeudaDTO = (doc: DeudaDoc): DeudaDTO => ({
  id: doc._id.toString(),
  persona: doc.persona,
  moneda: doc.moneda as DeudaDTO["moneda"],
  total: doc.total,
  pagos: doc.pagos.map(({ _id, fecha, pesos, cambio }) => ({ id: _id.toString(), fecha, pesos, cambio: cambio ?? null })),
});
