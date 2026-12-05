import { describe, expect, it } from "vitest";
import type { GastoDTO, VencimientoDTO } from "../dtos.js";
import { anotado, gasto } from "./fixtures.test-helpers.js";
import { armarVencimientos, claveVencimiento, type VencimientoVista } from "./vencimientos.js";

const HOY = "2026-12-05";

const seguro = gasto("seguro", "Seguro camioneta");
const edenor = gasto("edenor", "Edenor");
const aysa = gasto("aysa", "Aysa", { desde: "2026-12", diaHabitual: 11 });

const anotadosDe = (gastoId: string, lista: VencimientoDTO[]): VencimientoDTO[] => lista.map((item) => ({ ...item, gastoId }));

const ANOTADOS: VencimientoDTO[] = [
  ...anotadosDe("seguro", [
    anotado("2026-10", 92000, { fecha: "2026-10-15", pagado: true, pagadoEn: "2026-10-14T12:00:00.000Z" }),
    anotado("2026-11", 92000, { fecha: "2026-11-15", pagado: true, pagadoEn: "2026-11-14T12:00:00.000Z" }),
  ]),
  ...anotadosDe("edenor", [anotado("2026-11", 46000, { fecha: "2026-11-03" })]),
];

const armar = (gastos: GastoDTO[], anotados: VencimientoDTO[], hasta = "2027-03"): VencimientoVista[] =>
  armarVencimientos({ gastos, anotados, desde: "2026-10", hasta, hoy: HOY });

const buscar = (vistas: VencimientoVista[], gastoId: string, mes: string): VencimientoVista | undefined =>
  vistas.find((vista) => vista.gasto.id === gastoId && vista.mes === mes);

describe("armarVencimientos", () => {
  const vistas = armar([seguro, edenor, aysa], ANOTADOS);

  it("sugiere monto y fecha cuando los dos meses anteriores confirmados son iguales", () => {
    expect(buscar(vistas, "seguro", "2026-12")).toMatchObject({
      estado: "sugerido", monto: 92000, montoSugerido: true, fecha: "2026-12-15", fechaSugerida: true, pagado: false, anotado: null,
    });
  });

  it("la sugerencia llega a los meses futuros", () => {
    expect(buscar(vistas, "seguro", "2027-03")).toMatchObject({ estado: "sugerido", monto: 92000 });
  });

  it("un monto anotado sin pagar con la fecha pasada está vencido", () => {
    expect(buscar(vistas, "edenor", "2026-11")).toMatchObject({ estado: "anotado", vencido: true, montoSugerido: false, fechaSugerida: false });
  });

  it("un vencimiento sin monto dentro del horizonte está en falta el monto", () => {
    expect(buscar(vistas, "aysa", "2026-12")).toMatchObject({ estado: "faltaMonto", fecha: "2026-12-11", vencido: false });
  });

  it("un vencimiento sin monto más allá del horizonte está en todavía no", () => {
    expect(buscar(vistas, "aysa", "2027-02")).toMatchObject({ estado: "todaviaNo" });
  });

  it("un pagado no está vencido aunque la fecha haya pasado", () => {
    expect(buscar(vistas, "seguro", "2026-10")).toMatchObject({ estado: "pagado", vencido: false });
  });

  it("un mes que no se paga no está vencido", () => {
    const conNoSePaga = armar([edenor], anotadosDe("edenor", [anotado("2026-11", null, { fecha: "2026-11-03", noSePaga: true })]));
    expect(buscar(conNoSePaga, "edenor", "2026-11")).toMatchObject({ estado: "noSePaga", vencido: false, monto: null });
  });

  it("guarda el anotado original para poder deshacer", () => {
    expect(buscar(vistas, "edenor", "2026-11")?.anotado).toEqual(anotadosDe("edenor", [anotado("2026-11", 46000, { fecha: "2026-11-03" })])[0]);
  });

  it("si cambió la frecuencia, lo anotado en un mes que ya no le toca se sigue mostrando", () => {
    const bimestral = gasto("luz", "Luz", { frecuencia: "bimestral", desde: "2026-10" });
    const conCambio = armar([bimestral], anotadosDe("luz", [anotado("2026-11", 30000, { fecha: "2026-11-10" })]));
    expect(buscar(conCambio, "luz", "2026-11")).toMatchObject({ estado: "anotado", monto: 30000 });
    expect(buscar(conCambio, "luz", "2026-12")).toMatchObject({ estado: "faltaMonto" });
  });

  it("no genera meses después del último mes del gasto", () => {
    const terminado = gasto("cuota", "Cuota purificador", { hasta: "2026-11" });
    expect(buscar(armar([terminado], []), "cuota", "2026-12")).toBeUndefined();
  });

  it("no aparece nada anterior al mes en que se cargó el gasto, aunque diga que empezó antes", () => {
    const anual = gasto("seguro-auto", "Seguro auto", { frecuencia: "anual", desde: "2026-03", cargadoEn: "2026-12" });
    const mensual = gasto("gimnasio", "Gimnasio", { desde: "2025-01", cargadoEn: "2026-12" });
    const vistasDesdeAntes = armarVencimientos({ gastos: [anual, mensual], anotados: [], desde: "2025-01", hasta: "2027-03", hoy: HOY });
    const mesesDe = (gastoId: string) => vistasDesdeAntes.filter((item) => item.gasto.id === gastoId).map(({ mes }) => mes);
    expect(mesesDe("seguro-auto")).toEqual(["2027-03"]);
    expect(mesesDe("gimnasio")).toEqual(["2026-12", "2027-01", "2027-02", "2027-03"]);
  });

  it("lo anotado antes del mes en que se cargó el gasto se sigue viendo", () => {
    const mensual = gasto("gimnasio", "Gimnasio", { desde: "2025-01", cargadoEn: "2026-12" });
    const conAnotado = armar([mensual], anotadosDe("gimnasio", [anotado("2026-11", 20000, { fecha: "2026-11-10" })]), "2026-12");
    expect(conAnotado.map(({ mes }) => mes)).toEqual(["2026-11", "2026-12"]);
  });

  it("ordena por fecha y después por nombre", () => {
    const mismoDia = [gasto("b", "Metrogas", { diaHabitual: 9 }), gasto("a", "Claro", { diaHabitual: 9 })];
    const diciembre = armar(mismoDia, [], "2026-12").filter((vista) => vista.mes === "2026-12");
    expect(diciembre.map((vista) => vista.gasto.nombre)).toEqual(["Claro", "Metrogas"]);
    const fechas = vistas.map((vista) => vista.fecha);
    expect(fechas).toEqual([...fechas].sort());
  });
});

describe("claveVencimiento", () => {
  it("combina gasto y mes", () => {
    expect(claveVencimiento("seguro", "2026-12")).not.toBe(claveVencimiento("seguro", "2027-12"));
  });
});
