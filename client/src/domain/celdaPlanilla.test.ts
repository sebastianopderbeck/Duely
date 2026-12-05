import { describe, expect, it } from "vitest";
import type { TotalMes } from "@vencimientos/shared";
import { gasto, vista } from "../testing/fixtures.js";
import { contenidoCelda, etiquetaCelda, textoTotalMes } from "./celdaPlanilla.js";

const HOY = "2026-12-05";
const EDENOR = gasto("g1", "Edenor");
const base = (extra: Parameters<typeof vista>[3]) => vista(EDENOR, "2026-12", "2026-12-20", extra);

describe("contenidoCelda", () => {
  it("un mes en que no vence es un «—» gris que no se abre", () => {
    expect(contenidoCelda(null, HOY)).toEqual({ aspecto: "noSePaga", principal: "—", secundario: null, estado: "no vence", abre: false });
  });

  it("uno que no se paga también es «—», pero se puede abrir", () => {
    expect(contenidoCelda(base({ noSePaga: true, monto: null, estado: "noSePaga" }), HOY)).toEqual({
      aspecto: "noSePaga", principal: "—", secundario: null, estado: "no se paga", abre: true,
    });
  });

  it("uno pagado muestra monto y fecha", () => {
    expect(contenidoCelda(base({ pagado: true, monto: 48300, estado: "pagado" }), HOY)).toEqual({
      aspecto: "pagado", principal: "$ 48.300", secundario: "20 de dic.", estado: "pagado", abre: true,
    });
  });

  it("uno sugerido lleva ⚠", () => {
    expect(contenidoCelda(base({ monto: 92000, montoSugerido: true, fechaSugerida: true, estado: "sugerido" }), HOY)).toMatchObject({
      aspecto: "sugerido", principal: "⚠ $ 92.000", secundario: "≈ 20 de dic.", estado: "sugerido",
    });
  });

  it("uno vencido lo dice", () => {
    expect(contenidoCelda(vista(EDENOR, "2026-11", "2026-11-20", { monto: 48300, vencido: true }), HOY)).toMatchObject({
      aspecto: "vencido", principal: "$ 48.300", estado: "venció",
    });
  });

  it("sin monto dentro del horizonte pide el monto", () => {
    expect(contenidoCelda(base({ monto: null, fechaSugerida: true, estado: "faltaMonto" }), HOY)).toMatchObject({
      aspecto: "faltaMonto", principal: "Falta el monto", secundario: "≈ 20 de dic.", estado: "falta el monto",
    });
  });

  it("más allá del horizonte es una celda vacía y clara", () => {
    expect(contenidoCelda(vista(EDENOR, "2027-02", "2027-02-20", { monto: null, fechaSugerida: true, estado: "todaviaNo" }), HOY)).toEqual({
      aspecto: "todaviaNo", principal: "", secundario: null, estado: "todavía no", abre: true,
    });
  });

  it("uno anotado se ve normal", () => {
    expect(contenidoCelda(base({ monto: 1000 }), HOY)).toMatchObject({ aspecto: "normal", principal: "$ 1.000", estado: null });
  });
});

describe("etiquetaCelda", () => {
  it("nombra gasto, mes, monto, fecha y estado", () => {
    const pagado = base({ pagado: true, monto: 48300, estado: "pagado" });
    expect(etiquetaCelda(pagado, contenidoCelda(pagado, HOY), HOY)).toBe("Edenor, diciembre: $ 48.300, 20 de dic., pagado");
  });

  it("el sugerido se lee sin el ⚠", () => {
    const sugerido = base({ monto: 92000, montoSugerido: true, estado: "sugerido" });
    expect(etiquetaCelda(sugerido, contenidoCelda(sugerido, HOY), HOY)).toBe("Edenor, diciembre: $ 92.000, 20 de dic., sugerido");
  });

  it("uno que no se paga no lee el monto que tenía", () => {
    const noSePaga = base({ monto: 1000, noSePaga: true, estado: "noSePaga" });
    expect(etiquetaCelda(noSePaga, contenidoCelda(noSePaga, HOY), HOY)).toBe("Edenor, diciembre: no se paga");
  });

  it("sin monto ni fecha visibles no deja comas de más, y otro año lleva el año", () => {
    const todaviaNo = vista(EDENOR, "2027-02", "2027-02-20", { monto: null, estado: "todaviaNo" });
    expect(etiquetaCelda(todaviaNo, contenidoCelda(todaviaNo, HOY), HOY)).toBe("Edenor, febrero de 2027: todavía no");
  });
});

describe("textoTotalMes", () => {
  const total = (extra: Partial<TotalMes>): TotalMes => ({ mes: "2026-12", total: { ARS: 0, USD: 0 }, incluyeSugerido: false, vacio: false, ...extra });

  it("un mes sin nada dice «—»", () => {
    expect(textoTotalMes(total({ vacio: true }))).toBe("—");
  });

  it("si incluye un sugerido lleva ≈", () => {
    expect(textoTotalMes(total({ total: { ARS: 146200, USD: 12 }, incluyeSugerido: true }))).toBe("≈ $ 146.200 y US$ 12");
  });
});
