import { describe, expect, it } from "vitest";
import { gasto, vista } from "../testing/fixtures.js";
import { DIAS_DE_LA_SEMANA, armarCalendario, etiquetaDelDia } from "./calendario.js";

const HOY = "2026-12-05";
const DICIEMBRE = "2026-12";

const metrogas = vista(gasto("metrogas", "Metrogas"), "2026-12", "2026-12-09");
const aysa = vista(gasto("aysa", "Aysa"), "2026-12", "2026-12-09");

const dias = (vistas = [metrogas, aysa], hoy = HOY) => armarCalendario(vistas, DICIEMBRE, hoy).flatMap((semana) => semana.dias);

describe("armarCalendario", () => {
  it("nombra los días de lunes a domingo", () => {
    expect(DIAS_DE_LA_SEMANA).toEqual(["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]);
  });

  it("arma diciembre de 2026 en 5 semanas de lunes a domingo", () => {
    const semanas = armarCalendario([], DICIEMBRE, HOY);
    expect(semanas.map(({ inicio }) => inicio)).toEqual(["2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28"]);
    expect(semanas.every((semana) => semana.dias.length === 7)).toBe(true);
    expect(semanas[0].dias[0]).toMatchObject({ fecha: "2026-11-30", delMes: false });
    expect(semanas[0].dias[1]).toMatchObject({ fecha: "2026-12-01", dia: 1, delMes: true });
    expect(semanas[4].dias[3].fecha).toBe("2026-12-31");
    expect(semanas[4].dias[4].delMes).toBe(false);
  });

  it("marca hoy y los días que pasaron", () => {
    const todos = dias();
    expect(todos.filter(({ esHoy }) => esHoy).map(({ fecha }) => fecha)).toEqual(["2026-12-05"]);
    expect(todos.find(({ fecha }) => fecha === "2026-12-04")?.pasado).toBe(true);
    expect(todos.find(({ fecha }) => fecha === "2026-12-05")?.pasado).toBe(false);
  });

  it("pone cada vencimiento en su día", () => {
    const todos = dias();
    expect(todos.find(({ fecha }) => fecha === "2026-12-09")?.vencimientos).toEqual([metrogas, aysa]);
    expect(todos.filter(({ fecha }) => fecha !== "2026-12-09").every(({ vencimientos }) => vencimientos.length === 0)).toBe(true);
  });

  it("arranca bien un mes que empieza en lunes", () => {
    const semanas = armarCalendario([], "2027-02", HOY);
    expect(semanas[0].inicio).toBe("2027-02-01");
    expect(semanas).toHaveLength(4);
  });

  it("en un mes que viene no marca hoy ni días pasados", () => {
    const enero = armarCalendario([], "2027-01", HOY).flatMap((semana) => semana.dias).filter(({ delMes }) => delMes);
    expect(enero).toHaveLength(31);
    expect(enero.some(({ esHoy, pasado }) => esHoy || pasado)).toBe(false);
  });

  it("en un mes que ya pasó todos sus días pasaron", () => {
    const noviembre = armarCalendario([], "2026-11", HOY).flatMap((semana) => semana.dias).filter(({ delMes }) => delMes);
    expect(noviembre).toHaveLength(30);
    expect(noviembre.every(({ pasado }) => pasado)).toBe(true);
  });

  it("pone los vencimientos en los días del mes que se ve", () => {
    const visaEnEnero = vista(gasto("visa", "Visa"), "2026-12", "2027-01-03");
    const enero = armarCalendario([visaEnEnero], "2027-01", HOY).flatMap((semana) => semana.dias);
    expect(enero.find(({ fecha }) => fecha === "2027-01-03")?.vencimientos).toEqual([visaEnEnero]);
  });

  it("el día de hoy lo dice", () => {
    const [semana] = armarCalendario([], DICIEMBRE, HOY);
    expect(etiquetaDelDia(semana.dias[5])).toBe("5 · hoy");
    expect(etiquetaDelDia(semana.dias[4])).toBe("4");
  });
});
