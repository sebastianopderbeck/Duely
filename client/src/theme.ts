import { alpha, createTheme } from "@mui/material/styles";
import type { Aspecto } from "./domain/aspecto.js";
import type { TonoDeAviso } from "./domain/resumen.js";

export const PALETA = {
  primario: "#2f5d50",
  primarioOscuro: "#23473d",
  fondo: "#fbf8f3",
  papel: "#ffffff",
  texto: "#2b2622",
  textoSecundario: "#6f655c",
  borde: "#e4ddd3",
  error: "#b3261e",
  fondoError: "#fdf1ef",
  aviso: "#8a6a1c",
  fondoAviso: "#fffaf0",
  pagado: "#e3f2e9",
  bordePagado: "#2e7d55",
  noSePaga: "#f1eee9",
  fondoPagados: "#eef6f1",
  fondoSugerencia: "#fbecc6",
  textoSugerencia: "#6b4f0f",
} as const;

export interface ColoresDeAspecto {
  fondo: string;
  texto: string;
  borde: string;
  estiloBorde: "solid" | "dashed";
}

export const COLORES = new Map<Aspecto, ColoresDeAspecto>([
  ["normal", { fondo: PALETA.papel, texto: PALETA.texto, borde: PALETA.borde, estiloBorde: "solid" }],
  ["vencido", { fondo: PALETA.fondoError, texto: PALETA.error, borde: PALETA.error, estiloBorde: "solid" }],
  ["sugerido", { fondo: PALETA.fondoAviso, texto: PALETA.aviso, borde: PALETA.aviso, estiloBorde: "dashed" }],
  ["faltaMonto", { fondo: PALETA.papel, texto: PALETA.aviso, borde: PALETA.aviso, estiloBorde: "solid" }],
  ["pagado", { fondo: PALETA.pagado, texto: PALETA.texto, borde: PALETA.bordePagado, estiloBorde: "solid" }],
  ["noSePaga", { fondo: PALETA.noSePaga, texto: PALETA.textoSecundario, borde: PALETA.borde, estiloBorde: "solid" }],
  ["todaviaNo", { fondo: PALETA.fondo, texto: PALETA.textoSecundario, borde: PALETA.borde, estiloBorde: "dashed" }],
]);

export const coloresDe = (aspecto: Aspecto): ColoresDeAspecto =>
  COLORES.get(aspecto) ?? { fondo: PALETA.papel, texto: PALETA.texto, borde: PALETA.borde, estiloBorde: "solid" };

export const COLORES_DE_AVISO = new Map<TonoDeAviso, ColoresDeAspecto>([
  ["error", { fondo: PALETA.fondoError, texto: PALETA.error, borde: PALETA.error, estiloBorde: "solid" }],
  ["sugerido", { fondo: PALETA.fondoAviso, texto: PALETA.aviso, borde: PALETA.aviso, estiloBorde: "dashed" }],
  ["normal", { fondo: PALETA.papel, texto: PALETA.texto, borde: PALETA.borde, estiloBorde: "solid" }],
  ["tranquilo", { fondo: PALETA.fondoPagados, texto: PALETA.primario, borde: PALETA.borde, estiloBorde: "solid" }],
]);

export const coloresDeAviso = (tono: TonoDeAviso): ColoresDeAspecto =>
  COLORES_DE_AVISO.get(tono) ?? { fondo: PALETA.papel, texto: PALETA.texto, borde: PALETA.borde, estiloBorde: "solid" };

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: PALETA.primario, dark: PALETA.primarioOscuro, contrastText: "#ffffff" },
    background: { default: PALETA.fondo, paper: PALETA.papel },
    text: { primary: PALETA.texto, secondary: PALETA.textoSecundario },
    divider: PALETA.borde,
    error: { main: PALETA.error },
    warning: { main: PALETA.aviso },
    success: { main: PALETA.bordePagado },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Atkinson Hyperlegible", system-ui, -apple-system, "Segoe UI", sans-serif',
    fontSize: 18,
    htmlFontSize: 16,
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { fontWeight: 700 },
    caption: { fontSize: "1rem" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: PALETA.fondo, minHeight: "100vh" },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 48, textTransform: "none", borderRadius: 999, paddingInline: 22 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: { minHeight: 56, textTransform: "none", fontSize: "1.25rem", fontWeight: 700, paddingInline: 24 },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: "none" } },
    },
    MuiAlert: {
      styleOverrides: { root: { alignItems: "center" } },
    },
    MuiTooltip: {
      styleOverrides: { tooltip: { fontSize: 18 } },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: { "&.Mui-focusVisible": { outline: `3px solid ${alpha(PALETA.primario, 0.6)}`, outlineOffset: 2 } },
      },
    },
  },
});
