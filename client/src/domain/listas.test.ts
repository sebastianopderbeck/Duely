import { describe, expect, it } from "vitest";
import { TIPOS, TIPO_CASA, TIPO_SEGUROS, TIPO_SUSCRIPCIONES } from "../testing/fixtures.js";
import {
  EN_USO, PREGUNTA_AGREGAR, TITULO_MEDIOS, TITULO_TIPOS, insertarEn, mensajeDeErrorAlQuitar, mensajeQuitado, moverItem, ordenarSegun, validarNombreDeLista,
} from "./listas.js";

describe("textos de «Ajustes»", () => {
  it("títulos, pregunta y avisos", () => {
    expect(TITULO_TIPOS).toBe("Tipos de gasto");
    expect(TITULO_MEDIOS).toBe("Formas de pago");
    expect(PREGUNTA_AGREGAR).toBe("¿Cuál querés agregar?");
    expect(mensajeQuitado("Impuestos")).toBe("Listo, Impuestos quedó quitado");
  });
});

describe("moverItem", () => {
  it("sube y baja un lugar", () => {
    expect(moverItem(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
    expect(moverItem(["a", "b", "c"], "b", 1)).toEqual(["a", "c", "b"]);
  });

  it("en las puntas no hace nada", () => {
    expect(moverItem(["a", "b", "c"], "a", -1)).toEqual(["a", "b", "c"]);
    expect(moverItem(["a", "b", "c"], "c", 1)).toEqual(["a", "b", "c"]);
  });
});

describe("insertarEn", () => {
  it("vuelve a poner uno en su lugar", () => {
    expect(insertarEn(["a", "c"], "b", 1)).toEqual(["a", "b", "c"]);
  });

  it("si el lugar ya no existe, va al final", () => {
    expect(insertarEn(["a"], "b", 5)).toEqual(["a", "b"]);
  });
});

describe("validarNombreDeLista", () => {
  it("pide un nombre", () => {
    expect(validarNombreDeLista("  ", TIPOS)).toBe("Escribí un nombre");
  });

  it("no más de 40 letras", () => {
    expect(validarNombreDeLista("a".repeat(41), TIPOS)).toBe("Tiene que tener 40 letras o menos");
  });

  it("no repite uno que ya está, sin importar mayúsculas", () => {
    expect(validarNombreDeLista(" casa ", TIPOS)).toBe("Ya hay uno que se llama así");
  });

  it("al cambiar el nombre, el propio no cuenta", () => {
    expect(validarNombreDeLista("Casa", TIPOS, TIPO_CASA.id)).toBeNull();
  });

  it("uno nuevo y válido pasa", () => {
    expect(validarNombreDeLista("Mascotas", TIPOS)).toBeNull();
  });
});

describe("mensajeDeErrorAlQuitar", () => {
  it("si lo usa algún gasto lo dice", () => {
    expect(mensajeDeErrorAlQuitar({ status: 409 })).toBe(EN_USO);
    expect(EN_USO).toBe("No se puede quitar: lo usa algún gasto.");
  });

  it("cualquier otro error es el de siempre", () => {
    expect(mensajeDeErrorAlQuitar(new Error("red"))).toBe("No se pudo guardar. Revisá la conexión a internet y probá de nuevo.");
  });
});

describe("ordenarSegun", () => {
  it("pone los ítems en el orden pedido y renumera", () => {
    expect(ordenarSegun(TIPOS, [TIPO_SEGUROS.id, TIPO_CASA.id, TIPO_SUSCRIPCIONES.id])).toEqual([
      { ...TIPO_SEGUROS, orden: 0 }, { ...TIPO_CASA, orden: 1 }, { ...TIPO_SUSCRIPCIONES, orden: 2 },
    ]);
  });

  it("ignora ids que no están", () => {
    expect(ordenarSegun([TIPO_CASA], ["otro", TIPO_CASA.id])).toEqual([{ ...TIPO_CASA, orden: 0 }]);
  });
});
