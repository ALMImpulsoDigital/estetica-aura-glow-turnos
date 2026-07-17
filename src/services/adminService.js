import { supabase } from "../lib/supabase";

function lanzarError(error, mensaje) {
  if (error) {
    console.error(mensaje, error);
    throw new Error(error.message || mensaje);
  }
}

/* =========================================================
   DASHBOARD
========================================================= */

export async function obtenerResumenDashboard() {
  const hoy = new Date().toISOString().slice(0, 10);

  const [
    reservasHoyRespuesta,
    pendientesRespuesta,
    pagosRespuesta,
  ] = await Promise.all([
    supabase
      .from("reservas")
      .select(`
        id,
        codigo,
        fecha,
        hora_inicio,
        estado,
        fecha_hora_inicio,
        clientes (
          nombre,
          apellido
        ),
        servicios (
          nombre
        ),
        profesionales (
          nombre,
          apellido
        )
      `)
      .eq("fecha", hoy)
      .order("hora_inicio"),

    supabase
      .from("reservas")
      .select("id", { count: "exact", head: true })
      .eq("estado", "pendiente_pago"),

    supabase
      .from("pagos")
      .select("monto")
      .eq("estado", "aprobado")
      .gte("fecha_aprobacion", `${hoy}T00:00:00`)
      .lt("fecha_aprobacion", `${hoy}T23:59:59.999`),
  ]);

  lanzarError(
    reservasHoyRespuesta.error,
    "No se pudieron obtener los turnos de hoy."
  );

  lanzarError(
    pendientesRespuesta.error,
    "No se pudieron obtener las reservas pendientes."
  );

  lanzarError(
    pagosRespuesta.error,
    "No se pudieron obtener los pagos de hoy."
  );

  const pagosHoy = (pagosRespuesta.data ?? []).reduce(
    (total, pago) => total + Number(pago.monto || 0),
    0
  );

  return {
    reservasHoy: reservasHoyRespuesta.data ?? [],
    pendientesPago: pendientesRespuesta.count ?? 0,
    pagosHoy,
  };
}

/* =========================================================
   RESERVAS Y AGENDA
========================================================= */

export async function obtenerReservas({
  fechaDesde,
  fechaHasta,
  estado,
  profesionalId,
} = {}) {
  let consulta = supabase
    .from("reservas")
    .select(`
      id,
      codigo,
      fecha,
      hora_inicio,
      hora_fin,
      fecha_hora_inicio,
      fecha_hora_fin,
      precio_total,
      porcentaje_sena,
      monto_sena,
      saldo_pendiente,
      estado,
      observaciones_cliente,
      observaciones_internas,
      origen,
      cancelled_at,
      motivo_cancelacion,
      clientes (
        id,
        nombre,
        apellido,
        telefono,
        email
      ),
      servicios (
        id,
        nombre
      ),
      profesionales (
        id,
        nombre,
        apellido,
        color_agenda
      )
    `)
    .order("fecha_hora_inicio", { ascending: true });

  if (fechaDesde) {
    consulta = consulta.gte("fecha", fechaDesde);
  }

  if (fechaHasta) {
    consulta = consulta.lte("fecha", fechaHasta);
  }

  if (estado) {
    consulta = consulta.eq("estado", estado);
  }

  if (profesionalId) {
    consulta = consulta.eq("profesional_id", profesionalId);
  }

  const { data, error } = await consulta;

  lanzarError(error, "No se pudieron obtener las reservas.");

  return data ?? [];
}

export async function actualizarReserva(
  reservaId,
  {
    estado,
    observacionesInternas,
    motivoCancelacion,
  }
) {
  const cambios = {
    observaciones_internas:
      observacionesInternas?.trim() || null,
  };

  if (estado) {
    cambios.estado = estado;
  }

  if (estado === "cancelada") {
    cambios.cancelled_at = new Date().toISOString();
    cambios.motivo_cancelacion =
      motivoCancelacion?.trim() || null;
  } else {
    cambios.cancelled_at = null;
    cambios.motivo_cancelacion = null;
  }

  const { data, error } = await supabase
    .from("reservas")
    .update(cambios)
    .eq("id", reservaId)
    .select()
    .single();

  lanzarError(error, "No se pudo actualizar la reserva.");

  return data;
}

