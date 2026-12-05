import { describe, expect, it } from "vitest";
import { MEDIOS, MEDIO_VISA, gasto } from "../testing/fixtures.js";
import {
  AGREGAR_GASTO, RUTA_AGREGAR_GASTO, SIN_GASTOS_EN_LISTA, cambiosParaDeshacer, descripcionEnLista, formaDeBaja, mensajeAgregado, mensajeBorrado,
  mensajeDeBaja, mensajeVuelve, tituloDadosDeBaja, tituloFormulario,
} from "./misGastos.js";

const EDENOR = gasto("g1", "Edenor");

describe("textos de «Mis gastos»", () => {
  it("botón, vacío y título de los dados de baja", () => {
    expect(AGREGAR_GASTO).toBe("Agregar un gasto");
    expect(SIN_GASTOS_EN_LISTA).toBe("Todavía no cargaste ningún gasto. Empezá con “Agregar un gasto”.");
    expect(tituloDadosDeBaja(1)).toBe("Dados de baja (1)");
    expect(RUTA_AGREGAR_GASTO).toBe("/gastos?nuevo=1");
  });

  it("el formulario se titula según si es nuevo", () => {
    expect(tituloFormulario(null)).toBe("Agregar un gasto");
    expect(tituloFormulario(EDENOR)).toBe("Cambiar Edenor");
  });

  it("los avisos nombran el gasto", () => {
    expect(mensajeAgregado("Edenor")).toBe("Listo, Edenor quedó agregado");
    expect(mensajeDeBaja("Edenor")).toBe("Listo, Edenor quedó dado de baja");
    expect(mensajeBorrado("Edenor")).toBe("Listo, Edenor quedó borrado");
    expect(mensajeVuelve("Edenor")).toBe("Listo, Edenor volvió a tus gastos");
  });
});

describe("descripcionEnLista", () => {
  it("dice con qué se paga y cada cuánto", () => {
    expect(descripcionEnLista(gasto("g2", "Seguro", { medioId: MEDIO_VISA.id }), MEDIOS)).toBe("Visa 1234 · Todos los meses");
    expect(descripcionEnLista(gasto("g3", "Patente", { frecuencia: "bimestral" }), MEDIOS)).toBe("Transferencia · Cada 2 meses");
  });

  it("si es en dólares lo dice", () => {
    expect(descripcionEnLista(gasto("g4", "Hosting", { moneda: "USD" }), MEDIOS)).toBe("Transferencia · Todos los meses · En dólares");
  });

  it("si el medio ya no existe, no lo inventa", () => {
    expect(descripcionEnLista(gasto("g5", "Gimnasio", { medioId: "otro" }), MEDIOS)).toBe("Todos los meses");
  });
});

describe("formaDeBaja", () => {
  it("si ya empezó, termina este mes", () => {
    expect(formaDeBaja(EDENOR, "2026-12")).toBe("hasta");
    expect(formaDeBaja(gasto("g6", "Aysa", { desde: "2026-12" }), "2026-12")).toBe("hasta");
  });

  it("si todavía no empezó, se borra", () => {
    expect(formaDeBaja(gasto("g7", "Colegio", { desde: "2027-03" }), "2026-12")).toBe("borrar");
  });
});

describe("cambiosParaDeshacer", () => {
  it("devuelve todo lo editable del gasto como estaba", () => {
    const seguro = gasto("g8", "Seguro", { diaHabitual: 15, hasta: "2027-06" });
    expect(cambiosParaDeshacer(seguro)).toEqual({
      nombre: "Seguro", tipoId: seguro.tipoId, medioId: seguro.medioId, moneda: "ARS", frecuencia: "mensual",
      diaHabitual: 15, desde: "2026-10", hasta: "2027-06",
    });
  });
});
