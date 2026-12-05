import { useState } from "react";
import { Alert, Box, Typography } from "@mui/material";
import { AnimatePresence, LayoutGroup } from "framer-motion";
import { SIN_FILTROS, type Filtros, type VencimientoVista } from "@vencimientos/shared";
import { useMe } from "../auth/useMe.js";
import { EditorVencimiento } from "../components/vencimientos/EditorVencimiento.js";
import { Encabezado } from "../components/vencimientos/Encabezado.js";
import { FiltrosBar } from "../components/vencimientos/FiltrosBar.js";
import { GrupoDeVencimientos } from "../components/vencimientos/GrupoDeVencimientos.js";
import { PagadosDelMes } from "../components/vencimientos/PagadosDelMes.js";
import { SinGastos } from "../components/vencimientos/SinGastos.js";
import { conFestejados } from "../domain/festejo.js";
import { CARGANDO, ERROR_CARGA, NADA_PENDIENTE } from "../domain/textos.js";
import { usePagar } from "../hooks/usePagar.js";
import { useVistas } from "../hooks/useVistas.js";

export const LoQueVienePage = () => {
  const [filtros, setFiltros] = useState<Filtros>(SIN_FILTROS);
  const [abierta, setAbierta] = useState<VencimientoVista | null>(null);
  const { hoy, tipos, medios, sinGastos, loQueViene, isLoading, isError } = useVistas(filtros);
  const { data: me } = useMe();
  const { pagar, despintar, enCurso, celebrando } = usePagar();

  if (isLoading) return <Typography sx={{ fontSize: 22 }}>{CARGANDO}</Typography>;
  if (isError) return <Alert severity="error">{ERROR_CARGA}</Alert>;
  if (sinGastos) return <SinGastos />;

  const grupos = conFestejados(loQueViene.grupos, [...celebrando.values()], hoy);
  const secciones = grupos.map((grupo) => (
    <GrupoDeVencimientos
      key={grupo.grupo}
      grupo={grupo}
      hoy={hoy}
      tipos={tipos}
      medios={medios}
      enCurso={enCurso}
      celebrando={celebrando}
      onPagar={pagar}
      onAbrir={setAbierta}
    />
  ));
  const nadaPendiente = grupos.length === 0
    ? <Typography sx={{ fontSize: 22, py: 3 }}>{NADA_PENDIENTE}</Typography>
    : null;

  return (
    <>
      <Encabezado nombre={me?.name ?? ""} resumen={loQueViene.resumen} />
      <FiltrosBar filtros={filtros} tipos={tipos} medios={medios} onChange={setFiltros} />
      <LayoutGroup>
        <Box>
          <AnimatePresence initial={false}>{secciones}</AnimatePresence>
          {nadaPendiente}
        </Box>
        <PagadosDelMes resumen={loQueViene.resumen} hoy={hoy} enCurso={enCurso} onDespintar={despintar} />
      </LayoutGroup>
      <EditorVencimiento vista={abierta} onClose={() => setAbierta(null)} />
    </>
  );
};
