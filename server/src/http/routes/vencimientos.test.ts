import { beforeEach, describe, expect, it } from "vitest";
import { Types } from "mongoose";
import { withDb } from "../../testing/withDb.js";
import { withAuthedApi } from "../../testing/auth.js";
import { TEST_CONFIG } from "../../testing/config.js";
import { GastoModel, VencimientoModel } from "../../db/models.js";
import { createApp } from "../app.js";

withDb();
const reloj = { ahora: new Date("2026-12-05T15:00:00.000Z") };
const session = withAuthedApi(createApp(TEST_CONFIG, { now: () => reloj.ahora }));

const VACIO = { fecha: null, monto: null, pagado: false, noSePaga: false };
const PAGADO = { fecha: "2026-12-09", monto: 31200, pagado: true, noSePaga: false };

const gasto = { id: "" };

beforeEach(async () => {
  reloj.ahora = new Date("2026-12-05T15:00:00.000Z");
  const doc = await GastoModel.create({
    nombre: "Metrogas", tipoId: new Types.ObjectId(), medioId: new Types.ObjectId(), moneda: "ARS", frecuencia: "bimestral", desde: "2026-10",
  });
  gasto.id = doc.id;
});

const guardar = (mes: string, body: object, gastoId = gasto.id) => session.api.put(`/api/vencimientos/${gastoId}/${mes}`).send(body);

describe("PUT /api/vencimientos/:gastoId/:mes", () => {
  it("anota fecha y monto", async () => {
    const res = await guardar("2026-12", { ...VACIO, fecha: "2026-12-09", monto: 31200 });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ gastoId: gasto.id, mes: "2026-12", fecha: "2026-12-09", monto: 31200, pagado: false, pagadoEn: null, noSePaga: false });
  });

  it("al pintar guarda cuándo se pagó", async () => {
    const res = await guardar("2026-12", PAGADO);
    expect(res.body.pagadoEn).toBe("2026-12-05T15:00:00.000Z");
  });

  it("pintar dos veces no cambia cuándo se pagó", async () => {
    await guardar("2026-12", PAGADO);
    reloj.ahora = new Date("2026-12-06T10:00:00.000Z");
    const res = await guardar("2026-12", PAGADO);
    expect(res.body.pagadoEn).toBe("2026-12-05T15:00:00.000Z");
  });

  it("despintar borra cuándo se pagó", async () => {
    await guardar("2026-12", PAGADO);
    const res = await guardar("2026-12", { ...PAGADO, pagado: false });
    expect(res.body).toMatchObject({ pagado: false, pagadoEn: null, monto: 31200 });
  });

  it("con todo vacío borra el anotado y responde 204", async () => {
    await guardar("2026-12", PAGADO);
    const res = await guardar("2026-12", VACIO);
    expect(res.status).toBe(204);
    expect(await VencimientoModel.countDocuments()).toBe(0);
  });

  it("rechaza un mes que no le toca al gasto", async () => {
    const res = await guardar("2026-11", { ...VACIO, monto: 1000 });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Ese mes no le toca a este gasto" });
  });

  it("deja editar un anotado de un mes que dejó de tocarle por un cambio de frecuencia", async () => {
    await GastoModel.updateOne({ _id: gasto.id }, { frecuencia: "mensual" });
    await guardar("2026-11", { ...VACIO, monto: 1000 });
    await GastoModel.updateOne({ _id: gasto.id }, { frecuencia: "bimestral" });
    const res = await guardar("2026-11", { ...VACIO, monto: 2000 });
    expect(res.status).toBe(200);
    expect(res.body.monto).toBe(2000);
  });

  it("rechaza datos inválidos", async () => {
    const res = await guardar("2026-12", { ...VACIO, pagado: true });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Revisá los datos del vencimiento" });
    expect((await guardar("2026-13", VACIO)).status).toBe(400);
  });

  it("responde 404 si el gasto no existe o está borrado", async () => {
    expect((await guardar("2026-12", PAGADO, new Types.ObjectId().toString())).status).toBe(404);
    expect((await guardar("2026-12", PAGADO, "no-es-un-id")).status).toBe(404);
    await GastoModel.updateOne({ _id: gasto.id }, { borradoEn: new Date() });
    expect((await guardar("2026-12", PAGADO)).status).toBe(404);
  });
});

describe("GET /api/vencimientos", () => {
  it("lista los anotados de los gastos que no están borrados", async () => {
    await guardar("2026-12", PAGADO);
    const otro = await GastoModel.create({
      nombre: "Viejo", tipoId: new Types.ObjectId(), medioId: new Types.ObjectId(), moneda: "ARS", frecuencia: "mensual", desde: "2026-10", borradoEn: new Date(),
    });
    await VencimientoModel.create({ gastoId: otro._id, mes: "2026-12", monto: 5, pagado: false, noSePaga: false });
    const res = await session.api.get("/api/vencimientos");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ gastoId: gasto.id, mes: "2026-12", fecha: "2026-12-09", monto: 31200, pagado: true, pagadoEn: "2026-12-05T15:00:00.000Z", noSePaga: false }]);
  });
});
