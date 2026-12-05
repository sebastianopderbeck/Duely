# Deudas — diseño corto

Pedido del usuario (2026-12-05): una pestaña nueva, «Deudas», para anotar la plata que otras personas le deben a la usuaria de la app. Los pagos llegan cuando llegan (a veces varios en el mismo mes), se cobran en pesos y se anotan con el cambio del día para saber cuántos dólares fueron. Una deuda puede ser en pesos o en dólares. Hoy lo lleva en una planilla con, por pago: número, mes, año, cuota en dólares, pesos pagados y cambio; arriba: total, pagado y restante con una torta.

## Objetivos

- Ver de un vistazo cuánto le deben, cuánto ya le pagaron y cuánto falta, por persona.
- Anotar un pago en pocos pasos: el día, los pesos y, si la deuda es en dólares, a cuánto estaba el dólar. La app dice cuántos dólares fueron.
- Corregir o borrar un pago y una deuda, con «Deshacer», como en el resto de la app.

## Fuera de alcance

- Plan de cuotas con fechas, avisos de atraso, integración con «Lo que viene» (se eligió «llegan cuando llegan»).
- Deudas de ella con otros (por ahora solo lo que le deben a ella).
- Intereses, ajustes por inflación, cotización automática del dólar.

## Anti-objetivos

- Que un pago mal escrito (un cambio de 1534 escrito 15.34) se guarde sin que ella vea el resultado en dólares antes de guardar.
- Que se pierda un pago: borrar siempre tiene «Deshacer».

## Decisiones (mías, corregibles)

- **Dónde:** pestaña «Deudas» después de «Mis gastos». `/deudas` lista las deudas; `/deudas/:id` muestra una deuda con sus pagos, como su planilla.
- **Deuda:** persona («¿Quién te debe?»), moneda (Pesos / Dólares) y total. La moneda no se puede cambiar cuando ya tiene pagos.
- **Pago:** fecha (el selector de fecha nuevo, arranca en hoy), pesos, y cambio solo si la deuda es en dólares. En una deuda en pesos el pago es el monto en pesos y no se pide cambio.
- **Dólares de un pago:** pesos ÷ cambio, redondeado a centavos. Mientras escribe se muestra «Son US$ 1.000». Debajo del cambio: «La última vez lo anotaste a $ 1.400» (no se precarga, porque cambia todos los días).
- **Resumen de una deuda:** «Te debe», «Ya te pagó» (con %), «Falta», con una barra que se llena animada en vez de la torta. Si pagó de más: «Te pagó US$ X de más».
- **Saldada:** cuando lo pagado llega al total, la deuda pasa a «Ya terminaron de pagarte» (cerrado al principio) y el aviso festeja: «¡Juan terminó de pagarte!». También festeja una corrección (de un pago o del total) que la termina, pero no un pago más en una que ya estaba terminada.
- **Centavos por el cambio (decidido por el usuario):** en una deuda en dólares, si falta o sobra menos de US$ 1, cuenta como pagada: no queda «Falta US$ 0,33» ni «Te pagó US$ 0,12 de más». En pesos no hay margen.
- **Porcentaje:** nunca 100 % mientras falte algo, y al menos 1 % si ya pagó algo.
- **Arriba de la lista:** «Te deben US$ X y $ Y en total» (lo que falta, por moneda).
- **Pagos en la deuda:** agrupados por mes, del más nuevo al más viejo; cada uno con «Cambiar» y «Borrar».
- **Datos:** colección `deudas` con los pagos adentro (cada uno con su id); borrar una deuda la marca como borrada y «Deshacer» la restaura, igual que los gastos.
