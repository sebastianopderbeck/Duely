import { useId, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import type { ItemListaDTO } from "@vencimientos/shared";
import type { KindLista } from "../../api/hooks.js";
import { PREGUNTA_AGREGAR } from "../../domain/listas.js";
import { useCampoDeNombre } from "../../hooks/useCampoDeNombre.js";
import { useListaEditable } from "../../hooks/useListaEditable.js";
import { ESTILO_LISTA } from "../gastos/GrupoDeGastos.js";
import { CampoDeNombre } from "./CampoDeNombre.js";
import { ItemDeLista } from "./ItemDeLista.js";

interface ListaEditableProps {
  titulo: string;
  items: ItemListaDTO[];
  kind: KindLista;
}

export const ListaEditable = ({ titulo, items, kind }: ListaEditableProps) => {
  const idTitulo = useId();
  const [editando, setEditando] = useState<string | null>(null);
  const acciones = useListaEditable(kind, items);
  const nuevo = useCampoDeNombre({ inicial: "", items, onGuardar: acciones.agregar });
  const ultimo = items.length - 1;
  const filas = items.map((item, posicion) => (
    <ItemDeLista
      key={item.id}
      item={item}
      items={items}
      primero={posicion === 0}
      ultimo={posicion === ultimo}
      editando={editando === item.id}
      acciones={acciones}
      onEditar={() => setEditando(item.id)}
      onTerminar={() => setEditando(null)}
    />
  ));
  return (
    <Box component="section" aria-labelledby={idTitulo}>
      <Typography id={idTitulo} component="h2" sx={{ fontSize: 24, fontWeight: 700, mb: 1.5 }}>{titulo}</Typography>
      <Stack spacing={2}>
        <Box component="ul" sx={ESTILO_LISTA}>{filas}</Box>
        <CampoDeNombre etiqueta={PREGUNTA_AGREGAR} campo={nuevo}>
          <Button type="submit" variant="contained" size="large" startIcon={<AddRoundedIcon />}>Agregar</Button>
        </CampoDeNombre>
      </Stack>
    </Box>
  );
};
