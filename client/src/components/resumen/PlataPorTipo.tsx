import { Box, Typography } from "@mui/material";
import type { Mes, ParteDeTipo } from "@duely/shared";
import { anchoDeBarra, textoParte, textoPorcentajeParte, tituloPlataPorTipo } from "../../domain/resumen.js";
import { PALETA } from "../../theme.js";
import { Tarjeta } from "./Tarjeta.js";

const RADIO_DE_BARRA = "4px";

interface PlataPorTipoProps {
  mes: Mes;
  partes: ParteDeTipo[];
}

export const PlataPorTipo = ({ mes, partes }: PlataPorTipoProps) => {
  const mayor = partes[0]?.monto ?? 0;
  const filas = partes.map((parte) => (
    <Box
      component="li"
      key={parte.tipo.id}
      aria-label={parte.tipo.nombre}
      sx={{ display: "grid", gridTemplateColumns: { xs: "120px 1fr 110px", md: "190px 1fr 130px" }, alignItems: "center", gap: 1.5, mb: 1.5 }}
    >
      <Typography sx={{ fontWeight: 600 }}>{parte.tipo.nombre}</Typography>
      <Box aria-hidden sx={{ height: 24, bgcolor: PALETA.noSePaga, borderRadius: RADIO_DE_BARRA, overflow: "hidden" }}>
        <Box sx={{ height: "100%", width: `${anchoDeBarra(parte.monto, mayor)}%`, bgcolor: "primary.main", borderRadius: `0 ${RADIO_DE_BARRA} ${RADIO_DE_BARRA} 0` }} />
      </Box>
      <Box sx={{ textAlign: "right" }}>
        <Typography sx={{ fontWeight: 700 }}>{textoParte(parte)}</Typography>
        <Typography sx={{ fontSize: "1rem", color: "text.secondary" }}>{textoPorcentajeParte(parte.porcentaje)}</Typography>
      </Box>
    </Box>
  ));
  return (
    <Tarjeta titulo={tituloPlataPorTipo(mes)}>
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, mt: 1.5 }}>{filas}</Box>
    </Tarjeta>
  );
};
