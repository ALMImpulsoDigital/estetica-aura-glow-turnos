import { supabase } from "../lib/supabase";

function normalizarHora(valor) {
  if (!valor) {
    return "";
  }

  return String(valor).slice(0, 5);
}

export async function obtenerHorariosDisponibles({
  servicioId,
  profesionalId,
  fecha,
}) {
  if (!servicioId || !profesionalId || !fecha) {
    return [];
  }

  const { data, error } = await supabase.rpc(
    "obtener_horarios_disponibles",
    {
      p_servicio_id: servicioId,
      p_profesional_id: profesionalId,
      p_fecha: fecha,
    }
  );

  if (error) {
    console.error("Error al obtener horarios disponibles:", error);

    throw new Error(
      error.message || "No se pudieron consultar los horarios disponibles."
    );
  }

  return (data ?? [])
    .map((registro) => {
      if (typeof registro === "string") {
        return normalizarHora(registro);
      }

      return normalizarHora(
        registro.hora_inicio ??
          registro.horario ??
          registro.hora ??
          registro
      );
    })
    .filter(Boolean);
}