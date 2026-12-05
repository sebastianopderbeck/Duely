import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { mesSchema, vencimientoInputSchema, venceEn, type VencimientoInput } from "@vencimientos/shared";
import { GastoModel, VencimientoModel, toGastoDTO, toVencimientoDTO } from "../../db/models.js";
import { HttpError, asyncHandler } from "../errors.js";

const DATOS_INVALIDOS = "Revisá los datos del vencimiento";
const MES_QUE_NO_TOCA = "Ese mes no le toca a este gasto";
const NO_ENCONTRADO = "No encontrado";

const estaVacio = ({ fecha, monto, pagado, noSePaga }: VencimientoInput): boolean =>
  fecha === null && monto === null && !pagado && !noSePaga;

export function createVencimientosRouter(now: () => Date): Router {
  const router = Router();

  router.get("/", asyncHandler(async (_req, res) => {
    const vigentes = await GastoModel.find({ borradoEn: null }, { _id: 1 }).lean();
    const docs = await VencimientoModel.find({ gastoId: { $in: vigentes.map(({ _id }) => _id) } }).sort({ mes: 1 }).lean();
    res.json(docs.map(toVencimientoDTO));
  }));

  router.put("/:gastoId/:mes", asyncHandler(async (req, res) => {
    const { gastoId, mes } = req.params;
    const parsed = vencimientoInputSchema.safeParse(req.body);
    if (!parsed.success || !mesSchema.safeParse(mes).success) throw new HttpError(400, DATOS_INVALIDOS);
    const gasto = isValidObjectId(gastoId) ? await GastoModel.findOne({ _id: gastoId, borradoEn: null }).lean() : null;
    if (!gasto) throw new HttpError(404, NO_ENCONTRADO);
    const existente = await VencimientoModel.findOne({ gastoId, mes });
    if (!existente && !venceEn(toGastoDTO(gasto), mes)) throw new HttpError(400, MES_QUE_NO_TOCA);
    if (estaVacio(parsed.data)) {
      await existente?.deleteOne();
      res.status(204).end();
      return;
    }
    const pagadoEn = parsed.data.pagado ? existente?.pagadoEn ?? now() : null;
    const doc = await VencimientoModel.findOneAndUpdate(
      { gastoId, mes },
      { $set: { ...parsed.data, pagadoEn } },
      { upsert: true, new: true },
    );
    res.json(toVencimientoDTO(doc));
  }));

  return router;
}
