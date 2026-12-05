import { describe, expect, it } from "vitest";
import { MEDIO_VISA, MEDIOS, TIPO_SEGUROS, TIPOS, gasto } from "./fixtures.test-helpers.js";
import { SIN_FILTROS, cumpleFiltros, describirFiltros, hayFiltros } from "./filtros.js";

const seguroEnVisa = gasto("seguro", "Seguro casa", { tipoId: TIPO_SEGUROS.id, medioId: MEDIO_VISA.id });
const luz = gasto("luz", "Edenor");

describe("cumpleFiltros", () => {
  it("sin filtros, todo cumple", () => {
    expect(cumpleFiltros(luz, SIN_FILTROS)).toBe(true);
  });

  it("filtra por tipo", () => {
    expect(cumpleFiltros(seguroEnVisa, { tipoId: TIPO_SEGUROS.id, medioId: null })).toBe(true);
    expect(cumpleFiltros(luz, { tipoId: TIPO_SEGUROS.id, medioId: null })).toBe(false);
  });

  it("filtra por tipo y medio a la vez", () => {
    expect(cumpleFiltros(seguroEnVisa, { tipoId: TIPO_SEGUROS.id, medioId: MEDIO_VISA.id })).toBe(true);
    expect(cumpleFiltros(gasto("otro", "Seguro vida", { tipoId: TIPO_SEGUROS.id }), { tipoId: TIPO_SEGUROS.id, medioId: MEDIO_VISA.id })).toBe(false);
  });
});

describe("hayFiltros", () => {
  it("es falso sin filtros y verdadero con alguno", () => {
    expect(hayFiltros(SIN_FILTROS)).toBe(false);
    expect(hayFiltros({ tipoId: null, medioId: MEDIO_VISA.id })).toBe(true);
  });
});

describe("describirFiltros", () => {
  it("describe un filtro por tipo", () => {
    expect(describirFiltros({ tipoId: TIPO_SEGUROS.id, medioId: null }, TIPOS, MEDIOS)).toBe("Mostrando solo Seguros");
  });

  it("describe un filtro por medio", () => {
    expect(describirFiltros({ tipoId: null, medioId: MEDIO_VISA.id }, TIPOS, MEDIOS)).toBe("Mostrando solo lo que se paga con Visa 1234");
  });

  it("describe los dos filtros juntos", () => {
    expect(describirFiltros({ tipoId: TIPO_SEGUROS.id, medioId: MEDIO_VISA.id }, TIPOS, MEDIOS)).toBe("Mostrando solo Seguros que se pagan con Visa 1234");
  });

  it("sin filtros no dice nada", () => {
    expect(describirFiltros(SIN_FILTROS, TIPOS, MEDIOS)).toBeNull();
  });
});
