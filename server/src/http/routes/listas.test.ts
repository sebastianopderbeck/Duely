import { describe, expect, it } from "vitest";
import { Types } from "mongoose";
import request from "supertest";
import { withDb } from "../../testing/withDb.js";
import { withAuthedApi } from "../../testing/auth.js";
import { TEST_CONFIG } from "../../testing/config.js";
import { GastoModel, MedioModel, TipoModel } from "../../db/models.js";
import { createApp } from "../app.js";

withDb();
const session = withAuthedApi(createApp(TEST_CONFIG));

const CASOS = [
  { ruta: "/api/tipos", modelo: TipoModel, campo: "tipoId" },
  { ruta: "/api/medios", modelo: MedioModel, campo: "medioId" },
] as const;

const crearGastoCon = (campo: "tipoId" | "medioId", id: Types.ObjectId, extra: Record<string, unknown> = {}) =>
  GastoModel.create({
    nombre: "Edenor",
    tipoId: new Types.ObjectId(),
    medioId: new Types.ObjectId(),
    moneda: "ARS",
    frecuencia: "mensual",
    desde: "2026-12",
    [campo]: id,
    ...extra,
  });

describe.each(CASOS)("$ruta", ({ ruta, modelo, campo }) => {
  const sembrar = async () => {
    const [a, b, c] = await modelo.insertMany([{ nombre: "B", orden: 1 }, { nombre: "A", orden: 0 }, { nombre: "C", orden: 2 }]);
    return { a, b, c };
  };

  it("sin sesión responde 401", async () => {
    expect((await request(session.server).get(ruta)).status).toBe(401);
  });

  it("lista ordenado por orden", async () => {
    await sembrar();
    const res = await session.api.get(ruta);
    expect(res.status).toBe(200);
    expect(res.body.map(({ nombre }: { nombre: string }) => nombre)).toEqual(["A", "B", "C"]);
  });

  it("agrega al final", async () => {
    await sembrar();
    const res = await session.api.post(ruta).send({ nombre: "  Visa 1234 " });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ nombre: "Visa 1234", orden: 3 });
  });

  it("agrega el primero con orden 0", async () => {
    const res = await session.api.post(ruta).send({ nombre: "Amex" });
    expect(res.body).toMatchObject({ nombre: "Amex", orden: 0 });
  });

  it("rechaza un nombre vacío", async () => {
    const res = await session.api.post(ruta).send({ nombre: " " });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Escribí un nombre" });
  });

  it("cambia el nombre", async () => {
    const { a } = await sembrar();
    const res = await session.api.patch(`${ruta}/${a.id}`).send({ nombre: "Amex" });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: a.id, nombre: "Amex" });
  });

  it("reordena con la lista completa de ids", async () => {
    const { a, b, c } = await sembrar();
    const res = await session.api.put(`${ruta}/orden`).send({ ids: [c.id, a.id, b.id] });
    expect(res.status).toBe(200);
    expect(res.body.map(({ nombre }: { nombre: string }) => nombre)).toEqual(["C", "B", "A"]);
  });

  it("rechaza un orden que no coincide con la lista", async () => {
    const { a, b } = await sembrar();
    const res = await session.api.put(`${ruta}/orden`).send({ ids: [a.id, b.id] });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "La lista no coincide" });
  });

  it("quita uno que ningún gasto usa", async () => {
    const { a } = await sembrar();
    expect((await session.api.delete(`${ruta}/${a.id}`)).status).toBe(204);
    expect(await modelo.countDocuments()).toBe(2);
  });

  it("no quita uno que usa algún gasto", async () => {
    const { a } = await sembrar();
    await crearGastoCon(campo, a._id);
    const res = await session.api.delete(`${ruta}/${a.id}`);
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: "No se puede quitar: lo usa algún gasto." });
  });

  it("quita uno que solo usa un gasto borrado", async () => {
    const { a } = await sembrar();
    await crearGastoCon(campo, a._id, { borradoEn: new Date() });
    expect((await session.api.delete(`${ruta}/${a.id}`)).status).toBe(204);
  });

  it("responde 404 si no existe o el id es inválido", async () => {
    expect((await session.api.delete(`${ruta}/${new Types.ObjectId().toString()}`)).status).toBe(404);
    expect((await session.api.patch(`${ruta}/no-es-un-id`).send({ nombre: "X" })).status).toBe(404);
  });
});
