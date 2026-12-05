import { describe, expect, it } from "vitest";
import {
  deudaCreateSchema, deudaUpdateSchema, gastoCreateSchema, gastoUpdateSchema, isoDateSchema, itemListaInputSchema, mesSchema,
  pagoInputSchema, vencimientoInputSchema,
} from "./dtos.js";

describe("gastoCreateSchema", () => {
  it("rechaza un nombre en blanco", () => {
    expect(gastoCreateSchema.safeParse({ nombre: "  ", tipoId: "t", medioId: "m" }).success).toBe(false);
  });

  it("rechaza un último mes anterior al primero", () => {
    expect(gastoCreateSchema.safeParse({ nombre: "Edenor", tipoId: "t", medioId: "m", desde: "2026-12", hasta: "2026-11" }).success).toBe(false);
  });

  it("acepta lo mínimo y recorta el nombre", () => {
    const parsed = gastoCreateSchema.parse({ nombre: "  Edenor ", tipoId: "t", medioId: "m" });
    expect(parsed.nombre).toBe("Edenor");
  });

  it("rechaza un día habitual fuera de 1 a 31", () => {
    expect(gastoCreateSchema.safeParse({ nombre: "Edenor", tipoId: "t", medioId: "m", diaHabitual: 32 }).success).toBe(false);
  });
});

describe("gastoUpdateSchema", () => {
  it("acepta sacar el último mes con null", () => {
    expect(gastoUpdateSchema.parse({ hasta: null })).toEqual({ hasta: null });
  });
});

describe("vencimientoInputSchema", () => {
  it("no deja marcar pagado sin monto", () => {
    expect(vencimientoInputSchema.safeParse({ fecha: null, monto: null, pagado: true, noSePaga: false }).success).toBe(false);
  });

  it("no acepta un monto en cero", () => {
    expect(vencimientoInputSchema.safeParse({ fecha: "2026-12-15", monto: 0, pagado: false, noSePaga: false }).success).toBe(false);
  });

  it("acepta un monto pagado con fecha", () => {
    expect(vencimientoInputSchema.safeParse({ fecha: "2026-12-15", monto: 92000, pagado: true, noSePaga: false }).success).toBe(true);
  });
});

describe("isoDateSchema y mesSchema", () => {
  it("rechazan fechas y meses que no existen", () => {
    expect(isoDateSchema.safeParse("2026-02-30").success).toBe(false);
    expect(mesSchema.safeParse("2026-13").success).toBe(false);
    expect(isoDateSchema.safeParse("2028-02-29").success).toBe(true);
  });
});

describe("itemListaInputSchema", () => {
  it("rechaza un nombre vacío", () => {
    expect(itemListaInputSchema.safeParse({ nombre: " " }).success).toBe(false);
  });
});

describe("deudaCreateSchema", () => {
  it("recorta la persona y acepta pesos o dólares", () => {
    expect(deudaCreateSchema.parse({ persona: "  Juan ", moneda: "USD", total: 10000 })).toEqual({ persona: "Juan", moneda: "USD", total: 10000 });
  });

  it("rechaza una persona en blanco o un total en cero", () => {
    expect(deudaCreateSchema.safeParse({ persona: " ", moneda: "ARS", total: 1 }).success).toBe(false);
    expect(deudaCreateSchema.safeParse({ persona: "Juan", moneda: "ARS", total: 0 }).success).toBe(false);
  });
});

describe("deudaUpdateSchema", () => {
  it("acepta cambiar solo una parte", () => {
    expect(deudaUpdateSchema.parse({ total: 12000 })).toEqual({ total: 12000 });
  });
});

describe("pagoInputSchema", () => {
  it("acepta un pago en pesos con o sin cambio", () => {
    expect(pagoInputSchema.safeParse({ fecha: "2026-12-05", pesos: 1400000, cambio: 1400 }).success).toBe(true);
    expect(pagoInputSchema.safeParse({ fecha: "2026-12-05", pesos: 50000, cambio: null }).success).toBe(true);
  });

  it("rechaza pesos o cambio en cero y una fecha que no existe", () => {
    expect(pagoInputSchema.safeParse({ fecha: "2026-12-05", pesos: 0, cambio: null }).success).toBe(false);
    expect(pagoInputSchema.safeParse({ fecha: "2026-12-05", pesos: 1, cambio: 0 }).success).toBe(false);
    expect(pagoInputSchema.safeParse({ fecha: "2026-02-30", pesos: 1, cambio: null }).success).toBe(false);
  });
});
