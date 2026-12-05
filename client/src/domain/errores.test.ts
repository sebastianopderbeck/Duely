import { describe, expect, it } from "vitest";
import { ERROR_GUARDAR } from "./textos.js";
import { ERROR_YA_NO_ESTA, motivoDelError } from "./errores.js";

const delServidor = (status: number, message: string) => Object.assign(new Error(message), { status });

describe("motivoDelError", () => {
  it("si ya no existe lo dice", () => {
    expect(motivoDelError(delServidor(404, "No encontrado"))).toBe(ERROR_YA_NO_ESTA);
  });

  it("si el servidor no aceptó los datos muestra su motivo", () => {
    expect(motivoDelError(delServidor(400, "No se puede cambiar la moneda: ya tiene pagos anotados"))).toBe(
      "No se puede cambiar la moneda: ya tiene pagos anotados.",
    );
  });

  it("si el servidor falló o no hay internet, pide revisar la conexión", () => {
    expect(motivoDelError(delServidor(500, "Error 500"))).toBe(ERROR_GUARDAR);
    expect(motivoDelError(new TypeError("Failed to fetch"))).toBe(ERROR_GUARDAR);
  });
});
