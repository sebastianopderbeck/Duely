import { Button, Stack, Typography } from "@mui/material";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import { motion } from "framer-motion";
import type { ItemListaDTO } from "@vencimientos/shared";
import { useCampoDeNombre } from "../../hooks/useCampoDeNombre.js";
import { useEnfocarAlMontar } from "../../hooks/useEnfocarAlMontar.js";
import type { AccionesDeLista } from "../../hooks/useListaEditable.js";
import { PALETA } from "../../theme.js";
import { CampoDeNombre } from "./CampoDeNombre.js";

interface ItemDeListaProps {
  item: ItemListaDTO;
  items: ItemListaDTO[];
  primero: boolean;
  ultimo: boolean;
  editando: boolean;
  acciones: AccionesDeLista;
  onEditar: () => void;
  onTerminar: () => void;
}

interface EdicionProps {
  item: ItemListaDTO;
  items: ItemListaDTO[];
  acciones: AccionesDeLista;
  onTerminar: () => void;
}

const Edicion = ({ item, items, acciones, onTerminar }: EdicionProps) => {
  const campo = useCampoDeNombre({ inicial: item.nombre, items, idPropio: item.id, onGuardar: (nombre) => acciones.renombrar(item, nombre) });
  const campoRef = useEnfocarAlMontar<HTMLInputElement>();
  return (
    <CampoDeNombre etiqueta="Nuevo nombre" campo={campo} campoRef={campoRef} onEnviado={onTerminar} onEscape={onTerminar}>
      <Button type="submit" variant="contained">Guardar</Button>
      <Button onClick={onTerminar}>Cancelar</Button>
    </CampoDeNombre>
  );
};

export const ItemDeLista = ({ item, items, primero, ultimo, editando, acciones, onEditar, onTerminar }: ItemDeListaProps) => {
  const contenido = editando ? (
    <Edicion item={item} items={items} acciones={acciones} onTerminar={onTerminar} />
  ) : (
    <>
      <Typography sx={{ flex: 1, minWidth: 180, fontSize: 22, fontWeight: 700 }}>{item.nombre}</Typography>
      <Stack direction="row" flexWrap="wrap" gap={1}>
        <Button variant="outlined" onClick={onEditar}>Cambiar nombre</Button>
        <Button startIcon={<ArrowUpwardRoundedIcon />} disabled={primero} onClick={() => acciones.mover(item, -1)}>Subir</Button>
        <Button startIcon={<ArrowDownwardRoundedIcon />} disabled={ultimo} onClick={() => acciones.mover(item, 1)}>Bajar</Button>
        <Button color="error" onClick={() => acciones.quitar(item)}>Quitar</Button>
      </Stack>
    </>
  );
  return (
    <motion.li layout transition={{ duration: 0.25 }} aria-label={item.nombre} style={{ listStyle: "none" }}>
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={2} sx={{ px: 2.5, py: 1.5, minHeight: 72, borderBottom: `1px solid ${PALETA.borde}` }}>
        {contenido}
      </Stack>
    </motion.li>
  );
};
