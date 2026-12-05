import { describe, expect, it } from "vitest";
import { finDelHorizonte } from "./horizonte.js";

describe("finDelHorizonte", () => {
  it("a principio de mes llega hasta el fin del mes", () => {
    expect(finDelHorizonte("2026-12-05")).toBe("2026-12-31");
  });

  it("a fin de mes llega 14 días adelante", () => {
    expect(finDelHorizonte("2026-12-25")).toBe("2027-01-08");
  });
});
