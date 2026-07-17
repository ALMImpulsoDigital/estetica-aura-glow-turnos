import type {
    PreferenciaMercadoPago,
    ReservaParaPago,
} from "./types.ts";

function obtenerRelacion<T>(
    relacion: T | T[] | null,
): T | null {
    if (!relacion) {
        return null;
    }

    return Array.isArray(relacion)
        ? relacion[0] ?? null
        : relacion;
}

export async function crearPreferenciaMercadoPago(
    reserva: ReservaParaPago,
): Promise<PreferenciaMercadoPago> {
    const accessToken = Deno.env.get(
        "MP_ACCESS_TOKEN",
    );

    const supabaseUrl = Deno.env.get(
        "SUPABASE_URL",
    );

    const frontendUrl = Deno.env.get(
        "FRONTEND_URL",
    );

    if (!accessToken) {
        throw new Error(
            "Falta configurar MP_ACCESS_TOKEN.",
        );
    }

    if (!supabaseUrl) {
        throw new Error(
            "Falta configurar SUPABASE_URL.",
        );
    }

    if (!frontendUrl) {
        throw new Error(
            "Falta configurar FRONTEND_URL.",
        );
    }

    const vencimiento =
        reserva.fecha_vencimiento_pago
            ? new Date(
                  reserva.fecha_vencimiento_pago,
              )
            : null;

    if (
        !vencimiento ||
        Number.isNaN(vencimiento.getTime()) ||
        vencimiento <= new Date()
    ) {
        throw new Error(
            "El tiempo disponible para pagar la reserva venció.",
        );
    }

    const montoSena = Number(
        reserva.monto_sena,
    );

    if (
        !Number.isFinite(montoSena) ||
        montoSena <= 0
    ) {
        throw new Error(
            "El monto de la seña no es válido.",
        );
    }

    const cliente = obtenerRelacion(
        reserva.clientes,
    );

    const servicio = obtenerRelacion(
        reserva.servicios,
    );

    const profesional = obtenerRelacion(
        reserva.profesionales,
    );

    const profesionalNombre = [
        profesional?.nombre,
        profesional?.apellido,
    ]
        .filter(Boolean)
        .join(" ");

    const notificationUrl =
        `${supabaseUrl}/functions/v1/webhook-mercado-pago`;

    const preferenceBody = {
        items: [
            {
                id: reserva.id,
                title:
                    `Seña - ${
                        servicio?.nombre ??
                        "Servicio Aura Glow"
                    }`,
                description: profesionalNombre
                    ? `Reserva ${reserva.codigo} con ${profesionalNombre}`
                    : `Reserva ${reserva.codigo}`,
                quantity: 1,
                currency_id: "ARS",
                unit_price: montoSena,
            },
        ],

        payer: {
            name:
                cliente?.nombre ||
                undefined,
            surname:
                cliente?.apellido ||
                undefined,
            email:
                cliente?.email ||
                undefined,
        },

        external_reference: reserva.id,

        notification_url: notificationUrl,

        back_urls: {
            success:
                `${frontendUrl}/?pago=aprobado`,
            pending:
                `${frontendUrl}/?pago=pendiente`,
            failure:
                `${frontendUrl}/?pago=fallido`,
        },

        auto_return: "approved",

        statement_descriptor: "AURA GLOW",

        expires: true,

        expiration_date_from:
            new Date().toISOString(),

        expiration_date_to:
            vencimiento.toISOString(),

        metadata: {
            reserva_id: reserva.id,
            codigo_reserva:
                reserva.codigo,
        },
    };

    const response = await fetch(
        "https://api.mercadopago.com/checkout/preferences",
        {
            method: "POST",
            headers: {
                Authorization:
                    `Bearer ${accessToken}`,
                "Content-Type":
                    "application/json",
                "X-Idempotency-Key":
                    `reserva-${reserva.id}`,
            },
            body: JSON.stringify(
                preferenceBody,
            ),
        },
    );

    const resultado =
        await response.json();

    if (!response.ok) {
        console.error(
            "Mercado Pago rechazó la preferencia:",
            resultado,
        );

        throw new Error(
            resultado?.message ??
                "Mercado Pago no pudo crear la preferencia.",
        );
    }

    if (
        !resultado?.id ||
        !resultado?.init_point
    ) {
        console.error(
            "Respuesta incompleta de Mercado Pago:",
            resultado,
        );

        throw new Error(
            "Mercado Pago devolvió una respuesta incompleta.",
        );
    }

    return resultado as PreferenciaMercadoPago;
}