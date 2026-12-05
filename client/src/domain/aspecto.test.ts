import { describe, expect, it } from "vitest";
import { gasto, vista } from "../testing/fixtures.js";
import { aspectoDe } from "./aspecto.js";

const EDENOR = gasto("g1", "Edenor");

describe("aspectoDe", () => {
  it.each([
    [{ estado: "anotado" as const }, "normal"],
    [{ estado: "sugerido" as const, montoSugerido: true }, "sugerido"],
    [{ estado: "faltaMonto" as const, monto: null }, "faltaMonto"],
    [{ estado: "todaviaNo" as const, monto: null }, "todaviaNo"],
    [{ estado: "pagado" as const, pagado: true }, "pagado"],
    [{ estado: "noSePaga" as const, noSePaga: true }, "noSePaga"],
    [{ estado: "anotado" as const, vencido: true }, "vencido"],
    [{ estado: "sugerido" as const, montoSugerido: true, vencido: true }, "vencido"],
    [{ estado: "faltaMonto" as const, monto: null, vencido: true }, "vencido"],
  ])("%o se ve %s", (extra, aspecto) => {
    expect(aspectoDe(vista(EDENOR, "2026-12", "2026-12-20", extra))).toBe(aspecto);
  });
});
