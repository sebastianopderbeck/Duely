import { describe, expect, it } from "vitest";
import { AJUSTES_PATH, TABS, tabActiva } from "./tabs.js";

describe("pestañas", () => {
  it("son Lo que viene, Planilla, Mis gastos y Deudas, en ese orden", () => {
    expect(TABS).toEqual([
      { path: "/", label: "Lo que viene" },
      { path: "/planilla", label: "Planilla" },
      { path: "/gastos", label: "Mis gastos" },
      { path: "/deudas", label: "Deudas" },
    ]);
    expect(AJUSTES_PATH).toBe("/ajustes");
  });

  it.each([
    ["/", "/"],
    ["/planilla", "/planilla"],
    ["/gastos", "/gastos"],
    ["/deudas", "/deudas"],
    ["/deudas/abc123", "/deudas"],
    ["/ajustes", false],
    ["/otra", false],
  ])("en %s la pestaña activa es %s", (pathname, activa) => {
    expect(tabActiva(pathname)).toBe(activa);
  });
});
