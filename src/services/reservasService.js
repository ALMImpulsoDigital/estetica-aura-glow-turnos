import { supabase } from "../lib/supabase";

export async function crearReservaPendiente({
  servicioId,
  profesionalId,
  fecha,
  horaInicio,
  cliente,
  observaciones = "",
}) {
  if (!servicioId || !profesionalId || !fecha || !horaInicio) {
    throw new Error(
      "El servicio, la profesional, la fecha y el horario son obligatorios."
    );
  }

  if (!cliente?.nombre?.trim()) {
    throw new Error("El nombre del cliente es obligatorio.");
  }

  if (!cliente?.apellido?.trim()) {
    throw new Error("El apellido del cliente es obligatorio.");
  }

  if (!cliente?.telefono?.trim()) {
    throw new Error("El teléfono del cliente es obligatorio.");
  }

  const { data, error } = await supabase.rpc(
    "crear_reserva_pendiente",
    {
      p_servicio_id: servicioId,
      p_profesional_id: profesionalId,
      p_fecha: fecha,
      p_hora_inicio: horaInicio,
      p_cliente_nombre: cliente.nombre.trim(),
      p_cliente_apellido: cliente.apellido.trim(),
      p_cliente_telefono: cliente.telefono.trim(),
      p_cliente_email: cliente.email?.trim() || null,
      p_observaciones: observaciones.trim() || null,
    }
  );

  if (error) {
    console.error("Error al crear la reserva:", error);

    throw new Error(
      error.message || "No se pudo crear la reserva."
    );
  }

  const reserva = data?.[0];

  if (!reserva) {
    throw new Error("La reserva no devolvió información.");
  }

  return reserva;
}

export async function crearPreferenciaReserva(reservaId) {
  if (!reservaId) {
    throw new Error(
      "El identificador de la reserva es obligatorio."
    );
  }

  const { data, error } = await supabase.functions.invoke(
    "crear-preferencia-reserva",
    {
      body: {
        reservaId,
      },
    }
  );

  if (error) {
    console.error(
      "Error al crear la preferencia de Mercado Pago:",
      error
    );

    throw new Error(
      error.message ||
        "No se pudo iniciar el pago con Mercado Pago."
    );
  }

  if (data?.error) {
    console.error(
      "La Edge Function devolvió un error:",
      data
    );

    throw new Error(
      data.error ||
        "No se pudo iniciar el pago con Mercado Pago."
    );
  }

  const urlPago =
    data?.sandboxInitPoint || data?.initPoint;

  if (!urlPago) {
    console.error(
      "La función no devolvió una URL de pago:",
      data
    );

    throw new Error(
      "Mercado Pago no devolvió una URL de pago."
    );
  }

  return {
    ...data,
    urlPago,
  };
}

export async function crearReservaEIniciarPago({
  servicioId,
  profesionalId,
  fecha,
  horaInicio,
  cliente,
  observaciones = "",
}) {
  const reserva = await crearReservaPendiente({
    servicioId,
    profesionalId,
    fecha,
    horaInicio,
    cliente,
    observaciones,
  });

  const preferencia = await crearPreferenciaReserva(
    reserva.reserva_id
  );

  return {
    reserva,
    preferencia,
    urlPago: preferencia.urlPago,
  };
}