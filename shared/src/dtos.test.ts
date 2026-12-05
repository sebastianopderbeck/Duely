import { describe, expect, it } from "vitest";
import {
  gastoCreateSchema, gastoUpdateSchema, isoDateSchema, itemListaInputSchema, mesSchema, vencimientoInputSchema,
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
