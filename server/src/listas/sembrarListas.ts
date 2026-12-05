import { MEDIOS_INICIALES, TIPOS_INICIALES } from "@vencimientos/shared";
import { GastoModel, MedioModel, TipoModel } from "../db/models.js";

const enOrden = (nombres: string[]) => nombres.map((nombre, orden) => ({ nombre, orden }));

export async function sembrarListasIniciales(): Promise<void> {
  const [tipos, medios, gastos] = await Promise.all([
    TipoModel.countDocuments(),
    MedioModel.countDocuments(),
    GastoModel.countDocuments(),
  ]);
  if (tipos + medios + gastos > 0) return;
  await Promise.all([
    TipoModel.insertMany(enOrden(TIPOS_INICIALES)),
    MedioModel.insertMany(enOrden(MEDIOS_INICIALES)),
  ]);
}
