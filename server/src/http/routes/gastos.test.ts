import { beforeEach, describe, expect, it } from "vitest";
import { Types } from "mongoose";
import { withDb } from "../../testing/withDb.js";
import { withAuthedApi } from "../../testing/auth.js";
import { TEST_CONFIG } from "../../testing/config.js";
import { GastoModel, MedioModel, TipoModel } from "../../db/models.js";
import { createApp } from "../app.js";

withDb();
const AHORA = new Date("2026-12-05T15:00:00Z");
const session = withAuthedApi(createApp(TEST_CONFIG, { now: () => AHORA }));

const ids = { tipo: "", medio: "" };

beforeEach(async () => {
  const tipo = await TipoModel.create({ nombre: "Casa", orden: 0 });
  const medio = await MedioModel.create({ nombre: "Visa 1234", orden: 0 });
  ids.tipo = tipo.id;
  ids.medio = medio.id;
});

const crear = (extra: Record<string, unknown> = {}) =>
  session.api.post("/api/gastos").send({ nombre: "Edenor", tipoId: ids.tipo, medioId: ids.medio, ...extra });

describe("POST /api/gastos", () => {
  it("crea con los valores por defecto y el mes actual de Argentina", async () => {
    const res = await crear();
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(String),
      nombre: "Edenor",
      tipoId: ids.tipo,
      medioId: ids.medio,
      moneda: "ARS",
      frecuencia: "mensual",
      diaHabitual: null,
      desde: "2026-12",
      hasta: null,
      cargadoEn: "2026-12",
    });
  });

  it("respeta lo que viene en el pedido y recuerda el mes en que se cargó", async () => {
    const res = await crear({ moneda: "USD", frecuencia: "anual", diaHabitual: 10, desde: "2026-03", hasta: "2027-03" });
    expect(res.body).toMatchObject({ moneda: "USD", frecuencia: "anual", diaHabitual: 10, desde: "2026-03", hasta: "2027-03", cargadoEn: "2026-12" });
  });

  it("el mes en que se cargó no se puede cambiar", async () => {
    const { body } = await crear({ desde: "2026-03" });
    const res = await session.api.patch(`/api/gastos/${body.id}`).send({ cargadoEn: "2026-01", nombre: "Edesur" });
    expect(res.body).toMatchObject({ nombre: "Edesur", cargadoEn: "2026-12" });
  });

  it("rechaza un tipo que no existe", async () => {
    const res = await crear({ tipoId: new Types.ObjectId().toString() });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Elegí un tipo" });
  });

  it("rechaza un medio que no existe", async () => {
    const res = await crear({ medioId: "no-es-un-id" });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Elegí cómo se paga" });
  });

  it("rechaza datos inválidos", async () => {
    const res = await crear({ nombre: "" });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Revisá los datos del gasto" });
  });
});

describe("GET /api/gastos", () => {
  it("lista los gastos que no están borrados", async () => {
    await crear();
    const { body } = await crear({ nombre: "Metrogas" });
    await GastoModel.updateOne({ _id: body.id }, { borradoEn: new Date() });
    const res = await session.api.get("/api/gastos");
    expect(res.body.map(({ nombre }: { nombre: string }) => nombre)).toEqual(["Edenor"]);
  });
});

describe("PATCH /api/gastos/:id", () => {
  it("da de baja con el mes actual", async () => {
    const { body } = await crear({ desde: "2026-10" });
    const res = await session.api.patch(`/api/gastos/${body.id}`).send({ hasta: "2026-12" });
    expect(res.status).toBe(200);
    expect(res.body.hasta).toBe("2026-12");
  });

  it("reactiva con hasta null", async () => {
    const { body } = await crear({ hasta: "2026-12" });
    const res = await session.api.patch(`/api/gastos/${body.id}`).send({ hasta: null });
    expect(res.body.hasta).toBeNull();
  });

  it("rechaza un último mes anterior al primero guardado", async () => {
    const { body } = await crear({ desde: "2026-12" });
    const res = await session.api.patch(`/api/gastos/${body.id}`).send({ hasta: "2026-11" });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "El último mes no puede ser anterior al primero" });
  });

  it("rechaza cambiar a un tipo que no existe", async () => {
    const { body } = await crear();
    const res = await session.api.patch(`/api/gastos/${body.id}`).send({ tipoId: new Types.ObjectId().toString() });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Elegí un tipo" });
  });

  it("responde 404 si no existe o el id es inválido", async () => {
    expect((await session.api.patch(`/api/gastos/${new Types.ObjectId().toString()}`).send({ nombre: "X" })).status).toBe(404);
    expect((await session.api.patch("/api/gastos/no-es-un-id").send({ nombre: "X" })).status).toBe(404);
  });
});

describe("DELETE y restaurar", () => {
  it("borrar lo saca de la lista y restaurar lo devuelve", async () => {
    const { body } = await crear();
    expect((await session.api.delete(`/api/gastos/${body.id}`)).status).toBe(204);
    expect((await session.api.get("/api/gastos")).body).toEqual([]);
    const restaurado = await session.api.post(`/api/gastos/${body.id}/restaurar`);
    expect(restaurado.status).toBe(200);
    expect(restaurado.body).toEqual(body);
    expect((await session.api.get("/api/gastos")).body).toHaveLength(1);
  });

  it("borrar uno que ya está borrado responde 404", async () => {
    const { body } = await crear();
    await session.api.delete(`/api/gastos/${body.id}`);
    expect((await session.api.delete(`/api/gastos/${body.id}`)).status).toBe(404);
  });
});
