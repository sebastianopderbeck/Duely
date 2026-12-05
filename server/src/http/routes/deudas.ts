import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { deudaCreateSchema, deudaUpdateSchema, pagoInputSchema, type Moneda, type PagoInput } from "@vencimientos/shared";
import { DeudaModel, toDeudaDTO } from "../../db/models.js";
import { HttpError, asyncHandler } from "../errors.js";

const DATOS_INVALIDOS = "Revisá los datos de la deuda";
const PAGO_INVALIDO = "Revisá los datos del pago";
const FALTA_CAMBIO = "Falta a cuánto estaba el dólar";
const MONEDA_CON_PAGOS = "No se puede cambiar la moneda: ya tiene pagos anotados";
const NO_ENCONTRADO = "No encontrado";

const buscarDeuda = async (id: string, borrada: boolean) => {
  const filtroBorrada = borrada ? { $ne: null } : null;
  const doc = isValidObjectId(id) ? await DeudaModel.findOne({ _id: id, borradoEn: filtroBorrada }) : null;
  if (!doc) throw new HttpError(404, NO_ENCONTRADO);
  return doc;
};

const leerPago = (body: unknown, moneda: Moneda): PagoInput => {
  const parsed = pagoInputSchema.safeParse(body);
  if (!parsed.success) throw new HttpError(400, PAGO_INVALIDO);
  if (moneda === "ARS") return { ...parsed.data, cambio: null };
  if (parsed.data.cambio === null) throw new HttpError(400, FALTA_CAMBIO);
  return parsed.data;
};

export function createDeudasRouter(now: () => Date): Router {
  const router = Router();

  router.get("/", asyncHandler(async (_req, res) => {
    const docs = await DeudaModel.find({ borradoEn: null }).sort({ _id: 1 });
    res.json(docs.map(toDeudaDTO));
  }));

  router.post("/", asyncHandler(async (req, res) => {
    const parsed = deudaCreateSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, DATOS_INVALIDOS);
    const doc = await DeudaModel.create(parsed.data);
    res.status(201).json(toDeudaDTO(doc));
  }));

  router.patch("/:id", asyncHandler(async (req, res) => {
    const parsed = deudaUpdateSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, DATOS_INVALIDOS);
    const doc = await buscarDeuda(req.params.id, false);
    const cambiaMoneda = parsed.data.moneda !== undefined && parsed.data.moneda !== doc.moneda;
    if (cambiaMoneda && doc.pagos.length > 0) throw new HttpError(400, MONEDA_CON_PAGOS);
    doc.set(parsed.data);
    await doc.save();
    res.json(toDeudaDTO(doc));
  }));

  router.delete("/:id", asyncHandler(async (req, res) => {
    const doc = await buscarDeuda(req.params.id, false);
    doc.borradoEn = now();
    await doc.save();
    res.status(204).end();
  }));

  router.post("/:id/restaurar", asyncHandler(async (req, res) => {
    const doc = await buscarDeuda(req.params.id, true);
    doc.borradoEn = null;
    await doc.save();
    res.json(toDeudaDTO(doc));
  }));

  router.post("/:id/pagos", asyncHandler(async (req, res) => {
    const doc = await buscarDeuda(req.params.id, false);
    doc.pagos.push(leerPago(req.body, doc.moneda as Moneda));
    await doc.save();
    res.status(201).json(toDeudaDTO(doc));
  }));

  router.put("/:id/pagos/:pagoId", asyncHandler(async (req, res) => {
    const doc = await buscarDeuda(req.params.id, false);
    const pago = isValidObjectId(req.params.pagoId) ? doc.pagos.id(req.params.pagoId) : null;
    if (!pago) throw new HttpError(404, NO_ENCONTRADO);
    pago.set(leerPago(req.body, doc.moneda as Moneda));
    await doc.save();
    res.json(toDeudaDTO(doc));
  }));

  router.delete("/:id/pagos/:pagoId", asyncHandler(async (req, res) => {
    const doc = await buscarDeuda(req.params.id, false);
    const pago = isValidObjectId(req.params.pagoId) ? doc.pagos.id(req.params.pagoId) : null;
    if (!pago) throw new HttpError(404, NO_ENCONTRADO);
    pago.deleteOne();
    await doc.save();
    res.json(toDeudaDTO(doc));
  }));

  return router;
}
