import { PALETA } from "../../theme.js";

export const ESTILO_PREGUNTA = { fontWeight: 700, fontSize: 20 } as const;

export const ESTILO_AYUDA = { fontSize: "1rem", mx: 0 } as const;

export const ESTILO_BOTONES = {
  flexWrap: "wrap",
  gap: 1,
  "& .MuiToggleButtonGroup-grouped, & .MuiToggleButtonGroup-grouped:not(:first-of-type)": {
    m: 0,
    minHeight: 48,
    px: 2.5,
    fontSize: "1.05rem",
    textTransform: "none",
    color: PALETA.texto,
    border: `2px solid ${PALETA.borde}`,
    borderRadius: "999px",
  },
  "& .MuiToggleButtonGroup-grouped.Mui-selected": { bgcolor: PALETA.primario, borderColor: PALETA.primario, color: PALETA.papel, fontWeight: 700 },
  "& .MuiToggleButtonGroup-grouped.Mui-selected:hover": { bgcolor: PALETA.primarioOscuro },
  "& .MuiToggleButtonGroup-grouped.Mui-focusVisible": { outline: `3px solid ${PALETA.primario}`, outlineOffset: 2 },
} as const;
