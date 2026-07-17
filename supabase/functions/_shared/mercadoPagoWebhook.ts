export interface PagoMercadoPago {
    id: number | string;
    status: string;
    status_detail?: string | null;
    external_reference?: string | null;
    transaction_amount: number;
    currency_id: string;
    date_approved?: string | null;
    date_created?: string | null;
    metadata?: {
        reserva_id?: string;
        codigo_reserva?: string;
        [key: string]: unknown;
    };
    [key: string]: unknown;
}

export async function obtenerPagoMercadoPago(
    paymentId: string,
): Promise<PagoMercadoPago> {
    const accessToken = Deno.env.get("MP_ACCESS_TOKEN");

    if (!accessToken) {
        throw new Error(
            "Falta configurar MP_ACCESS_TOKEN.",
        );
    }

    const response = await fetch(
        `https://api.mercadopago.com/v1/payments/${
            encodeURIComponent(
                paymentId,
            )
        }`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
        },
    );

    const resultado = await response.json();

    if (!response.ok) {
        console.error(
            "No se pudo consultar el pago en Mercado Pago:",
            resultado,
        );

        throw new Error(
            resultado?.message ??
                "No se pudo consultar el pago en Mercado Pago.",
        );
    }

    return resultado as PagoMercadoPago;
}
