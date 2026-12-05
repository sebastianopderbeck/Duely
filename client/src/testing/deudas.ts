import type { DeudaDTO, PagoDTO } from "@vencimientos/shared";

export const pago = (id: string, fecha: string, pesos: number, cambio: number | null = null): PagoDTO => ({ id, fecha, pesos, cambio });

export const JUAN: DeudaDTO = {
  id: "d-juan",
  persona: "Juan",
  moneda: "USD",
  total: 10000,
  pagos: [pago("p1", "2026-11-20", 1400000, 1400), pago("p2", "2026-12-03", 750000, 1500)],
};

export const MARTA: DeudaDTO = { id: "d-marta", persona: "Marta", moneda: "ARS", total: 300000, pagos: [pago("p3", "2026-12-01", 100000)] };

export const PEDRO_SALDADA: DeudaDTO = { id: "d-pedro", persona: "Pedro", moneda: "USD", total: 1000, pagos: [pago("p4", "2026-10-10", 1400000, 1400)] };

export const DEUDAS: DeudaDTO[] = [JUAN, MARTA, PEDRO_SALDADA];
