import { useId, type ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import { coloresDeAviso, type ColoresDeAspecto } from "../../theme.js";

interface TarjetaProps {
  titulo: string;
  children: ReactNode;
  icono?: ReactNode;
  colores?: ColoresDeAspecto;
}

export const Tarjeta = ({ titulo, children, icono = null, colores = coloresDeAviso("normal") }: TarjetaProps) => {
  const id = useId();
  const { fondo, texto, borde, estiloBorde } = colores;
  return (
    <Box
      component="section"
      aria-labelledby={id}
      sx={{ bgcolor: fondo, border: `2px ${estiloBorde} ${borde}`, borderRadius: 1, p: 2.5 }}
    >
      <Typography id={id} component="h2" sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1, fontSize: 20, fontWeight: 700, color: texto }}>
        {icono}
        {titulo}
      </Typography>
      {children}
    </Box>
  );
};
