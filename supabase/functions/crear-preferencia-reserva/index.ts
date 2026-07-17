import { corsHeaders } from "../_shared/cors.ts";
import { crearPreferenciaMercadoPago } from "../_shared/mercadoPago.ts";
import { respuestaJson } from "../_shared/response.ts";
import { crearSupabaseAdmin } from "../_shared/supabaseAdmin.ts";

import type {
  CrearPreferenciaRequest,
  ReservaParaPago,
} from "../_shared/types.ts";

function esUuid(valor: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    .test(valor);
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
        { error: "Método no permitido." },
        405,
      );
    }

    try {
      let body: CrearPreferenciaRequest;

      try {
        body = await req.json();
      } catch {
        return respuestaJson(
          { error: "El cuerpo de la solicitud no es válido." },
          400,
        );
      }

      const reservaId = body?.reservaId?.trim();

      if (!reservaId) {
        return respuestaJson(
          {
            error: "El identificador de la reserva es obligatorio.",
          },
          400,
        );
      }

      if (!esUuid(reservaId)) {
        return respuestaJson(
          {
            error: "El identificador de la reserva no es válido.",
          },
          400,
        );
      }

      const supabaseAdmin = crearSupabaseAdmin();

      const { data, error } = await supabaseAdmin
        .from("reservas")
        .select(`
          id,
          codigo,
          estado,
          monto_sena,
          fecha_vencimiento_pago,
          clientes (
            nombre,
            apellido,
            email
          ),
          servicios (
            nombre
          ),
          profesionales (
            nombre,
            apellido
          )
        `)
        .eq("id", reservaId)
        .single();

      if (error || !data) {
        console.error(
          "No se pudo obtener la reserva:",
          error,
        );

        return respuestaJson(
          { error: "No se encontró la reserva." },
          404,
        );
      }

      const reserva = data as unknown as ReservaParaPago;

      if (reserva.estado !== "pendiente_pago") {
        return respuestaJson(
          {
            error: "La reserva ya no está pendiente de pago.",
          },
          409,
        );
      }

      const vencimiento = reserva.fecha_vencimiento_pago
        ? new Date(reserva.fecha_vencimiento_pago)
        : null;

      if (
        !vencimiento ||
        Number.isNaN(vencimiento.getTime()) ||
        vencimiento <= new Date()
      ) {
        return respuestaJson(
          {
            error: "El tiempo disponible para pagar venció.",
          },
          409,
        );
      }

      /*
       * Evitamos generar varias preferencias para la
       * misma reserva.
       */
      const { data: pagoExistente, error: pagoConsultaError } =
        await supabaseAdmin
          .from("pagos")
          .select(`
            id,
            estado,
            mercado_pago_preference_id
          `)
          .eq("reserva_id", reserva.id)
          .eq("tipo", "sena")
          .maybeSingle();

      if (pagoConsultaError) {
        console.error(
          "No se pudo consultar el pago:",
          pagoConsultaError,
        );

        return respuestaJson(
          {
            error: "No se pudo consultar el pago de la reserva.",
          },
          500,
        );
      }

      if (!pagoExistente) {
        return respuestaJson(
          {
            error: "La reserva no tiene un pago pendiente asociado.",
          },
          409,
        );
      }

      if (pagoExistente.estado !== "pendiente") {
        return respuestaJson(
          {
            error: "El pago asociado ya no está pendiente.",
          },
          409,
        );
      }

      const preferencia = await crearPreferenciaMercadoPago(reserva);

      const { error: pagoUpdateError } = await supabaseAdmin
        .from("pagos")
        .update({
          mercado_pago_preference_id: preferencia.id,
          external_reference: reserva.id,
          detalle_estado: "Preferencia de Mercado Pago creada.",
          updated_at: new Date().toISOString(),
        })
        .eq("id", pagoExistente.id)
        .eq("estado", "pendiente");

      if (pagoUpdateError) {
        console.error(
          "No se pudo guardar la preferencia:",
          pagoUpdateError,
        );

        return respuestaJson(
          {
            error:
              "La preferencia fue creada, pero no pudo guardarse en el sistema.",
          },
          500,
        );
      }

      return respuestaJson({
        preferenciaId: preferencia.id,
        initPoint: preferencia.init_point,
        sandboxInitPoint: preferencia.sandbox_init_point ?? null,
        reservaId: reserva.id,
        codigo: reserva.codigo,
        fechaVencimientoPago: reserva.fecha_vencimiento_pago,
      });
    } catch (error) {
      console.error(
        "Error en crear-preferencia-reserva:",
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
