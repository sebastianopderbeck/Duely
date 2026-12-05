import { useId } from "react";
import { Box, Typography } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import {
  TITULOS_GRUPO, claveVencimiento, type GrupoLoQueViene, type IsoDate, type ItemListaDTO, type VencimientoVista,
} from "@vencimientos/shared";
import { VencimientoRow } from "./VencimientoRow.js";

interface GrupoDeVencimientosProps {
  grupo: GrupoLoQueViene;
  hoy: IsoDate;
  tipos: ItemListaDTO[];
  medios: ItemListaDTO[];
  enCurso: ReadonlySet<string>;
  celebrando: ReadonlyMap<string, VencimientoVista>;
  onPagar: (vista: VencimientoVista) => void;
  onAbrir: (vista: VencimientoVista) => void;
}

export const GrupoDeVencimientos = ({
  grupo: { grupo, items }, hoy, tipos, medios, enCurso, celebrando, onPagar, onAbrir,
}: GrupoDeVencimientosProps) => {
  const idTitulo = useId();
  const filas = items.map((vista) => {
    const clave = claveVencimiento(vista.gasto.id, vista.mes);
    return (
      <VencimientoRow
        key={clave}
        vista={vista}
        hoy={hoy}
        tipos={tipos}
        medios={medios}
        ocupado={enCurso.has(clave)}
        festejando={celebrando.has(clave)}
        onPagar={onPagar}
        onAbrir={onAbrir}
      />
    );
  });
  return (
    <motion.section
      layout
      aria-labelledby={idTitulo}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
    >
      <Typography
        id={idTitulo}
        component="h2"
        sx={{ fontSize: 17, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", mt: 3, mb: 1.25, color: grupo === "yaVencio" ? "error.main" : "text.secondary" }}
      >
        {TITULOS_GRUPO.get(grupo)}
      </Typography>
      <Box component="ul" sx={{ p: 0, m: 0 }}>
        <AnimatePresence initial={false}>{filas}</AnimatePresence>
      </Box>
    </motion.section>
  );
};
