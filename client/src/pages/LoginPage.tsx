import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import { useSearchParams } from "react-router-dom";
import { GOOGLE_LOGIN_URL } from "../auth/useMe.js";
import { Brand } from "../components/layout/Brand.js";

const ERRORES_DE_LOGIN = new Map([
  ["no-autorizado", "Ese mail no tiene permiso para entrar."],
  ["login-fallido", "No se pudo entrar con Google. Probá de nuevo."],
]);

export const LoginPage = () => {
  const [params] = useSearchParams();
  const mensaje = ERRORES_DE_LOGIN.get(params.get("error") ?? "");
  const aviso = mensaje ? <Alert severity="error" sx={{ width: "100%" }}>{mensaje}</Alert> : null;
  return (
    <Box component="main" sx={{ minHeight: "100vh", display: "grid", placeItems: "center", px: 2 }}>
      <Stack spacing={4} alignItems="center" sx={{ width: "100%", maxWidth: 420 }}>
        <Brand />
        <Typography variant="h5" component="h1" textAlign="center">¡Hola! Entrá con tu cuenta de Google.</Typography>
        {aviso}
        <Button
          variant="contained"
          size="large"
          fullWidth
          href={GOOGLE_LOGIN_URL}
          startIcon={<GoogleIcon />}
          sx={{ minHeight: 64, fontSize: "1.25rem" }}
        >
          Entrar con Google
        </Button>
      </Stack>
    </Box>
  );
};
