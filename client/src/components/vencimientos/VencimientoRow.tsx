import { useId, useState, type MouseEvent } from "react";
import { Box, ButtonBase, Stack, Typography } from "@mui/material";
import { motion } from "framer-motion";
import type { IsoDate, ItemListaDTO, VencimientoVista } from "@vencimientos/shared";
import { aspectoDe } from "../../domain/aspecto.js";
import { descripcionGasto, textoFecha, textoMonto } from "../../domain/fila.js";
import { AVISO_SUGERIDO, etiquetaOtroMes } from "../../domain/textos.js";
import { PALETA, coloresDe } from "../../theme.js";
import { AccionDeFila } from "./AccionDeFila.js";
import { entraYSale } from "../motion/variants.js";

interface VencimientoRowProps {
  vista: VencimientoVista;
  hoy: IsoDate;
  tipos: ItemListaDTO[];
  medios: ItemListaDTO[];
  ocupado?: boolean;
  festejando?: boolean;
  onPagar: (vista: VencimientoVista) => void;
  onAbrir: (vista: VencimientoVista) => void;
}

const frenar = (event: MouseEvent) => event.stopPropagation();

export const VencimientoRow = ({
  vista, hoy, tipos, medios, ocupado = false, festejando = false, onPagar, onAbrir,
}: VencimientoRowProps) => {
  const [preguntando, setPreguntando] = useState(false);
  const idNombre = useId();
  const idMes = useId();
  const etiqueta = etiquetaOtroMes(vista, hoy);
  const colores = coloresDe(festejando ? "pagado" : aspectoDe(vista));
  const sugerido = vista.montoSugerido && !festejando;
  const abrir = () => onAbrir(vista);
  const abrirDesdeElNombre = (event: MouseEvent) => {
    event.stopPropagation();
    abrir();
  };
  const pagar = () => (vista.montoSugerido ? setPreguntando(true) : onPagar(vista));
  const confirmar = () => {
    setPreguntando(false);
    onPagar(vista);
  };
  const otroMonto = () => {
    setPreguntando(false);
    abrir();
  };
  const etiquetaMes = etiqueta === null ? null : (
    <Typography id={idMes} component="span" sx={{ fontWeight: 700, color: vista.vencido ? "error.main" : "text.secondary" }}>
      {etiqueta}
    </Typography>
  );
  const avisoSugerido = sugerido ? (
    <Typography component="span" sx={{ mt: 0.5, px: 1, py: 0.25, borderRadius: "8px", bgcolor: PALETA.fondoSugerencia, color: PALETA.textoSugerencia, fontSize: "1rem", width: "fit-content" }}>
      {AVISO_SUGERIDO}
    </Typography>
  ) : null;
  return (
    <motion.li
      layout
      variants={entraYSale}
      initial="oculto"
      animate="visible"
      exit="oculto"
      aria-labelledby={etiqueta === null ? idNombre : `${idNombre} ${idMes}`}
      style={{ listStyle: "none", overflow: "hidden" }}
    >
      <Box
        onClick={abrir}
        sx={{
          display: "flex",
          flexWrap: { xs: "wrap", md: "nowrap" },
          alignItems: "center",
          gap: 2,
          px: 2.5,
          py: 2,
          mb: 1.25,
          bgcolor: colores.fondo,
          border: 2,
          borderStyle: colores.estiloBorde,
          borderColor: colores.borde,
          borderRadius: 1,
          cursor: "pointer",
          transition: "background-color 300ms ease, border-color 300ms ease",
        }}
      >
        <ButtonBase component="div" onClick={abrirDesdeElNombre} sx={{ flex: 1, minWidth: 220, justifyContent: "flex-start", textAlign: "left", borderRadius: "8px" }}>
          <Stack>
            <Stack direction="row" spacing={1} alignItems="baseline" flexWrap="wrap">
              <Typography id={idNombre} component="span" sx={{ fontSize: 22, fontWeight: 700 }}>{vista.gasto.nombre}</Typography>
              {etiquetaMes}
            </Stack>
            <Typography component="span" color="text.secondary">{descripcionGasto(vista.gasto, tipos, medios)}</Typography>
            {avisoSugerido}
          </Stack>
        </ButtonBase>
        <Typography sx={{ minWidth: 110, color: vista.vencido ? "error.main" : "text.primary", fontWeight: vista.vencido ? 700 : 400 }}>
          {textoFecha(vista, hoy)}
        </Typography>
        <Typography sx={{ minWidth: 140, textAlign: "right", fontSize: 22, fontWeight: 700, color: vista.monto === null || sugerido ? "warning.main" : "text.primary" }}>
          {textoMonto(vista)}
        </Typography>
        <Box onClick={frenar} sx={{ minWidth: 190, display: "flex", justifyContent: "flex-end" }}>
          <AccionDeFila
            vista={vista}
            ocupado={ocupado}
            festejando={festejando}
            preguntando={preguntando}
            onPagar={pagar}
            onConfirmar={confirmar}
            onOtroMonto={otroMonto}
            onAnotar={abrir}
          />
        </Box>
      </Box>
    </motion.li>
  );
};
