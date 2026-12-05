import { describe, expect, it } from "vitest";
import { Types } from "mongoose";
import request from "supertest";
import type { DeudaDTO } from "@vencimientos/shared";
import { withDb } from "../../testing/withDb.js";
import { withAuthedApi } from "../../testing/auth.js";
import { TEST_CONFIG } from "../../testing/config.js";
import { createApp } from "../app.js";

withDb();
const AHORA = new Date("2026-12-05T15:00:00Z");
const session = withAuthedApi(createApp(TEST_CONFIG, { now: () => AHORA }));

const crear = (extra: Record<string, unknown> = {}) =>
  session.api.post("/api/deudas").send({ persona: "Juan", moneda: "USD", total: 10000, ...extra });

const crearDeuda = async (extra: Record<string, unknown> = {}): Promise<DeudaDTO> => (await crear(extra)).body as DeudaDTO;

const anotar = (id: string, pago: Record<string, unknown> = {}) =>
  session.api.post(`/api/deudas/${id}/pagos`).send({ fecha: "2026-12-03", pesos: 1400000, cambio: 1400, ...pago });

const conUnPago = async (): Promise<{ deuda: DeudaDTO; pagoId: string }> => {
  const deuda = await crearDeuda();
  const { body } = await anotar(deuda.id);
  return { deuda, pagoId: (body as DeudaDTO).pagos[0].id };
};

describe("POST /api/deudas", () => {
  it("crea una deuda sin pagos", async () => {
    const res = await crear({ persona: "  Juan " });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(String), persona: "Juan", moneda: "USD", total: 10000, pagos: [] });
  });

  it("rechaza datos inválidos", async () => {
    const res = await crear({ total: 0 });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Revisá los datos de la deuda" });
  });
});

describe("GET /api/deudas", () => {
  it("lista las que no están borradas, en el orden en que se cargaron", async () => {
    const juan = await crearDeuda();
    await crearDeuda({ persona: "Marta", moneda: "ARS", total: 300000 });
    await crearDeuda({ persona: "Pedro" });
    await session.api.delete(`/api/deudas/${juan.id}`);
    const res = await session.api.get("/api/deudas");
    expect((res.body as DeudaDTO[]).map(({ persona }) => persona)).toEqual(["Marta", "Pedro"]);
  });
});

describe("PATCH /api/deudas/:id", () => {
  it("cambia la persona y el total", async () => {
    const deuda = await crearDeuda();
    const res = await session.api.patch(`/api/deudas/${deuda.id}`).send({ persona: "Juan Pérez", total: 12000 });
    expect(res.body).toMatchObject({ persona: "Juan Pérez", total: 12000, moneda: "USD" });
  });

  it("sin pagos deja cambiar la moneda", async () => {
    const deuda = await crearDeuda();
    const res = await session.api.patch(`/api/deudas/${deuda.id}`).send({ moneda: "ARS" });
    expect(res.body).toMatchObject({ moneda: "ARS" });
  });

  it("con pagos no deja cambiar la moneda", async () => {
    const { deuda } = await conUnPago();
    const res = await session.api.patch(`/api/deudas/${deuda.id}`).send({ moneda: "ARS" });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "No se puede cambiar la moneda: ya tiene pagos anotados" });
  });

  it("rechaza datos inválidos", async () => {
    const deuda = await crearDeuda();
    const res = await session.api.patch(`/api/deudas/${deuda.id}`).send({ persona: "" });
    expect(res.status).toBe(400);
  });
});

describe("pagos", () => {
  it("anotar un pago lo agrega a la deuda", async () => {
    const deuda = await crearDeuda();
    const res = await anotar(deuda.id);
    expect(res.status).toBe(201);
    expect(res.body.pagos).toEqual([{ id: expect.any(String), fecha: "2026-12-03", pesos: 1400000, cambio: 1400 }]);
  });

  it("en una deuda en dólares el cambio es obligatorio", async () => {
    const deuda = await crearDeuda();
    const res = await anotar(deuda.id, { cambio: null });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Falta a cuánto estaba el dólar" });
  });

  it("en una deuda en pesos no guarda cambio", async () => {
    const deuda = await crearDeuda({ moneda: "ARS", total: 300000 });
    const res = await anotar(deuda.id, { pesos: 100000, cambio: 1400 });
    expect(res.body.pagos[0]).toMatchObject({ pesos: 100000, cambio: null });
  });

  it("rechaza un pago inválido", async () => {
    const deuda = await crearDeuda();
    const res = await anotar(deuda.id, { pesos: 0 });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Revisá los datos del pago" });
  });

  it("cambiar un pago lo reemplaza", async () => {
    const { deuda, pagoId } = await conUnPago();
    const res = await session.api.put(`/api/deudas/${deuda.id}/pagos/${pagoId}`).send({ fecha: "2026-12-04", pesos: 1500000, cambio: 1500 });
    expect(res.status).toBe(200);
    expect(res.body.pagos).toEqual([{ id: pagoId, fecha: "2026-12-04", pesos: 1500000, cambio: 1500 }]);
  });

  it("borrar un pago lo saca", async () => {
    const { deuda, pagoId } = await conUnPago();
    const res = await session.api.delete(`/api/deudas/${deuda.id}/pagos/${pagoId}`);
    expect(res.status).toBe(200);
    expect(res.body.pagos).toEqual([]);
  });

  it("una deuda o un pago que no existen responden 404", async () => {
    const { deuda } = await conUnPago();
    const otroId = new Types.ObjectId().toString();
    expect((await anotar(otroId)).status).toBe(404);
    expect((await anotar("no-es-un-id")).status).toBe(404);
    expect((await session.api.put(`/api/deudas/${deuda.id}/pagos/${otroId}`).send({ fecha: "2026-12-04", pesos: 1, cambio: 1 })).status).toBe(404);
    expect((await session.api.delete(`/api/deudas/${deuda.id}/pagos/no-es-un-id`)).status).toBe(404);
  });
});

describe("borrar y restaurar", () => {
  it("borrar la saca y restaurar la devuelve con sus pagos", async () => {
    const { deuda, pagoId } = await conUnPago();
    expect((await session.api.delete(`/api/deudas/${deuda.id}`)).status).toBe(204);
    expect((await anotar(deuda.id)).status).toBe(404);
    const res = await session.api.post(`/api/deudas/${deuda.id}/restaurar`);
    expect(res.status).toBe(200);
    expect(res.body.pagos.map(({ id }: { id: string }) => id)).toEqual([pagoId]);
  });

  it("borrar una que ya está borrada responde 404", async () => {
    const deuda = await crearDeuda();
    await session.api.delete(`/api/deudas/${deuda.id}`);
    expect((await session.api.delete(`/api/deudas/${deuda.id}`)).status).toBe(404);
  });
});

describe("sin sesión", () => {
  it("no deja ver las deudas", async () => {
    const res = await request(session.server).get("/api/deudas");
    expect(res.status).toBe(401);
  });
});
