import { Box, Button, Stack, Typography } from "@mui/material";
import { mesDe, sumarMeses, type IsoDate, type Mes } from "@duely/shared";
import { textoMesAnterior, textoMesSiguiente, textoVolverAlMes, tituloDelMes } from "../../domain/resumen.js";

interface CambiarDeMesProps {
  mes: Mes;
  hoy: IsoDate;
  onCambiar: (mes: Mes) => void;
}

const DISPOSICION = {
  display: "grid",
  gridTemplateColumns: { xs: "1fr 1fr", sm: "auto 1fr auto" },
  gridTemplateAreas: { xs: `"titulo titulo" "anterior siguiente"`, sm: `"anterior titulo siguiente"` },
  alignItems: "center",
  gap: 1.5,
} as const;

const ESTILO_BOTON = { whiteSpace: "nowrap" } as const;

export const CambiarDeMes = ({ mes, hoy, onCambiar }: CambiarDeMesProps) => {
  const textoVolver = textoVolverAlMes(mes, hoy);
  const volver = textoVolver === null ? null : (
    <Button variant="text" onClick={() => onCambiar(mesDe(hoy))}>{textoVolver}</Button>
  );
  return (
    <Box sx={DISPOSICION}>
      <Button variant="outlined" size="large" onClick={() => onCambiar(sumarMeses(mes, -1))} sx={{ ...ESTILO_BOTON, gridArea: "anterior" }}>
        {textoMesAnterior(mes)}
      </Button>
      <Stack alignItems="center" sx={{ gridArea: "titulo" }}>
        <Typography variant="h5" component="h2" aria-live="polite" sx={{ fontWeight: 800, textAlign: "center" }}>{tituloDelMes(mes)}</Typography>
        {volver}
      </Stack>
      <Button variant="outlined" size="large" onClick={() => onCambiar(sumarMeses(mes, 1))} sx={{ ...ESTILO_BOTON, gridArea: "siguiente" }}>
        {textoMesSiguiente(mes)}
      </Button>
    </Box>
  );
};
