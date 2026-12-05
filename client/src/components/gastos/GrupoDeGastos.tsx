import { useId, type ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import { PALETA } from "../../theme.js";
import { entraYSale } from "../motion/variants.js";

interface GrupoDeGastosProps {
  titulo: string;
  children: ReactNode;
}

export const ESTILO_LISTA = { m: 0, p: 0, bgcolor: PALETA.papel, border: `1px solid ${PALETA.borde}`, borderRadius: 1, overflow: "hidden" } as const;

export const GrupoDeGastos = ({ titulo, children }: GrupoDeGastosProps) => {
  const idTitulo = useId();
  return (
    <motion.section layout variants={entraYSale} initial="oculto" animate="visible" exit="oculto" aria-labelledby={idTitulo}>
      <Typography id={idTitulo} component="h2" sx={{ fontSize: 17, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", mt: 3, mb: 1.25, color: "text.secondary" }}>
        {titulo}
      </Typography>
      <Box component="ul" sx={ESTILO_LISTA}>
        <AnimatePresence initial={false}>{children}</AnimatePresence>
      </Box>
    </motion.section>
  );
};
