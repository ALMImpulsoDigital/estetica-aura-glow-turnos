import { supabase } from "../lib/supabase";

export async function obtenerCategorias() {
  const { data, error } = await supabase
    .from("categorias")
    .select("id, nombre")
    .eq("activa", true)
    .order("nombre", { ascending: true });

  if (error) {
    console.error("Error al obtener categorías:", error);
    throw new Error("No se pudieron cargar las categorías.");
  }

  return data ?? [];
}

export async function obtenerServiciosPorCategoria(categoriaId) {
  if (!categoriaId) {
    return [];
  }

  const { data, error } = await supabase
    .from("servicios")
    .select(`
      id,
      nombre,
      slug,
      duracion_minutos,
      precio_base,
      porcentaje_sena,
      categoria_id
    `)
    .eq("categoria_id", categoriaId)
    .eq("activo", true)
    .order("nombre", { ascending: true });

  if (error) {
    console.error("Error al obtener servicios:", error);
    throw new Error("No se pudieron cargar los servicios.");
  }

  return data ?? [];
}

export async function obtenerTodosLosServicios() {
  const { data, error } = await supabase
    .from("servicios")
    .select(`
      id,
      nombre,
      slug,
      duracion_minutos,
      precio_base,
      porcentaje_sena,
      categoria_id,
      categorias!inner (
        id,
        nombre,
        activa
      )
    `)
    .eq("activo", true)
    .eq("categorias.activa", true)
    .order("nombre", { ascending: true });

  if (error) {
    console.error("Error al obtener los servicios:", error);
    throw new Error("No se pudieron cargar los servicios.");
  }

  return data ?? [];
}

export async function obtenerProfesionalesPorServicio(servicioId) {
  if (!servicioId) {
    return [];
  }

  const { data, error } = await supabase
    .from("profesional_servicios")
    .select(`
      profesional_id,
      precio_personalizado,
      duracion_personalizada_minutos,
      profesionales!inner (
        id,
        nombre,
        apellido,
        activo
      )
    `)
    .eq("servicio_id", servicioId)
    .eq("activo", true)
    .eq("profesionales.activo", true);

  if (error) {
    console.error("Error al obtener profesionales:", error);
    throw new Error("No se pudieron cargar las profesionales.");
  }

  return (data ?? []).map((relacion) => ({
    id: relacion.profesionales.id,
    nombre: relacion.profesionales.nombre,
    apellido: relacion.profesionales.apellido,
    precioPersonalizado: relacion.precio_personalizado,
    duracionPersonalizadaMinutos:
      relacion.duracion_personalizada_minutos,
  }));
}