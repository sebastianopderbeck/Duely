import { describe, expect, it } from "vitest";
import { Types } from "mongoose";
import { withDb } from "../testing/withDb.js";
import { GastoModel, VencimientoModel, toGastoDTO, toVencimientoDTO } from "./models.js";

withDb();

const nuevoGasto = () => GastoModel.create({
  nombre: "Edenor",
  tipoId: new Types.ObjectId(),
  medioId: new Types.ObjectId(),
  moneda: "ARS",
  frecuencia: "mensual",
  diaHabitual: null,
  desde: "2026-12",
  hasta: null,
});

describe("VencimientoModel", () => {
  it("no admite dos vencimientos del mismo gasto en el mismo mes", async () => {
    await VencimientoModel.syncIndexes();
    const gastoId = new Types.ObjectId();
    await VencimientoModel.create({ gastoId, mes: "2026-12", fecha: null, monto: 1000, pagado: false, pagadoEn: null, noSePaga: false });
    await expect(VencimientoModel.create({ gastoId, mes: "2026-12", fecha: null, monto: 2000, pagado: false, pagadoEn: null, noSePaga: false }))
      .rejects.toThrow(/duplicate key/);
  });
});

describe("mappers", () => {
  it("convierte un gasto a DTO con ids en texto", async () => {
    const doc = await nuevoGasto();
    expect(toGastoDTO(doc)).toEqual({
      id: doc._id.toString(),
      nombre: "Edenor",
      tipoId: doc.tipoId.toString(),
      medioId: doc.medioId.toString(),
      moneda: "ARS",
      frecuencia: "mensual",
      diaHabitual: null,
      desde: "2026-12",
      hasta: null,
    });
  });

  it("convierte un vencimiento a DTO con la fecha de pago en ISO", async () => {
    const gastoId = new Types.ObjectId();
    const pagadoEn = new Date("2026-12-05T15:00:00.000Z");
    const doc = await VencimientoModel.create({ gastoId, mes: "2026-12", fecha: "2026-12-09", monto: 31200, pagado: true, pagadoEn, noSePaga: false });
    expect(toVencimientoDTO(doc)).toEqual({
      gastoId: gastoId.toString(), mes: "2026-12", fecha: "2026-12-09", monto: 31200, pagado: true, pagadoEn: "2026-12-05T15:00:00.000Z", noSePaga: false,
    });
  });
});
