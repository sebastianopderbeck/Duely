import { Button, Typography } from "@mui/material";
import WarningRoundedIcon from "@mui/icons-material/WarningRounded";
import { Link as RouterLink } from "react-router-dom";
import type { Aviso } from "../../domain/resumen.js";
import { coloresDeAviso } from "../../theme.js";
import { LO_QUE_VIENE_PATH } from "../layout/tabs.js";
import { Tarjeta } from "./Tarjeta.js";

interface TarjetaDeAvisoProps {
  aviso: Aviso;
}

export const TarjetaDeAviso = ({ aviso: { titulo, valor, detalle, boton, tono } }: TarjetaDeAvisoProps) => {
  const colores = coloresDeAviso(tono);
  const icono = tono === "error" ? <WarningRoundedIcon aria-hidden /> : null;
  const cifra = valor === null ? null : <Typography sx={{ fontSize: 30, fontWeight: 800, color: colores.texto }}>{valor}</Typography>;
  const accion = boton === null ? null : (
    <Button component={RouterLink} to={LO_QUE_VIENE_PATH} variant="outlined" sx={{ mt: 1.5, bgcolor: "background.paper" }}>
      {boton}
    </Button>
  );
  return (
    <Tarjeta titulo={titulo} icono={icono} colores={colores}>
      {cifra}
      <Typography sx={{ color: "text.secondary" }}>{detalle}</Typography>
      {accion}
    </Tarjeta>
  );
};
