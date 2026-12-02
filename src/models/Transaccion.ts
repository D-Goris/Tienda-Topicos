export type tipoTransaccion = "COMPRA" | "DEVOLUCION"

export interface transaccion{
    transaccion_id : number,
    jugador_id : string,
    sku : string,
    tipo : tipoTransaccion,
    fecha : Date,
    monto : number,
    cantida : number
    mensaje : string
}

export class Historial_transacciones{
    private readonly historial : transaccion[] = []

    agregarTransaccion(transaccionNueva : transaccion) : void{
        this.historial.push(transaccionNueva)
    }

    obtenerTranscciones() : transaccion[]{
        return this.historial
    }

    obtenerTransaccionesJugador(jugador_id :string) : transaccion[]{
        return this.historial.filter((h)=> h.jugador_id === jugador_id )
    }
        
    obtenerTransaccionPorID(transaccion_id: number): transaccion | undefined {
        return this.historial.find((h) => h.transaccion_id === transaccion_id);
    }

}