/* =========================================================
   CATEGORÍAS
========================================================= */

export async function obtenerCategoriasAdmin() {
  const { data, error } = await supabase
    .from("categorias")
    .select("*")
    .order("orden")
    .order("nombre");

  lanzarError(error, "No se pudieron obtener las categorías.");

  return data ?? [];
}

export async function guardarCategoria(categoria) {
  const datos = {
    nombre: categoria.nombre.trim(),
    slug: categoria.slug.trim(),
    descripcion: categoria.descripcion?.trim() || null,
    imagen_url: categoria.imagen_url?.trim() || null,
    orden: Number(categoria.orden || 0),
    activa: Boolean(categoria.activa),
  };

  const consulta = categoria.id
    ? supabase
        .from("categorias")
        .update(datos)
        .eq("id", categoria.id)
    : supabase.from("categorias").insert(datos);

  const { data, error } = await consulta
    .select()
    .single();

  lanzarError(error, "No se pudo guardar la categoría.");

  return data;
}

export async function cambiarEstadoCategoria(id, activa) {
  const { error } = await supabase
    .from("categorias")
    .update({ activa })
    .eq("id", id);

  lanzarError(
    error,
    "No se pudo cambiar el estado de la categoría."
  );
}

/* =========================================================
   SERVICIOS
========================================================= */

export async function obtenerServiciosAdmin() {
  const { data, error } = await supabase
    .from("servicios")
    .select(`
      *,
      categorias (
        id,
        nombre
      )
    `)
    .order("nombre");

  lanzarError(error, "No se pudieron obtener los servicios.");

  return data ?? [];
}

export async function guardarServicio(servicio) {
  const datos = {
    categoria_id: servicio.categoria_id,
    nombre: servicio.nombre.trim(),
    slug: servicio.slug.trim(),
    descripcion_corta:
      servicio.descripcion_corta?.trim() || null,
    descripcion: servicio.descripcion?.trim() || null,
    duracion_minutos: Number(servicio.duracion_minutos),
    precio_base: Number(servicio.precio_base),
    porcentaje_sena: Number(servicio.porcentaje_sena),
    tiempo_preparacion_minutos: Number(
      servicio.tiempo_preparacion_minutos || 0
    ),
    tiempo_posterior_minutos: Number(
      servicio.tiempo_posterior_minutos || 0
    ),
    imagen_url: servicio.imagen_url?.trim() || null,
    activo: Boolean(servicio.activo),
  };

  const consulta = servicio.id
    ? supabase
        .from("servicios")
        .update(datos)
        .eq("id", servicio.id)
    : supabase.from("servicios").insert(datos);

  const { data, error } = await consulta
    .select()
    .single();

  lanzarError(error, "No se pudo guardar el servicio.");

  return data;
}

export async function cambiarEstadoServicio(id, activo) {
  const { error } = await supabase
    .from("servicios")
    .update({ activo })
    .eq("id", id);

  lanzarError(
    error,
    "No se pudo cambiar el estado del servicio."
  );
}

/* =========================================================
   PROFESIONALES
========================================================= */

export async function obtenerProfesionalesAdmin() {
  const { data, error } = await supabase
    .from("profesionales")
    .select("*")
    .order("nombre")
    .order("apellido");

  lanzarError(
    error,
    "No se pudieron obtener las profesionales."
  );

  return data ?? [];
}

export async function guardarProfesional(profesional) {
  const datos = {
    nombre: profesional.nombre.trim(),
    apellido: profesional.apellido?.trim() || null,
    descripcion: profesional.descripcion?.trim() || null,
    foto_url: profesional.foto_url?.trim() || null,
    color_agenda:
      profesional.color_agenda?.trim() || null,
    activo: Boolean(profesional.activo),
  };

  const consulta = profesional.id
    ? supabase
        .from("profesionales")
        .update(datos)
        .eq("id", profesional.id)
    : supabase.from("profesionales").insert(datos);

  const { data, error } = await consulta
    .select()
    .single();

  lanzarError(error, "No se pudo guardar la profesional.");

  return data;
}

