export interface CrearPreferenciaRequest {
    reservaId: string;
}

export interface ClienteReserva {
    nombre: string;
    apellido: string;
    email: string | null;
}

export interface ServicioReserva {
    nombre: string;
}

export interface ProfesionalReserva {
    nombre: string;
    apellido: string | null;
}

export interface ReservaParaPago {
    id: string;
    codigo: string;
    estado: string;
    monto_sena: number | string;
    fecha_vencimiento_pago: string | null;
    clientes: ClienteReserva | ClienteReserva[] | null;
    servicios: ServicioReserva | ServicioReserva[] | null;
    profesionales:
        | ProfesionalReserva
        | ProfesionalReserva[]
        | null;
}

export interface PreferenciaMercadoPago {
    id: string;
    init_point: string;
    sandbox_init_point?: string;
}
