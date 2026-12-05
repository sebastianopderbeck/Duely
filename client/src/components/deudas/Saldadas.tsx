import { useId, useState } from "react";
import { Box, ButtonBase, Collapse, Typography } from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import type { DeudaDTO } from "@vencimientos/shared";
import { tituloSaldadas } from "../../domain/deudas.js";
import { DeudaCard } from "./DeudaCard.js";
import { ESTILO_LISTA_DE_DEUDAS } from "./estilos.js";

interface SaldadasProps {
  deudas: DeudaDTO[];
  onAnotarPago: (deuda: DeudaDTO) => void;
}

export const Saldadas = ({ deudas, onAnotarPago }: SaldadasProps) => {
  const [abierto, setAbierto] = useState(false);
  const idLista = useId();

  if (deudas.length === 0) return null;

  const tarjetas = deudas.map((deuda) => <DeudaCard key={deuda.id} deuda={deuda} onAnotarPago={onAnotarPago} />);
  const giro = abierto ? "rotate(180deg)" : "none";

  return (
    <Box component="section" sx={{ mt: 5 }}>
      <Typography component="h2" sx={{ m: 0 }}>
        <ButtonBase
          onClick={() => setAbierto((actual) => !actual)}
          aria-expanded={abierto}
          aria-controls={idLista}
          sx={{ minHeight: 48, gap: 1, px: 2, borderRadius: 1, fontSize: 20, fontWeight: 700, color: "text.secondary" }}
        >
          {tituloSaldadas(deudas.length)}
          <ExpandMoreRoundedIcon aria-hidden sx={{ transform: giro, transition: "transform 200ms" }} />
        </ButtonBase>
      </Typography>
      <Collapse in={abierto} unmountOnExit>
        <Box component="ul" id={idLista} sx={{ ...ESTILO_LISTA_DE_DEUDAS, mt: 2 }}>{tarjetas}</Box>
      </Collapse>
    </Box>
  );
};