export async function cambiarEstadoProfesional(
  id,
  activo
) {
  const { error } = await supabase
    .from("profesionales")
    .update({ activo })
    .eq("id", id);

  lanzarError(
    error,
    "No se pudo cambiar el estado de la profesional."
  );
}

/* =========================================================
   CLIENTES
========================================================= */

export async function obtenerClientesAdmin() {
  const { data, error } = await supabase
    .from("clientes")
    .select(`
      *,
      reservas (
        id,
        fecha,
        estado,
        precio_total
      )
    `)
    .order("apellido")
    .order("nombre");

  lanzarError(error, "No se pudieron obtener los clientes.");

  return data ?? [];
}

export async function actualizarCliente(cliente) {
  const { data, error } = await supabase
    .from("clientes")
    .update({
      nombre: cliente.nombre.trim(),
      apellido: cliente.apellido.trim(),
      email: cliente.email?.trim() || null,
      telefono: cliente.telefono.trim(),
      notas_internas:
        cliente.notas_internas?.trim() || null,
    })
    .eq("id", cliente.id)
    .select()
    .single();

  lanzarError(error, "No se pudo actualizar el cliente.");

  return data;
}

/* =========================================================
   PAGOS
========================================================= */

export async function obtenerPagosAdmin() {
  const { data, error } = await supabase
    .from("pagos")
    .select(`
      id,
      reserva_id,
      proveedor,
      tipo,
      monto,
      estado,
      mercado_pago_payment_id,
      mercado_pago_preference_id,
      detalle_estado,
      fecha_aprobacion,
      created_at,
      reservas (
        codigo,
        fecha,
        hora_inicio,
        clientes (
          nombre,
          apellido
        ),
        servicios (
          nombre
        )
      )
    `)
    .order("created_at", { ascending: false });

  lanzarError(error, "No se pudieron obtener los pagos.");

  return data ?? [];
}

/* =========================================================
   SERVICIOS ASIGNADOS A PROFESIONALES
========================================================= */

export async function obtenerServiciosProfesional(
  profesionalId
) {
  const { data, error } = await supabase
    .from("profesional_servicios")
    .select(`
      id,
      profesional_id,
      servicio_id,
      precio_personalizado,
      duracion_personalizada_minutos,
      activo,
      servicios (
        id,
        nombre,
        precio_base,
        duracion_minutos,
        activo
      )
    `)
    .eq("profesional_id", profesionalId)
    .order("created_at");

  lanzarError(
    error,
    "No se pudieron obtener los servicios de la profesional."
  );

  return data ?? [];
}

export async function guardarServicioProfesional(
  relacion
) {
  const datos = {
    profesional_id: relacion.profesional_id,
    servicio_id: relacion.servicio_id,
    precio_personalizado:
      relacion.precio_personalizado === "" ||
      relacion.precio_personalizado === null ||
      relacion.precio_personalizado === undefined
        ? null
        : Number(relacion.precio_personalizado),
    duracion_personalizada_minutos:
      relacion.duracion_personalizada_minutos === "" ||
      relacion.duracion_personalizada_minutos === null ||
      relacion.duracion_personalizada_minutos === undefined
        ? null
        : Number(
            relacion.duracion_personalizada_minutos
          ),
    activo: Boolean(relacion.activo),
  };

  const consulta = relacion.id
    ? supabase
        .from("profesional_servicios")
        .update(datos)
        .eq("id", relacion.id)
    : supabase
        .from("profesional_servicios")
        .insert(datos);

  const { data, error } = await consulta
    .select()
    .single();

  lanzarError(
    error,
    "No se pudo guardar el servicio de la profesional."
  );

  return data;
}

export async function cambiarEstadoServicioProfesional(
  id,
  activo
) {
  const { error } = await supabase
    .from("profesional_servicios")
    .update({ activo })
    .eq("id", id);

  lanzarError(
    error,
    "No se pudo cambiar el estado del servicio asignado."
  );
}

