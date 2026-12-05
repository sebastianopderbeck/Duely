import { describe, expect, it } from "vitest";
import { diaDe, diasDelMes, fechaEnMes, finDeMes, mesDe, mesesEntre, sumarDias, sumarMeses } from "./mes.js";

describe("sumarMeses", () => {
  it("cruza el fin de año hacia adelante", () => {
    expect(sumarMeses("2026-12", 1)).toBe("2027-01");
  });

  it("cruza el fin de año hacia atrás", () => {
    expect(sumarMeses("2026-01", -1)).toBe("2025-12");
  });
});

describe("mesesEntre", () => {
  it("cuenta los meses entre dos meses", () => {
    expect(mesesEntre("2026-10", "2027-01")).toBe(3);
  });

  it("es negativo si el segundo es anterior", () => {
    expect(mesesEntre("2026-10", "2026-08")).toBe(-2);
  });
});

describe("mesDe", () => {
  it("devuelve el mes de una fecha", () => {
    expect(mesDe("2026-12-05")).toBe("2026-12");
  });
});

describe("diasDelMes", () => {
  it("febrero de un año bisiesto tiene 29 días", () => {
    expect(diasDelMes("2028-02")).toBe(29);
  });

  it("febrero de un año común tiene 28 días", () => {
    expect(diasDelMes("2027-02")).toBe(28);
  });
});

describe("fechaEnMes", () => {
  it("el 31 en un mes de 30 días es el 30", () => {
    expect(fechaEnMes("2026-11", 31)).toBe("2026-11-30");
  });

  it("el 30 en febrero es el último día de febrero", () => {
    expect(fechaEnMes("2027-02", 30)).toBe("2027-02-28");
  });

  it("un día que existe queda igual", () => {
    expect(fechaEnMes("2026-12", 5)).toBe("2026-12-05");
  });
});

describe("finDeMes", () => {
  it("es el último día del mes", () => {
    expect(finDeMes("2026-12")).toBe("2026-12-31");
  });
});

describe("sumarDias", () => {
  it("cruza el fin de año", () => {
    expect(sumarDias("2026-12-25", 14)).toBe("2027-01-08");
  });
});

describe("diaDe", () => {
  it("devuelve el día del mes", () => {
    expect(diaDe("2026-12-09")).toBe(9);
  });
});
