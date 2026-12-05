import { Button, Stack, Typography } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { motion } from "framer-motion";
import type { VencimientoVista } from "@vencimientos/shared";
import { preguntaPagaste } from "../../domain/fila.js";

interface AccionDeFilaProps {
  vista: VencimientoVista;
  ocupado: boolean;
  festejando: boolean;
  preguntando: boolean;
  onPagar: () => void;
  onConfirmar: () => void;
  onOtroMonto: () => void;
  onAnotar: () => void;
}

const REBOTE = { type: "spring", stiffness: 520, damping: 14 } as const;

export const AccionDeFila = ({
  vista, ocupado, festejando, preguntando, onPagar, onConfirmar, onOtroMonto, onAnotar,
}: AccionDeFilaProps) => {
  if (festejando) {
    return (
      <Stack direction="row" spacing={1} alignItems="center" sx={{ color: "success.main" }}>
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={REBOTE} style={{ display: "inline-flex" }}>
          <CheckCircleRoundedIcon sx={{ fontSize: 34 }} aria-hidden />
        </motion.span>
        <Typography sx={{ fontWeight: 700 }}>Pagado</Typography>
      </Stack>
    );
  }
  if (vista.monto === null) {
    return <Button variant="outlined" size="large" onClick={onAnotar} disabled={ocupado}>Anotar monto</Button>;
  }
  if (preguntando) {
    return (
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" justifyContent="flex-end">
        <Typography sx={{ fontWeight: 700 }}>{preguntaPagaste(vista)}</Typography>
        <Button variant="contained" size="large" onClick={onConfirmar} disabled={ocupado} autoFocus>Sí</Button>
        <Button variant="outlined" size="large" onClick={onOtroMonto}>Fue otro monto</Button>
      </Stack>
    );
  }
  return <Button variant="contained" size="large" onClick={onPagar} disabled={ocupado}>Ya lo pagué</Button>;
};
