import { Stack, Typography } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import type { ResumenDelMes } from "@vencimientos/shared";
import { saludo, textoQuedan, textoVencidoAnterior } from "../../domain/textos.js";
import { CountUp } from "../motion/CountUp.js";

interface EncabezadoProps {
  nombre: string;
  resumen: ResumenDelMes;
}

export const Encabezado = ({ nombre, resumen }: EncabezadoProps) => {
  const formatQuedan = (ars: number) => textoQuedan({ ...resumen, quedan: { ...resumen.quedan, ARS: Math.round(ars) } });
  const formatVencido = (ars: number) =>
    textoVencidoAnterior({ ...resumen, vencidoAnterior: { ...resumen.vencidoAnterior, ARS: Math.round(ars) } }) ?? "";
  const lineaVencida = textoVencidoAnterior(resumen) === null ? null : (
    <motion.div key="vencido" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Typography sx={{ fontSize: 22, fontWeight: 700, color: "error.main" }}>
        <CountUp value={resumen.vencidoAnterior.ARS} format={formatVencido} />
      </Typography>
    </motion.div>
  );
  return (
    <Stack spacing={1} sx={{ mb: 3 }}>
      <Typography variant="h4" component="h1">{saludo(nombre)}</Typography>
      <Typography sx={{ fontSize: 22 }}>
        <CountUp value={resumen.quedan.ARS} format={formatQuedan} />
      </Typography>
      <AnimatePresence initial={false}>{lineaVencida}</AnimatePresence>
    </Stack>
  );
};
