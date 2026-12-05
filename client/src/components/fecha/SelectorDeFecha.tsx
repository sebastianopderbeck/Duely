import "dayjs/locale/es";
import { useId, useState, type MouseEvent } from "react";
import { Box, Button, ButtonBase, FormHelperText, Popover, Stack, Typography } from "@mui/material";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateCalendar, type DateCalendarProps } from "@mui/x-date-pickers/DateCalendar";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { esES } from "@mui/x-date-pickers/locales";
import type { IsoDate } from "@vencimientos/shared";
import { ELEGI_EL_DIA, aIsoDate, deIsoDate, textoDelSelector } from "../../domain/fechaInput.js";
import { PALETA } from "../../theme.js";

interface SelectorDeFechaProps {
  etiqueta: string;
  valor: IsoDate | "";
  hoy: IsoDate;
  error?: string;
  onCambiar: (fecha: IsoDate) => void;
}

const TEXTOS_DEL_CALENDARIO = esES.components.MuiLocalizationProvider.defaultProps.localeText;
const LADO_DEL_DIA = 44;

const ESTILO_CALENDARIO = {
  width: 7 * (LADO_DEL_DIA + 4) + 24,
  height: "auto",
  maxHeight: "none",
  "& .MuiPickersCalendarHeader-label": { fontSize: 20, fontWeight: 700, textTransform: "capitalize" },
  "& .MuiDayCalendar-weekDayLabel": { width: LADO_DEL_DIA, height: 40, mx: "2px", fontSize: 16, fontWeight: 700, color: PALETA.textoSecundario },
  "& .MuiDayCalendar-slideTransition": { minHeight: 6 * (LADO_DEL_DIA + 4) },
  "& .MuiPickersDay-root": { width: LADO_DEL_DIA, height: LADO_DEL_DIA, mx: "2px", fontSize: 18 },
  "& .MuiPickersDay-root.Mui-selected": { bgcolor: PALETA.primario, color: PALETA.papel, fontWeight: 700 },
  "& .MuiPickersDay-today:not(.Mui-selected)": { border: `2px solid ${PALETA.primario}` },
  "& .MuiPickersYear-yearButton": { fontSize: 18 },
} as const;

export const SelectorDeFecha = ({ etiqueta, valor, hoy, error, onCambiar }: SelectorDeFechaProps) => {
  const idEtiqueta = useId();
  const idValor = useId();
  const idError = useId();
  const [ancla, setAncla] = useState<HTMLElement | null>(null);
  const abierto = ancla !== null;

  const abrir = (event: MouseEvent<HTMLElement>) => setAncla(event.currentTarget);
  const cerrar = () => setAncla(null);
  const elegir = (fecha: IsoDate) => {
    onCambiar(fecha);
    cerrar();
  };
  const alElegirDia: DateCalendarProps["onChange"] = (dia, estado) => {
    if (dia && estado === "finish") elegir(aIsoDate(dia));
  };
  const diaElegido = valor === "" ? null : deIsoDate(valor);

  const mensaje = error ? <FormHelperText id={idError} error sx={{ fontSize: "1rem", mx: 0 }}>{error}</FormHelperText> : null;

  return (
    <Stack spacing={0.75}>
      <Typography id={idEtiqueta} sx={{ fontWeight: 700 }}>{etiqueta}</Typography>
      <ButtonBase
        onClick={abrir}
        aria-haspopup="dialog"
        aria-expanded={abierto}
        aria-labelledby={`${idEtiqueta} ${idValor}`}
        aria-describedby={error ? idError : undefined}
        sx={{
          minHeight: 56,
          px: 1.75,
          justifyContent: "space-between",
          gap: 1,
          fontSize: 20,
          textAlign: "left",
          color: valor === "" ? PALETA.textoSecundario : PALETA.texto,
          bgcolor: PALETA.papel,
          border: `1px solid ${error ? PALETA.error : "rgba(0, 0, 0, 0.23)"}`,
          borderRadius: 1,
          "&:hover": { borderColor: PALETA.texto },
          "&.Mui-focusVisible": { outline: `2px solid ${PALETA.primario}`, outlineOffset: 0, borderColor: PALETA.primario },
        }}
      >
        <span id={idValor}>{textoDelSelector(valor, hoy)}</span>
        <CalendarMonthRoundedIcon aria-hidden sx={{ color: "primary.main", fontSize: 28 }} />
      </ButtonBase>
      {mensaje}
      <Popover
        open={abierto}
        anchorEl={ancla}
        onClose={cerrar}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{ paper: { role: "dialog", "aria-label": ELEGI_EL_DIA, sx: { mt: 1, borderRadius: 1, boxShadow: "0 12px 32px rgba(43, 38, 34, 0.18)" } } }}
      >
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es" localeText={TEXTOS_DEL_CALENDARIO}>
          <DateCalendar autoFocus value={diaElegido} onChange={alElegirDia} sx={ESTILO_CALENDARIO} />
        </LocalizationProvider>
        <Box sx={{ px: 2.5, pb: 2 }}>
          <Button variant="outlined" onClick={() => elegir(hoy)}>Hoy</Button>
        </Box>
      </Popover>
    </Stack>
  );
};
