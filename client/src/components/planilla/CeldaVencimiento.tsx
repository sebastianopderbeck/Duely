import { ButtonBase, TableCell, Typography } from "@mui/material";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import type { IsoDate, VencimientoVista } from "@vencimientos/shared";
import { contenidoCelda, etiquetaCelda } from "../../domain/celdaPlanilla.js";
import { PALETA, coloresDe } from "../../theme.js";

interface CeldaVencimientoProps {
  vista: VencimientoVista | null;
  hoy: IsoDate;
  onAbrir: (vista: VencimientoVista) => void;
}

export const ANCHO_DE_CELDA = 136;

export const CeldaVencimiento = ({ vista, hoy, onAbrir }: CeldaVencimientoProps) => {
  const contenido = contenidoCelda(vista, hoy);
  const { fondo, texto, borde, estiloBorde } = coloresDe(contenido.aspecto);
  const celda = { minWidth: ANCHO_DE_CELDA, p: 0.5, bgcolor: fondo, borderBottom: `1px solid ${PALETA.borde}` };

  if (vista === null) {
    return <TableCell sx={{ ...celda, color: texto, textAlign: "center", fontSize: 18 }}>{contenido.principal}</TableCell>;
  }

  const tilde = contenido.aspecto === "pagado" ? <CheckRoundedIcon aria-hidden sx={{ fontSize: 20, color: PALETA.bordePagado }} /> : null;
  const fecha = contenido.secundario === null
    ? null
    : <Typography component="span" sx={{ fontSize: "1rem", color: PALETA.textoSecundario }}>{contenido.secundario}</Typography>;

  return (
    <TableCell sx={celda}>
      <ButtonBase
        aria-label={etiquetaCelda(vista, contenido, hoy)}
        onClick={() => onAbrir(vista)}
        sx={{
          width: "100%",
          minHeight: 64,
          px: 1.25,
          py: 0.75,
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          textAlign: "left",
          borderRadius: "8px",
          border: `2px ${estiloBorde} ${contenido.aspecto === "normal" ? "transparent" : borde}`,
          "&:hover": { borderColor: PALETA.primario },
          "&.Mui-focusVisible": { outline: `3px solid ${PALETA.primario}`, outlineOffset: 2 },
        }}
      >
        <Typography component="span" sx={{ display: "flex", alignItems: "center", gap: 0.5, fontSize: 18, fontWeight: 700, color: texto }}>
          {tilde}
          {contenido.principal}
        </Typography>
        {fecha}
      </ButtonBase>
    </TableCell>
  );
};
