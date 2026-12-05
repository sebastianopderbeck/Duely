import { useId, useState } from "react";
import { Box, Button, ButtonBase, Collapse, Typography } from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import { AnimatePresence } from "framer-motion";
import type { GastoDTO, ItemListaDTO } from "@vencimientos/shared";
import { descripcionEnLista, tituloDadosDeBaja } from "../../domain/misGastos.js";
import { GastoItem } from "./GastoItem.js";
import { ESTILO_LISTA } from "./GrupoDeGastos.js";

interface DadosDeBajaProps {
  gastos: GastoDTO[];
  medios: ItemListaDTO[];
  onVolver: (gasto: GastoDTO) => void;
  onBorrar: (gasto: GastoDTO) => void;
}

export const DadosDeBaja = ({ gastos, medios, onVolver, onBorrar }: DadosDeBajaProps) => {
  const [abierto, setAbierto] = useState(false);
  const idLista = useId();

  if (gastos.length === 0) return null;

  const items = gastos.map((gasto) => (
    <GastoItem key={gasto.id} gasto={gasto} descripcion={descripcionEnLista(gasto, medios)}>
      <Button variant="outlined" onClick={() => onVolver(gasto)}>Lo vuelvo a pagar</Button>
      <Button variant="outlined" color="error" onClick={() => onBorrar(gasto)}>Borrar</Button>
    </GastoItem>
  ));

  return (
    <Box component="section" sx={{ mt: 5 }}>
      <Typography component="h2" sx={{ m: 0 }}>
        <ButtonBase
          onClick={() => setAbierto((actual) => !actual)}
          aria-expanded={abierto}
          aria-controls={idLista}
          sx={{ minHeight: 48, gap: 1, px: 2, borderRadius: 1, fontSize: 20, fontWeight: 700, color: "text.secondary" }}
        >
          {tituloDadosDeBaja(gastos.length)}
          <ExpandMoreRoundedIcon aria-hidden sx={{ transform: abierto ? "rotate(180deg)" : "none", transition: "transform 200ms" }} />
        </ButtonBase>
      </Typography>
      <Collapse in={abierto} unmountOnExit>
        <Box component="ul" id={idLista} sx={{ ...ESTILO_LISTA, mt: 1 }}>
          <AnimatePresence initial={false}>{items}</AnimatePresence>
        </Box>
      </Collapse>
    </Box>
  );
};
