import type { ReactNode, SyntheticEvent } from "react";
import { Alert, Button, Slide, Snackbar, type SlideProps, type SnackbarCloseReason } from "@mui/material";
import { UndoToastContext } from "./useUndoToast.js";
import { useAvisos } from "./useAvisos.js";

export const DURACION_AVISO_MS = 10000;

const SubeDesdeAbajo = (props: SlideProps) => <Slide {...props} direction="up" />;

interface UndoToastProviderProps {
  children: ReactNode;
}

export const UndoToastProvider = ({ children }: UndoToastProviderProps) => {
  const { aviso, api, cerrar, deshacer } = useAvisos();
  const alCerrar = (_event: SyntheticEvent | Event, reason?: SnackbarCloseReason) => {
    if (reason !== "clickaway") cerrar();
  };
  const botonDeshacer = aviso?.deshacer
    ? <Button color="inherit" variant="outlined" onClick={deshacer} sx={{ bgcolor: "rgba(255,255,255,0.12)" }}>Deshacer</Button>
    : null;
  return (
    <UndoToastContext.Provider value={api}>
      {children}
      <Snackbar
        key={aviso?.id}
        open={aviso !== null}
        autoHideDuration={DURACION_AVISO_MS}
        onClose={alCerrar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        slots={{ transition: SubeDesdeAbajo }}
      >
        <Alert
          severity={aviso?.error ? "error" : "success"}
          variant="filled"
          action={botonDeshacer}
          role={aviso?.error ? "alert" : "status"}
          sx={{ minWidth: 360, fontSize: "1.1rem" }}
        >
          {aviso?.mensaje}
        </Alert>
      </Snackbar>
    </UndoToastContext.Provider>
  );
};
