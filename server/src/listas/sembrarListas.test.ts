import { describe, expect, it } from "vitest";
import { Types } from "mongoose";
import { MEDIOS_INICIALES, TIPOS_INICIALES } from "@vencimientos/shared";
import { withDb } from "../testing/withDb.js";
import { GastoModel, MedioModel, TipoModel } from "../db/models.js";
import { sembrarListasIniciales } from "./sembrarListas.js";

withDb();

const nombresEnOrden = async (modelo: typeof TipoModel): Promise<string[]> =>
  (await modelo.find().sort({ orden: 1 }).lean()).map(({ nombre }) => nombre);

describe("sembrarListasIniciales", () => {
  it("con la base vacía crea los tipos y medios iniciales en orden", async () => {
    await sembrarListasIniciales();
    expect(await nombresEnOrden(TipoModel)).toEqual(TIPOS_INICIALES);
    expect(await nombresEnOrden(MedioModel)).toEqual(MEDIOS_INICIALES);
  });

  it("corrida dos veces no duplica", async () => {
    await sembrarListasIniciales();
    await sembrarListasIniciales();
    expect(await TipoModel.countDocuments()).toBe(TIPOS_INICIALES.length);
    expect(await MedioModel.countDocuments()).toBe(MEDIOS_INICIALES.length);
  });

  it("si ya hay algún gasto no hace nada", async () => {
    await GastoModel.create({
      nombre: "Edenor", tipoId: new Types.ObjectId(), medioId: new Types.ObjectId(), moneda: "ARS", frecuencia: "mensual", desde: "2026-12",
    });
    await sembrarListasIniciales();
    expect(await TipoModel.countDocuments()).toBe(0);
  });

  it("si ya hay algún tipo o medio no hace nada", async () => {
    await MedioModel.create({ nombre: "Visa 1234", orden: 0 });
    await sembrarListasIniciales();
    expect(await TipoModel.countDocuments()).toBe(0);
    expect(await MedioModel.countDocuments()).toBe(1);
  });
});
