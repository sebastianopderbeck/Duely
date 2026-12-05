import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { itemListaInputSchema, ordenInputSchema } from "@vencimientos/shared";
import { GastoModel, MedioModel, TipoModel, toItemListaDTO } from "../../db/models.js";
import { HttpError, asyncHandler } from "../errors.js";

export type ListaModel = typeof TipoModel | typeof MedioModel;

export interface ListaRouterDeps {
  model: ListaModel;
  campoEnGasto: "tipoId" | "medioId";
}

const NOMBRE_INVALIDO = "Escribí un nombre";
const LISTA_NO_COINCIDE = "La lista no coincide";
const EN_USO = "No se puede quitar: lo usa algún gasto.";
const NO_ENCONTRADO = "No encontrado";

const mismosIds = (pedidos: string[], existentes: string[]): boolean =>
  pedidos.length === existentes.length && new Set(pedidos).size === pedidos.length && pedidos.every((id) => existentes.includes(id));

export function createListaRouter({ model, campoEnGasto }: ListaRouterDeps): Router {
  const router = Router();

  const listar = async () => (await model.find().sort({ orden: 1 }).lean()).map(toItemListaDTO);

  const buscar = async (id: string) => {
    const doc = isValidObjectId(id) ? await model.findById(id) : null;
    if (!doc) throw new HttpError(404, NO_ENCONTRADO);
    return doc;
  };

  const leerNombre = (body: unknown): string => {
    const parsed = itemListaInputSchema.safeParse(body);
    if (!parsed.success) throw new HttpError(400, NOMBRE_INVALIDO);
    return parsed.data.nombre;
  };

  router.get("/", asyncHandler(async (_req, res) => {
    res.json(await listar());
  }));

  router.post("/", asyncHandler(async (req, res) => {
    const nombre = leerNombre(req.body);
    const ultimo = await model.findOne().sort({ orden: -1 }).lean();
    const doc = await model.create({ nombre, orden: ultimo ? ultimo.orden + 1 : 0 });
    res.status(201).json(toItemListaDTO(doc));
  }));

  router.put("/orden", asyncHandler(async (req, res) => {
    const parsed = ordenInputSchema.safeParse(req.body);
    const existentes = (await model.find().lean()).map(({ _id }) => _id.toString());
    if (!parsed.success || !mismosIds(parsed.data.ids, existentes)) throw new HttpError(400, LISTA_NO_COINCIDE);
    await model.bulkWrite(parsed.data.ids.map((id, orden) => ({ updateOne: { filter: { _id: id }, update: { $set: { orden } } } })));
    res.json(await listar());
  }));

  router.patch("/:id", asyncHandler(async (req, res) => {
    const doc = await buscar(req.params.id);
    doc.nombre = leerNombre(req.body);
    await doc.save();
    res.json(toItemListaDTO(doc));
  }));

  router.delete("/:id", asyncHandler(async (req, res) => {
    const doc = await buscar(req.params.id);
    const enUso = await GastoModel.exists({ [campoEnGasto]: doc._id, borradoEn: null });
    if (enUso) throw new HttpError(409, EN_USO);
    await doc.deleteOne();
    res.status(204).end();
  }));

  return router;
}

export const tiposRouter = (): Router => createListaRouter({ model: TipoModel, campoEnGasto: "tipoId" });
export const mediosRouter = (): Router => createListaRouter({ model: MedioModel, campoEnGasto: "medioId" });
