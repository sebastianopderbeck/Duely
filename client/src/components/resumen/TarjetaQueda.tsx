import { Box, Stack, Typography } from "@mui/material";
import { formatMonto, type ResumenInicio } from "@duely/shared";
import { marcaFaltanMontos, marcaSugeridos, textoAvance, textoDolares, textoPorcentaje, tituloQuedan } from "../../domain/resumen.js";
import { PALETA } from "../../theme.js";
import { CountUp } from "../motion/CountUp.js";
import { Tarjeta } from "./Tarjeta.js";

const PORCENTAJE_COMPLETO = 100;

interface TarjetaQuedaProps {
  resumen: ResumenInicio;
}

export const TarjetaQueda = ({ resumen }: TarjetaQuedaProps) => {
  const { mes, quedan, sugeridos, sinMonto, porcentajePagado } = resumen;
  const marca = marcaSugeridos(sugeridos);
  const faltanMontos = marcaFaltanMontos(sinMonto.length);
  const avance = textoAvance(resumen);
  const dolares = textoDolares(resumen);
  const porcentaje = textoPorcentaje(porcentajePagado);
  const formatearPesos = (monto: number) => formatMonto(Math.round(monto), "ARS");

  const chipSugeridos = marca === null ? null : (
    <Box component="span" sx={{ bgcolor: PALETA.fondoSugerencia, color: PALETA.textoSugerencia, borderRadius: 2, px: 1.25, py: 0.25, fontSize: "1rem", fontWeight: 700 }}>
      {marca}
    </Box>
  );
  const chipFaltanMontos = faltanMontos === null ? null : (
    <Box component="span" sx={{ bgcolor: PALETA.fondoAviso, color: PALETA.aviso, border: `1px solid ${PALETA.aviso}`, borderRadius: 2, px: 1.25, py: 0.25, fontSize: "1rem", fontWeight: 700 }}>
      {faltanMontos}
    </Box>
  );
  const barraDeAvance = avance === null ? null : (
    <>
      <Box
        role="progressbar"
        aria-label={porcentaje}
        aria-valuenow={porcentajePagado}
        aria-valuemin={0}
        aria-valuemax={PORCENTAJE_COMPLETO}
        sx={{ height: 22, my: 1.5, bgcolor: PALETA.pagado, borderRadius: 999, overflow: "hidden" }}
      >
        <Box sx={{ height: "100%", width: `${porcentajePagado}%`, bgcolor: "primary.main", borderRadius: 999 }} />
      </Box>
      <Stack direction="row" justifyContent="space-between" flexWrap="wrap" gap={1}>
        <Typography>{avance}</Typography>
        <Typography sx={{ fontWeight: 700 }}>{porcentaje}</Typography>
      </Stack>
    </>
  );
  const lineaDeDolares = dolares === null ? null : <Typography sx={{ mt: 1.5, color: "text.secondary" }}>{dolares}</Typography>;

  return (
    <Tarjeta titulo={tituloQuedan(mes)}>
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1.5}>
        <Typography component="p" sx={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1 }}>
          <CountUp value={quedan.ARS} format={formatearPesos} />
        </Typography>
        {chipSugeridos}
        {chipFaltanMontos}
      </Stack>
      {barraDeAvance}
      {lineaDeDolares}
    </Tarjeta>
  );
};
