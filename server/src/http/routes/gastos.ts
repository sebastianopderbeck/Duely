import { Router } from "express";
import { isValidObjectId } from "mongoose";
import {
  gastoCreateSchema, gastoUpdateSchema, hoyEnArgentina, mesDe, mesesEntre,
} from "@vencimientos/shared";
import { GastoModel, MedioModel, TipoModel, toGastoDTO } from "../../db/models.js";
import { HttpError, asyncHandler } from "../errors.js";

const DATOS_INVALIDOS = "Revisá los datos del gasto";
const TIPO_INEXISTENTE = "Elegí un tipo";
const MEDIO_INEXISTENTE = "Elegí cómo se paga";
const HASTA_ANTES_DE_DESDE = "El último mes no puede ser anterior al primero";
const NO_ENCONTRADO = "No encontrado";

const existe = async (model: typeof TipoModel | typeof MedioModel, id: string | undefined): Promise<boolean> =>
  id === undefined || (isValidObjectId(id) && (await model.exists({ _id: id })) !== null);

const validarReferencias = async ({ tipoId, medioId }: { tipoId?: string; medioId?: string }): Promise<void> => {
  if (!(await existe(TipoModel, tipoId))) throw new HttpError(400, TIPO_INEXISTENTE);
  if (!(await existe(MedioModel, medioId))) throw new HttpError(400, MEDIO_INEXISTENTE);
};

const buscarGasto = async (id: string, borrado: boolean) => {
  const filtroBorrado = borrado ? { $ne: null } : null;
  const doc = isValidObjectId(id) ? await GastoModel.findOne({ _id: id, borradoEn: filtroBorrado }) : null;
  if (!doc) throw new HttpError(404, NO_ENCONTRADO);
  return doc;
};

export function createGastosRouter(now: () => Date): Router {
  const router = Router();

  router.get("/", asyncHandler(async (_req, res) => {
    const docs = await GastoModel.find({ borradoEn: null }).sort({ nombre: 1 }).lean();
    res.json(docs.map(toGastoDTO));
  }));

  router.post("/", asyncHandler(async (req, res) => {
    const parsed = gastoCreateSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, DATOS_INVALIDOS);
    await validarReferencias(parsed.data);
    const mesActual = mesDe(hoyEnArgentina(now()));
    const { moneda = "ARS", frecuencia = "mensual", diaHabitual = null, desde = mesActual, hasta = null } = parsed.data;
    const doc = await GastoModel.create({ ...parsed.data, moneda, frecuencia, diaHabitual, desde, hasta, cargadoEn: mesActual });
    res.status(201).json(toGastoDTO(doc));
  }));

  router.patch("/:id", asyncHandler(async (req, res) => {
    const parsed = gastoUpdateSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, DATOS_INVALIDOS);
    const doc = await buscarGasto(req.params.id, false);
    await validarReferencias(parsed.data);
    const desde = parsed.data.desde ?? doc.desde;
    const hasta = parsed.data.hasta === undefined ? doc.hasta : parsed.data.hasta;
    if (hasta != null && mesesEntre(desde, hasta) < 0) throw new HttpError(400, HASTA_ANTES_DE_DESDE);
    doc.set(parsed.data);
    await doc.save();
    res.json(toGastoDTO(doc));
  }));

  router.delete("/:id", asyncHandler(async (req, res) => {
    const doc = await buscarGasto(req.params.id, false);
    doc.borradoEn = now();
    await doc.save();
    res.status(204).end();
  }));

  router.post("/:id/restaurar", asyncHandler(async (req, res) => {
    const doc = await buscarGasto(req.params.id, true);
    doc.borradoEn = null;
    await doc.save();
    res.json(toGastoDTO(doc));
  }));

  return router;
}
