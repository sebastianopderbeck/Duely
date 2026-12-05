import { useId } from "react";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useMedios, useTipos } from "../api/hooks.js";
import { useLogout, useMe } from "../auth/useMe.js";
import { ListaEditable } from "../components/ajustes/ListaEditable.js";
import { useUndoToast } from "../components/undo/useUndoToast.js";
import { TITULO_MEDIOS, TITULO_TIPOS } from "../domain/listas.js";
import { CARGANDO, ERROR_CARGA, ERROR_SALIR, entrasteCon } from "../domain/textos.js";

export const AjustesPage = () => {
  const tipos = useTipos();
  const medios = useMedios();
  const { data: me } = useMe();
  const logout = useLogout();
  const { avisarError } = useUndoToast();
  const idCuenta = useId();

  if (tipos.isPending || medios.isPending) return <Typography sx={{ fontSize: 22 }}>{CARGANDO}</Typography>;
  if (tipos.isError || medios.isError) return <Alert severity="error">{ERROR_CARGA}</Alert>;

  const cuenta = me ? <Typography>{entrasteCon(me.email)}</Typography> : null;
  const salir = () => logout.mutate(undefined, { onError: () => avisarError(ERROR_SALIR) });

  return (
    <>
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>Ajustes</Typography>
      <Stack spacing={5}>
        <ListaEditable titulo={TITULO_TIPOS} items={tipos.data} kind="tipos" />
        <ListaEditable titulo={TITULO_MEDIOS} items={medios.data} kind="medios" />
        <Box component="section" aria-labelledby={idCuenta}>
          <Typography id={idCuenta} component="h2" sx={{ fontSize: 24, fontWeight: 700, mb: 1.5 }}>Tu cuenta</Typography>
          <Stack spacing={2} alignItems="flex-start">
            {cuenta}
            <Button variant="outlined" size="large" startIcon={<LogoutRoundedIcon />} onClick={salir} disabled={logout.isPending}>Salir</Button>
          </Stack>
        </Box>
      </Stack>
    </>
  );
};
