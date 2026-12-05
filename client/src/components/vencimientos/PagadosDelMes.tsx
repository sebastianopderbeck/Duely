import { useId, useState } from "react";
import { Box, Button, ButtonBase, Collapse, Stack, Typography } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import { claveVencimiento, type IsoDate, type ResumenDelMes, type VencimientoVista } from "@vencimientos/shared";
import { textoFecha, textoMonto, tituloPagados } from "../../domain/fila.js";
import { textoPagados } from "../../domain/textos.js";
import { PALETA } from "../../theme.js";
import { CountUp } from "../motion/CountUp.js";

interface PagadoItemProps {
  vista: VencimientoVista;
  hoy: IsoDate;
  ocupado: boolean;
  onDespintar: (vista: VencimientoVista) => void;
}

const PagadoItem = ({ vista, hoy, ocupado, onDespintar }: PagadoItemProps) => {
  const idNombre = useId();
  return (
    <Box component="li" aria-labelledby={idNombre} sx={{ listStyle: "none", display: "flex", alignItems: "center", gap: 2, py: 1.25, borderTop: 1, borderColor: "divider" }}>
      <CheckCircleRoundedIcon sx={{ color: "success.main" }} aria-hidden />
      <Typography id={idNombre} sx={{ flex: 1, fontSize: 20, fontWeight: 700 }}>{vista.gasto.nombre}</Typography>
      <Typography sx={{ minWidth: 110 }}>{textoFecha(vista, hoy)}</Typography>
      <Typography sx={{ minWidth: 130, textAlign: "right", fontWeight: 700 }}>{textoMonto(vista)}</Typography>
      <Button variant="outlined" onClick={() => onDespintar(vista)} disabled={ocupado}>Despintar</Button>
    </Box>
  );
};

interface PagadosDelMesProps {
  resumen: ResumenDelMes;
  hoy: IsoDate;
  enCurso: ReadonlySet<string>;
  onDespintar: (vista: VencimientoVista) => void;
}

export const PagadosDelMes = ({ resumen, hoy, enCurso, onDespintar }: PagadosDelMesProps) => {
  const [abierto, setAbierto] = useState(false);
  const idTitulo = useId();
  const idLista = useId();
  const hayPagados = resumen.pagados.length > 0;
  const formatPagados = (ars: number) => textoPagados({ ...resumen, totalPagado: { ...resumen.totalPagado, ARS: Math.round(ars) } });
  const items = resumen.pagados.map((vista) => {
    const clave = claveVencimiento(vista.gasto.id, vista.mes);
    return <PagadoItem key={clave} vista={vista} hoy={hoy} ocupado={enCurso.has(clave)} onDespintar={onDespintar} />;
  });
  const resumenDePagados = hayPagados ? (
    <ButtonBase
      onClick={() => setAbierto((actual) => !actual)}
      aria-expanded={abierto}
      aria-controls={idLista}
      sx={{ width: "100%", justifyContent: "space-between", px: 2.5, py: 2, borderRadius: 1, fontSize: 20, color: "primary.dark" }}
    >
      <span><b><CountUp value={resumen.totalPagado.ARS} format={formatPagados} /></b></span>
      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ fontWeight: 700 }}>
        <span>{abierto ? "Ocultar" : "Ver cuáles"}</span>
        <ExpandMoreRoundedIcon sx={{ transform: abierto ? "rotate(180deg)" : "none", transition: "transform 200ms" }} aria-hidden />
      </Stack>
    </ButtonBase>
  ) : (
    <Typography sx={{ px: 2.5, py: 2, fontSize: 20, color: "primary.dark" }}>{textoPagados(resumen)}</Typography>
  );
  return (
    <Box component="section" aria-labelledby={idTitulo} sx={{ mt: 4 }}>
      <Typography id={idTitulo} component="h2" sx={{ fontSize: 17, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", mb: 1.25, color: "text.secondary" }}>
        {tituloPagados(resumen.mes)}
      </Typography>
      <Box sx={{ bgcolor: PALETA.fondoPagados, borderRadius: 1 }}>
        {resumenDePagados}
        <Collapse in={abierto} unmountOnExit>
          <Box component="ul" id={idLista} sx={{ m: 0, px: 2.5, pb: 1 }}>{items}</Box>
        </Collapse>
      </Box>
    </Box>
  );
};
