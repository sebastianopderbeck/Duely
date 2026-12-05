const PREFIJO_DE_MONEDA = /^(US\$|\$)/;
const CON_PUNTOS_DE_MILES = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/;
const SIN_PUNTOS_DE_MILES = /^\d+(,\d{1,2})?$/;

const numeroEntero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const numeroConCentavos = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const parseMonto = (texto: string): number | null => {
  const limpio = texto.trim().replace(PREFIJO_DE_MONEDA, "").replace(/\s/g, "");
  if (!CON_PUNTOS_DE_MILES.test(limpio) && !SIN_PUNTOS_DE_MILES.test(limpio)) return null;
  const monto = Number(limpio.replace(/\./g, "").replace(",", "."));
  return monto > 0 ? monto : null;
};

export const montoATexto = (monto: number | null): string => {
  if (monto === null) return "";
  return Number.isInteger(monto) ? numeroEntero.format(monto) : numeroConCentavos.format(monto);
};
