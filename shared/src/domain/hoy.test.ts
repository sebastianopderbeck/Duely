import { describe, expect, it } from "vitest";
import { hoyEnArgentina } from "./hoy.js";

describe("hoyEnArgentina", () => {
  it("a las 23:30 de Argentina sigue siendo el mismo día aunque en UTC ya sea el siguiente", () => {
    expect(hoyEnArgentina(new Date("2026-12-06T02:30:00Z"))).toBe("2026-12-05");
  });

  it("a las 00:30 de Argentina ya es el día siguiente", () => {
    expect(hoyEnArgentina(new Date("2026-12-06T03:30:00Z"))).toBe("2026-12-06");
  });
});
