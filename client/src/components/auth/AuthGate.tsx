import type { ReactNode } from "react";
import { useMe } from "../../auth/useMe.js";
import { LoginPage } from "../../pages/LoginPage.js";
import { AuthSplash } from "./AuthSplash.js";

export const ERROR_AL_ABRIR = "No se pudo abrir la app. Revisá la conexión a internet y recargá la página.";

interface AuthGateProps {
  children: ReactNode;
}

export const AuthGate = ({ children }: AuthGateProps) => {
  const { data: me, isPending, isError } = useMe();
  if (isPending) return <AuthSplash />;
  if (isError) return <AuthSplash message={ERROR_AL_ABRIR} />;
  if (!me) return <LoginPage />;
  return <>{children}</>;
};
