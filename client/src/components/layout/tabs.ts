export interface TabDef {
  path: string;
  label: string;
}

export const TABS: TabDef[] = [
  { path: "/", label: "Lo que viene" },
  { path: "/planilla", label: "Planilla" },
  { path: "/gastos", label: "Mis gastos" },
  { path: "/deudas", label: "Deudas" },
];

export const AJUSTES_PATH = "/ajustes";

const RAIZ = "/";

const estaEn = (pathname: string, path: string): boolean =>
  pathname === path || (path !== RAIZ && pathname.startsWith(`${path}/`));

export const tabActiva = (pathname: string): string | false =>
  TABS.find(({ path }) => estaEn(pathname, path))?.path ?? false;

export const LO_QUE_VIENE_PATH = "/lo-que-viene";
