import { describe, expect, it } from "vitest";
import type { DeudaDTO } from "@vencimientos/shared";
import { aDeudaInput, validarDeuda, valoresDeDeuda } from "./deudaForm.js";

const JUAN: DeudaDTO = { id: "d-juan", persona: "Juan", moneda: "USD", total: 10000, pagos: [] };

describe("formulario de deuda", () => {
  it("arranca vacío y en dólares, o con lo que ya tenía", () => {
    expect(valoresDeDeuda(null)).toEqual({ persona: "", moneda: "USD", total: "" });
    expect(valoresDeDeuda(JUAN)).toEqual({ persona: "Juan", moneda: "USD", total: "10.000" });
  });

  it("pide quién y cuánto, con ejemplo", () => {
    expect(validarDeuda({ persona: " ", moneda: "USD", total: "diez" })).toEqual(new Map([
      ["persona", "Escribí quién te debe"],
      ["total", "Escribí cuánto te debe, por ejemplo 10.000"],
    ]));
    expect(validarDeuda({ persona: "x".repeat(61), moneda: "USD", total: "10.000" }).get("persona")).toBe("Tiene que tener 60 letras o menos");
  });

  it("arma lo que se manda", () => {
    expect(aDeudaInput({ persona: "  Juan ", moneda: "ARS", total: "$ 300.000" })).toEqual({ persona: "Juan", moneda: "ARS", total: 300000 });
  });
});
