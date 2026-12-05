export interface TabDef {
  path: string;
  label: string;
}

export const RESUMEN_PATH = "/";

export const LO_QUE_VIENE_PATH = "/lo-que-viene";

export const TABS: TabDef[] = [
  { path: RESUMEN_PATH, label: "Resumen" },
  { path: LO_QUE_VIENE_PATH, label: "Lo que viene" },
  { path: "/planilla", label: "Planilla" },
  { path: "/gastos", label: "Mis gastos" },
  { path: "/deudas", label: "Deudas" },
];

export const AJUSTES_PATH = "/ajustes";

const estaEn = (pathname: string, path: string): boolean =>
  pathname === path || (path !== RESUMEN_PATH && pathname.startsWith(`${path}/`));

export const tabActiva = (pathname: string): string | false =>
  TABS.find(({ path }) => estaEn(pathname, path))?.path ?? false;
