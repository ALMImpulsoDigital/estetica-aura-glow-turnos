import { corsHeaders } from "../_shared/cors.ts";
import { obtenerPagoMercadoPago } from "../_shared/mercadoPagoWebhook.ts";
import { respuestaJson } from "../_shared/response.ts";
import { crearSupabaseAdmin } from "../_shared/supabaseAdmin.ts";

interface NotificacionMercadoPago {
  id?: number | string;
  type?: string;
  topic?: string;
  action?: string;
  data?: {
    id?: number | string;
  };
}

function montosCoinciden(
  montoInterno: number | string,
  montoMercadoPago: number,
): boolean {
  const interno = Number(montoInterno);
  const mercadoPago = Number(montoMercadoPago);

  if (
    !Number.isFinite(interno) ||
    !Number.isFinite(mercadoPago)
  ) {
    return false;
  }

  return Math.abs(interno - mercadoPago) < 0.01;
}

export default {
  async fetch(req: Request): Promise<Response> {
    if (req.method === "OPTIONS") {
      return new Response("ok", {
        headers: corsHeaders,
      });
    }

    if (req.method !== "POST") {
      return respuestaJson(
        { recibido: true, ignorado: true },
        200,
      );
    }

    try {
      const url = new URL(req.url);

      let body: NotificacionMercadoPago = {};

      try {
        body = await req.json();
      } catch {
        /*
         * Algunas notificaciones pueden traer la
         * información exclusivamente en la URL.
         */
      }

      const tipo = url.searchParams.get("type") ??
        url.searchParams.get("topic") ??
        body.type ??
        body.topic ??
        "";

      /*
       * Checkout Pro envía normalmente data.id como
       * parámetro de la URL. También contemplamos las
       * variantes del cuerpo para tolerar reintentos y
       * pruebas desde el panel.
       */
      const paymentId = url.searchParams.get("data.id") ??
        url.searchParams.get("id") ??
        (body.data?.id != null ? String(body.data.id) : null) ??
        (body.id != null ? String(body.id) : null);

      /*
       * Mercado Pago también puede enviar eventos que
       * no corresponden a pagos. Respondemos 200 para
       * evitar reintentos innecesarios.
       */
      if (
        tipo &&
        tipo !== "payment" &&
        tipo !== "payments"
      ) {
        return respuestaJson({
          recibido: true,
          ignorado: true,
          motivo: `Tipo de notificación no procesado: ${tipo}`,
        });
      }

      if (!paymentId) {
        return respuestaJson({
          recibido: true,
          ignorado: true,
          motivo: "La notificación no contiene un identificador de pago.",
        });
      }

      /*
       * No confiamos en los datos recibidos por el
       * webhook. Consultamos el pago directamente en MP.
       */
      const pagoMp = await obtenerPagoMercadoPago(paymentId);

      const reservaId = pagoMp.external_reference ??
        pagoMp.metadata?.reserva_id ??
        null;

      if (!reservaId) {
        console.error(
          "El pago no contiene external_reference:",
          pagoMp,
        );

        return respuestaJson(
          {
            error: "El pago no está asociado a una reserva.",
          },
          409,
        );
      }

      const supabaseAdmin = crearSupabaseAdmin();

      const { data: pagoInterno, error: pagoError } = await supabaseAdmin
        .from("pagos")
        .select(`
            id,
            reserva_id,
            monto,
            estado,
            mercado_pago_payment_id,
            mercado_pago_preference_id
          `)
        .eq("reserva_id", reservaId)
        .eq("tipo", "sena")
        .maybeSingle();

      if (pagoError) {
        console.error(
          "No se pudo consultar el pago interno:",
          pagoError,
        );

        return respuestaJson(
          {
            error: "No se pudo consultar el pago interno.",
          },
          500,
        );
      }

      if (!pagoInterno) {
        console.error(
          "No existe pago interno para la reserva:",
          reservaId,
        );

        return respuestaJson(
          {
            error: "No existe un pago interno asociado.",
          },
          404,
        );
      }

      if (
        !montosCoinciden(
          pagoInterno.monto,
          pagoMp.transaction_amount,
        )
      ) {
        console.error("El monto del pago no coincide:", {
          reservaId,
          montoInterno: pagoInterno.monto,
          montoMercadoPago: pagoMp.transaction_amount,
        });

        return respuestaJson(
          {
            error: "El monto pagado no coincide con la seña.",
          },
          409,
        );
      }

      if (pagoMp.currency_id !== "ARS") {
        console.error(
          "Moneda inesperada:",
          pagoMp.currency_id,
        );

        return respuestaJson(
          {
            error: "La moneda del pago no es válida.",
          },
          409,
        );
      }

      const ahora = new Date().toISOString();

      /*
       * Primero registramos siempre la información que
       * obtuvimos desde Mercado Pago.
       */
      const datosPagoBase = {
        mercado_pago_payment_id: String(pagoMp.id),
        external_reference: reservaId,
        detalle_estado: [
          pagoMp.status,
          pagoMp.status_detail,
        ]
          .filter(Boolean)
          .join(" - "),
        payload: pagoMp,
        updated_at: ahora,
      };

      if (pagoMp.status !== "approved") {
        const { error: pagoNoAprobadoError } = await supabaseAdmin
          .from("pagos")
          .update(datosPagoBase)
          .eq("id", pagoInterno.id);

        if (pagoNoAprobadoError) {
          console.error(
            "No se pudo registrar el estado del pago:",
            pagoNoAprobadoError,
          );

          return respuestaJson(
            {
              error: "No se pudo registrar el estado del pago.",
            },
            500,
          );
        }

        return respuestaJson({
          recibido: true,
          procesado: true,
          aprobado: false,
          estado: pagoMp.status,
        });
      }

      /*
       * El pago está aprobado. La operación es
       * idempotente: si MP reenvía la misma notificación,
       * volveremos a guardar exactamente el mismo estado.
       */
      const { error: pagoAprobadoError } = await supabaseAdmin
        .from("pagos")
        .update({
          ...datosPagoBase,
          estado: "aprobado",
          fecha_aprobacion: pagoMp.date_approved ?? ahora,
        })
        .eq("id", pagoInterno.id);

      if (pagoAprobadoError) {
        console.error(
          "No se pudo aprobar el pago interno:",
          pagoAprobadoError,
        );

        return respuestaJson(
          {
            error: "No se pudo actualizar el pago interno.",
          },
          500,
        );
      }

      const { error: reservaError } = await supabaseAdmin
        .from("reservas")
        .update({
          estado: "confirmada",
          updated_at: ahora,
        })
        .eq("id", reservaId);

      if (reservaError) {
        console.error(
          "El pago se aprobó, pero no se pudo confirmar la reserva:",
          reservaError,
        );

        return respuestaJson(
          {
            error: "El pago se registró, pero no se pudo confirmar la reserva.",
          },
          500,
        );
      }

      console.log(
        `Reserva ${reservaId} confirmada con pago ${pagoMp.id}.`,
      );

      return respuestaJson({
        recibido: true,
        procesado: true,
        aprobado: true,
        reservaId,
        paymentId: String(pagoMp.id),
      });
    } catch (error) {
      console.error(
        "Error en webhook-mercado-pago:",
        error,
      );

      return respuestaJson(
        {
          error: error instanceof Error
            ? error.message
            : "Ocurrió un error inesperado.",
        },
        500,
      );
    }
  },
};
