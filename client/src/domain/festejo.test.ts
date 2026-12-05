import { describe, expect, it } from "vitest";
import type { GrupoLoQueViene, VencimientoVista } from "@vencimientos/shared";
import { gasto, vista } from "../testing/fixtures.js";
import { conFestejados } from "./festejo.js";

const HOY = "2026-12-05";
const A = vista(gasto("a", "Aysa"), "2026-12", "2026-12-09");
const B = vista(gasto("b", "Banco"), "2026-12", "2026-12-09");
const C = vista(gasto("c", "Cable"), "2026-12", "2026-12-20");
const VIEJO = vista(gasto("e", "Edenor"), "2026-11", "2026-11-20");

const nombres = (grupos: GrupoLoQueViene[]) => grupos.map(({ grupo, items }) => [grupo, items.map(({ gasto: { nombre } }: VencimientoVista) => nombre)]);

describe("conFestejados", () => {
  it("sin festejos deja los grupos como están", () => {
    const grupos: GrupoLoQueViene[] = [{ grupo: "estaSemana", items: [A] }];
    expect(conFestejados(grupos, [], HOY)).toBe(grupos);
  });

  it("vuelve a poner un recién pagado en su lugar, ordenado por fecha y nombre", () => {
    const grupos: GrupoLoQueViene[] = [{ grupo: "estaSemana", items: [B] }, { grupo: "masAdelante", items: [C] }];
    expect(nombres(conFestejados(grupos, [A], HOY))).toEqual([["estaSemana", ["Aysa", "Banco"]], ["masAdelante", ["Cable"]]]);
  });

  it("si su grupo quedó vacío, lo vuelve a armar en el orden de urgencia", () => {
    const grupos: GrupoLoQueViene[] = [{ grupo: "masAdelante", items: [C] }];
    expect(nombres(conFestejados(grupos, [VIEJO, A], HOY))).toEqual([
      ["yaVencio", ["Edenor"]],
      ["estaSemana", ["Aysa"]],
      ["masAdelante", ["Cable"]],
    ]);
  });

  it("no repite uno que todavía está en la lista", () => {
    const grupos: GrupoLoQueViene[] = [{ grupo: "estaSemana", items: [A] }];
    expect(nombres(conFestejados(grupos, [A], HOY))).toEqual([["estaSemana", ["Aysa"]]]);
  });
});
