import { useId } from "react";
import { Button, Stack, Typography } from "@mui/material";
import { motion } from "framer-motion";
import { Link as RouterLink } from "react-router-dom";
import { resumirDeuda, type DeudaDTO } from "@vencimientos/shared";
import { ANOTAR_PAGO, VER_PAGOS, rutaDeuda } from "../../domain/deudas.js";
import { PALETA } from "../../theme.js";
import { entraYSale } from "../motion/variants.js";
import { ResumenDeDeuda } from "./ResumenDeDeuda.js";

interface DeudaCardProps {
  deuda: DeudaDTO;
  onAnotarPago: (deuda: DeudaDTO) => void;
}

export const DeudaCard = ({ deuda, onAnotarPago }: DeudaCardProps) => {
  const idPersona = useId();
  const anotarPago = resumirDeuda(deuda).saldada ? null : (
    <Button variant="contained" size="large" onClick={() => onAnotarPago(deuda)}>{ANOTAR_PAGO}</Button>
  );
  return (
    <motion.li
      layout
      variants={entraYSale}
      initial="oculto"
      animate="visible"
      exit="oculto"
      aria-labelledby={idPersona}
      style={{ listStyle: "none" }}
    >
      <Stack spacing={2} sx={{ p: 3, bgcolor: PALETA.papel, border: `1px solid ${PALETA.borde}`, borderRadius: 2 }}>
        <Typography id={idPersona} component="h2" sx={{ fontSize: 26, fontWeight: 700 }}>{deuda.persona}</Typography>
        <ResumenDeDeuda deuda={deuda} />
        <Stack direction="row" flexWrap="wrap" gap={1.5}>
          {anotarPago}
          <Button variant="outlined" size="large" component={RouterLink} to={rutaDeuda(deuda.id)}>{VER_PAGOS}</Button>
        </Stack>
      </Stack>
    </motion.li>
  );
};
