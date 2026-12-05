import { useId, type ReactNode } from "react";
import { Stack, Typography } from "@mui/material";
import { motion } from "framer-motion";
import type { GastoDTO } from "@vencimientos/shared";
import { PALETA } from "../../theme.js";
import { entraYSale } from "../motion/variants.js";

interface GastoItemProps {
  gasto: GastoDTO;
  descripcion: string;
  children: ReactNode;
}

export const GastoItem = ({ gasto, descripcion, children }: GastoItemProps) => {
  const idNombre = useId();
  return (
    <motion.li layout variants={entraYSale} initial="oculto" animate="visible" exit="oculto" aria-labelledby={idNombre} style={{ listStyle: "none", overflow: "hidden" }}>
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={2} sx={{ px: 2.5, py: 2, borderBottom: `1px solid ${PALETA.borde}` }}>
        <Stack sx={{ flex: 1, minWidth: 240 }}>
          <Typography id={idNombre} sx={{ fontSize: 22, fontWeight: 700 }}>{gasto.nombre}</Typography>
          <Typography sx={{ color: "text.secondary" }}>{descripcion}</Typography>
        </Stack>
        <Stack direction="row" gap={1}>{children}</Stack>
      </Stack>
    </motion.li>
  );
};