/* =========================================================
   HORARIOS DE PROFESIONALES
========================================================= */

export async function obtenerHorariosProfesional(
  profesionalId
) {
  const { data, error } = await supabase
    .from("horarios_profesional")
    .select(`
      id,
      profesional_id,
      dia_semana,
      hora_desde,
      hora_hasta,
      activo
    `)
    .eq("profesional_id", profesionalId)
    .order("dia_semana")
    .order("hora_desde");

  lanzarError(
    error,
    "No se pudieron obtener los horarios de la profesional."
  );

  return data ?? [];
}

export async function guardarHorarioProfesional(
  horario
) {
  const datos = {
    profesional_id: horario.profesional_id,
    dia_semana: Number(horario.dia_semana),
    hora_desde: horario.hora_desde,
    hora_hasta: horario.hora_hasta,
    activo: Boolean(horario.activo),
  };

  const consulta = horario.id
    ? supabase
        .from("horarios_profesional")
        .update(datos)
        .eq("id", horario.id)
    : supabase
        .from("horarios_profesional")
        .insert(datos);

  const { data, error } = await consulta
    .select()
    .single();

  lanzarError(
    error,
    "No se pudo guardar el horario."
  );

  return data;
}

export async function eliminarHorarioProfesional(
  horarioId
) {
  const { error } = await supabase
    .from("horarios_profesional")
    .delete()
    .eq("id", horarioId);

  lanzarError(
    error,
    "No se pudo eliminar el horario."
  );
}

/* =========================================================
   BLOQUEOS DE AGENDA
========================================================= */

export async function obtenerBloqueosAgenda({
  fechaDesde,
  fechaHasta,
} = {}) {
  let consulta = supabase
    .from("bloqueos_agenda")
    .select(`
      id,
      profesional_id,
      fecha_hora_desde,
      fecha_hora_hasta,
      tipo,
      motivo,
      activo,
      profesionales (
        id,
        nombre,
        apellido
      )
    `)
    .order("fecha_hora_desde", { ascending: true });

  if (fechaDesde) {
    consulta = consulta.gte(
      "fecha_hora_hasta",
      fechaDesde
    );
  }

  if (fechaHasta) {
    consulta = consulta.lte(
      "fecha_hora_desde",
      fechaHasta
    );
  }

  const { data, error } = await consulta;

  lanzarError(
    error,
    "No se pudieron obtener los bloqueos de agenda."
  );

  return data ?? [];
}

export async function guardarBloqueoAgenda(bloqueo) {
  const datos = {
    profesional_id:
      bloqueo.profesional_id || null,
    fecha_hora_desde:
      bloqueo.fecha_hora_desde,
    fecha_hora_hasta:
      bloqueo.fecha_hora_hasta,
    tipo: bloqueo.tipo.trim() || "otro",
    motivo: bloqueo.motivo?.trim() || null,
    activo: Boolean(bloqueo.activo),
  };

  const consulta = bloqueo.id
    ? supabase
        .from("bloqueos_agenda")
        .update(datos)
        .eq("id", bloqueo.id)
    : supabase
        .from("bloqueos_agenda")
        .insert(datos);

  const { data, error } = await consulta
    .select()
    .single();

  lanzarError(
    error,
    "No se pudo guardar el bloqueo de agenda."
  );

  return data;
}

export async function cambiarEstadoBloqueoAgenda(
  bloqueoId,
  activo
) {
  const { error } = await supabase
    .from("bloqueos_agenda")
    .update({ activo })
    .eq("id", bloqueoId);

  lanzarError(
    error,
    "No se pudo cambiar el estado del bloqueo."
  );
}

export async function eliminarBloqueoAgenda(
  bloqueoId
) {
  const { error } = await supabase
    .from("bloqueos_agenda")
    .delete()
    .eq("id", bloqueoId);

  lanzarError(
    error,
    "No se pudo eliminar el bloqueo de agenda."
  );
}