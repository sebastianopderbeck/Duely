import { describe, expect, it } from "vitest";
import { getContrastRatio } from "@mui/material/styles";
import { ASPECTOS } from "./domain/aspecto.js";
import { COLORES, PALETA, coloresDe, theme } from "./theme.js";

const CONTRASTE_AA = 4.5;
const LETRA_BASE = 18;
const PX_POR_REM = 16;

describe("tema", () => {
  it("usa letra base de 18 px", () => {
    expect(theme.typography.fontSize).toBe(18);
    expect(theme.typography.htmlFontSize).toBe(16);
  });

  it("los botones miden 48 px de alto o más y no van en mayúsculas", () => {
    expect(theme.components?.MuiButton?.styleOverrides?.root).toMatchObject({ minHeight: 48, textTransform: "none" });
  });

  it.each(["body1", "body2", "button", "caption"] as const)("el texto %s mide 16 px o más y el de lectura 18 px o más", (variante) => {
    const px = parseFloat(String(theme.typography[variante].fontSize)) * PX_POR_REM;
    expect(px).toBeGreaterThanOrEqual(variante === "caption" ? 16 : LETRA_BASE);
  });

  it.each(["MuiButton", "MuiAlert", "MuiTooltip"] as const)("%s no achica la letra por debajo de 18 px", (componente) => {
    const overrides = JSON.stringify(theme.components?.[componente]?.styleOverrides ?? {});
    const tamaños = [...overrides.matchAll(/"fontSize":"?([\d.]+)(rem)?"?/g)].map(([, valor, rem]) => Number(valor) * (rem ? PX_POR_REM : 1));
    expect(tamaños.every((px) => px >= LETRA_BASE)).toBe(true);
  });

  it("es claro, con los colores del diseño", () => {
    expect(theme.palette.mode).toBe("light");
    expect(theme.palette.primary.main).toBe("#2f5d50");
    expect(theme.palette.background.default).toBe("#fbf8f3");
    expect(theme.palette.background.paper).toBe("#ffffff");
    expect(theme.palette.text.primary).toBe("#2b2622");
    expect(theme.palette.text.secondary).toBe("#6f655c");
    expect(theme.palette.error.main).toBe("#b3261e");
  });
});

describe("contraste AA", () => {
  it.each([
    ["texto sobre el fondo", PALETA.texto, PALETA.fondo],
    ["texto sobre el papel", PALETA.texto, PALETA.papel],
    ["texto secundario sobre el fondo", PALETA.textoSecundario, PALETA.fondo],
    ["texto secundario sobre el papel", PALETA.textoSecundario, PALETA.papel],
    ["error sobre el fondo", PALETA.error, PALETA.fondo],
    ["error sobre el papel", PALETA.error, PALETA.papel],
    ["aviso sobre su fondo", PALETA.aviso, PALETA.fondoAviso],
    ["texto sobre lo pagado", PALETA.texto, PALETA.pagado],
    ["blanco sobre el primario", "#ffffff", PALETA.primario],
    ["el aviso de sugerido", PALETA.textoSugerencia, PALETA.fondoSugerencia],
    ["el resumen de pagados", PALETA.primarioOscuro, PALETA.fondoPagados],
  ])("%s", (_nombre, texto, fondo) => {
    expect(getContrastRatio(texto, fondo)).toBeGreaterThanOrEqual(CONTRASTE_AA);
  });

  it.each(ASPECTOS)("el texto de una fila «%s» se lee sobre su fondo", (aspecto) => {
    const colores = COLORES.get(aspecto);
    expect(colores).toBeDefined();
    expect(getContrastRatio(colores?.texto ?? "", colores?.fondo ?? "")).toBeGreaterThanOrEqual(CONTRASTE_AA);
  });

  it("coloresDe nunca falla", () => {
    expect(coloresDe("pagado")).toBe(COLORES.get("pagado"));
  });

  it("lo pagado se ve verde y lo sugerido con borde amarillo punteado", () => {
    expect(COLORES.get("pagado")?.fondo).toBe("#e3f2e9");
    expect(COLORES.get("sugerido")).toMatchObject({ fondo: "#fffaf0", borde: "#8a6a1c", estiloBorde: "dashed" });
    expect(COLORES.get("vencido")?.texto).toBe("#b3261e");
  });
});
