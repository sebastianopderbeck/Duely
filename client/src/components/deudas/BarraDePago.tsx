import { Box } from "@mui/material";
import { motion } from "framer-motion";
import { PALETA } from "../../theme.js";

interface BarraDePagoProps {
  porcentaje: number;
  etiqueta: string;
}

const ALTO_DE_BARRA = 18;

export const BarraDePago = ({ porcentaje, etiqueta }: BarraDePagoProps) => (
  <Box
    role="progressbar"
    aria-label={etiqueta}
    aria-valuenow={porcentaje}
    aria-valuemin={0}
    aria-valuemax={100}
    sx={{ height: ALTO_DE_BARRA, borderRadius: 999, bgcolor: PALETA.noSePaga, border: `1px solid ${PALETA.textoSecundario}`, overflow: "hidden" }}
  >
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${porcentaje}%` }}
      transition={{ duration: 0.9, ease: "easeOut" }}
      style={{ height: "100%", borderRadius: 999, background: PALETA.bordePagado }}
    />
  </Box>
);
