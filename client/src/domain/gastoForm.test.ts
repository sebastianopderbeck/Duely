import { describe, expect, it } from "vitest";
import { MEDIOS, MEDIO_VISA, TIPOS, TIPO_SEGUROS, gasto } from "../testing/fixtures.js";
import { aGastoInput, validarGasto, valoresIniciales, type GastoFormValues } from "./gastoForm.js";

const MES_ACTUAL = "2026-12";

const valoresValidos = (extra: Partial<GastoFormValues> = {}): GastoFormValues => ({
  nombre: "Seguro del auto",
  tipoId: TIPO_SEGUROS.id,
  medioId: MEDIO_VISA.id,
  moneda: "ARS",
  frecuencia: "mensual",
  diaHabitual: "",
  desde: "2026-12",
  termina: false,
  hasta: "2026-12",
  ...extra,
});

describe("valoresIniciales", () => {
  it("un gasto nuevo arranca este mes, en pesos, todos los meses y sin tipo ni medio elegidos", () => {
    expect(valoresIniciales(null, MES_ACTUAL, TIPOS, MEDIOS)).toEqual({
      nombre: "",
      tipoId: "",
      medioId: "",
      moneda: "ARS",
      frecuencia: "mensual",
      diaHabitual: "",
      desde: MES_ACTUAL,
      termina: false,
      hasta: MES_ACTUAL,
    });
  });

  it("si hay un solo tipo y un solo medio, ya vienen elegidos", () => {
    const valores = valoresIniciales(null, MES_ACTUAL, [TIPO_SEGUROS], [MEDIO_VISA]);
    expect(valores.tipoId).toBe(TIPO_SEGUROS.id);
    expect(valores.medioId).toBe(MEDIO_VISA.id);
  });

  it("un gasto existente trae sus valores", () => {
    const existente = gasto("g1", "Edenor", { diaHabitual: 15, desde: "2026-03", hasta: "2027-02", frecuencia: "bimestral" });
    expect(valoresIniciales(existente, MES_ACTUAL, TIPOS, MEDIOS)).toMatchObject({
      nombre: "Edenor",
      diaHabitual: "15",
      frecuencia: "bimestral",
      desde: "2026-03",
      termina: true,
      hasta: "2027-02",
    });
  });

  it("un gasto sin fin propone como último mes el actual", () => {
    const existente = gasto("g1", "Edenor", { desde: "2026-03" });
    expect(valoresIniciales(existente, MES_ACTUAL, TIPOS, MEDIOS)).toMatchObject({ termina: false, hasta: MES_ACTUAL });
  });

  it("si el gasto empieza más adelante, el último mes propuesto no queda antes del primero", () => {
    const existente = gasto("g1", "Patente", { desde: "2027-03" });
    expect(valoresIniciales(existente, MES_ACTUAL, TIPOS, MEDIOS).hasta).toBe("2027-03");
  });
});

describe("validarGasto", () => {
  it("con todo bien no hay errores", () => {
    expect(validarGasto(valoresValidos()).size).toBe(0);
  });

  it.each<[Partial<GastoFormValues>, keyof GastoFormValues, string]>([
    [{ nombre: "   " }, "nombre", "Escribí cómo se llama"],
    [{ nombre: "x".repeat(61) }, "nombre", "Tiene que tener 60 letras o menos"],
    [{ tipoId: "" }, "tipoId", "Elegí un tipo"],
    [{ medioId: "" }, "medioId", "Elegí cómo se paga"],
    [{ diaHabitual: "32" }, "diaHabitual", "Tiene que ser un día del 1 al 31"],
    [{ diaHabitual: "0" }, "diaHabitual", "Tiene que ser un día del 1 al 31"],
    [{ diaHabitual: "1,5" }, "diaHabitual", "Tiene que ser un día del 1 al 31"],
    [{ desde: "" }, "desde", "Elegí desde qué mes"],
    [{ termina: true, desde: "2026-12", hasta: "2026-11" }, "hasta", "Tiene que ser el mismo mes o uno después de “Desde”"],
    [{ termina: true, hasta: "" }, "hasta", "Elegí el último mes"],
  ])("%o da en %s «%s»", (cambios, campo, mensaje) => {
    expect(validarGasto(valoresValidos(cambios)).get(campo)).toBe(mensaje);
  });

  it("si no termina, no revisa el último mes", () => {
    expect(validarGasto(valoresValidos({ termina: false, hasta: "2020-01" })).size).toBe(0);
  });

  it("acepta un día habitual con espacios", () => {
    expect(validarGasto(valoresValidos({ diaHabitual: " 10 " })).size).toBe(0);
  });
});

describe("aGastoInput", () => {
  it("arma lo que espera el server", () => {
    expect(aGastoInput(valoresValidos({ nombre: "  Seguro del auto ", diaHabitual: " 10 ", termina: true, hasta: "2027-06" }))).toEqual({
      nombre: "Seguro del auto",
      tipoId: TIPO_SEGUROS.id,
      medioId: MEDIO_VISA.id,
      moneda: "ARS",
      frecuencia: "mensual",
      diaHabitual: 10,
      desde: "2026-12",
      hasta: "2027-06",
    });
  });

  it("sin día habitual ni fin manda null", () => {
    expect(aGastoInput(valoresValidos())).toMatchObject({ diaHabitual: null, hasta: null });
  });
});
