import { Fragment } from "react";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import { motion } from "framer-motion";
import { mesDe, nombreMesCapitalizado, type IsoDate, type Planilla, type TotalMes, type VencimientoVista } from "@vencimientos/shared";
import { textoTotalMes } from "../../domain/celdaPlanilla.js";
import { COLUMNA_GASTO, TOTAL_DEL_MES, mesParaVer, totalDe } from "../../domain/planilla.js";
import { useScrollAlMes } from "../../hooks/useScrollAlMes.js";
import { PALETA } from "../../theme.js";
import { ANCHO_DE_CELDA, CeldaVencimiento } from "./CeldaVencimiento.js";

interface PlanillaTablaProps {
  planilla: Planilla;
  hoy: IsoDate;
  onAbrir: (vista: VencimientoVista) => void;
}

interface FilaDeTotalesProps {
  titulo: string;
  totales: TotalMes[];
  fondo: string;
  color: string;
}

const ANCHO_DE_NOMBRES = 220;
const ALTO_MAXIMO = "calc(100vh - 112px)";

const columnaFija = { position: "sticky", left: 0, zIndex: 1, minWidth: ANCHO_DE_NOMBRES, maxWidth: ANCHO_DE_NOMBRES } as const;

const FilaDeTotales = ({ titulo, totales, fondo, color }: FilaDeTotalesProps) => {
  const celdas = totales.map((total) => (
    <TableCell key={total.mes} sx={{ bgcolor: fondo, color, fontSize: 18, fontWeight: 700, whiteSpace: "nowrap" }}>{textoTotalMes(total)}</TableCell>
  ));
  return (
    <TableRow>
      <TableCell component="th" scope="row" sx={{ ...columnaFija, bgcolor: fondo, color, fontSize: 18, fontWeight: 700 }}>{titulo}</TableCell>
      {celdas}
    </TableRow>
  );
};

export const PlanillaTabla = ({ planilla, hoy, onAbrir }: PlanillaTablaProps) => {
  const mesDeHoy = mesDe(hoy);
  const contenedorRef = useScrollAlMes(mesParaVer(planilla.meses, hoy));

  const columnas = planilla.meses.map((mes) => (
    <TableCell
      key={mes}
      data-mes={mes}
      sx={{
        minWidth: ANCHO_DE_CELDA,
        fontSize: 18,
        fontWeight: 700,
        bgcolor: PALETA.papel,
        color: mes === mesDeHoy ? "primary.main" : "text.primary",
        borderBottom: `3px solid ${mes === mesDeHoy ? PALETA.primario : PALETA.borde}`,
      }}
    >
      {nombreMesCapitalizado(mes)}
    </TableCell>
  ));

  const grupos = planilla.grupos.map(({ medio, filas, subtotales }) => {
    const filasDeGastos = filas.map(({ gasto, celdas }) => (
      <TableRow key={gasto.id}>
        <TableCell component="th" scope="row" sx={{ ...columnaFija, bgcolor: PALETA.papel, fontSize: 18, fontWeight: 700 }}>{gasto.nombre}</TableCell>
        {celdas.map(({ mes, vista }) => <CeldaVencimiento key={mes} vista={vista} hoy={hoy} onAbrir={onAbrir} />)}
      </TableRow>
    ));
    return (
      <Fragment key={medio.id}>
        <TableRow>
          <TableCell component="th" scope="rowgroup" sx={{ ...columnaFija, bgcolor: PALETA.fondo, fontSize: 20, fontWeight: 700, color: "primary.dark", pt: 3 }}>
            {medio.nombre}
          </TableCell>
          <TableCell colSpan={planilla.meses.length} sx={{ bgcolor: PALETA.fondo }} />
        </TableRow>
        {filasDeGastos}
        <FilaDeTotales titulo={totalDe(medio.nombre)} totales={subtotales} fondo={PALETA.noSePaga} color={PALETA.texto} />
      </Fragment>
    );
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
      <TableContainer ref={contenedorRef} sx={{ maxHeight: ALTO_MAXIMO, border: `1px solid ${PALETA.borde}`, borderRadius: 1, bgcolor: PALETA.papel }}>
        <Table stickyHeader sx={{ borderCollapse: "separate" }}>
          <TableHead>
            <TableRow>
              <TableCell data-columna-fija sx={{ ...columnaFija, zIndex: 3, bgcolor: PALETA.papel, fontSize: 18, fontWeight: 700, borderBottom: `3px solid ${PALETA.borde}` }}>
                {COLUMNA_GASTO}
              </TableCell>
              {columnas}
            </TableRow>
          </TableHead>
          <TableBody>
            {grupos}
            <FilaDeTotales titulo={TOTAL_DEL_MES} totales={planilla.totales} fondo={PALETA.primario} color={PALETA.papel} />
          </TableBody>
        </Table>
      </TableContainer>
    </motion.div>
  );
};
