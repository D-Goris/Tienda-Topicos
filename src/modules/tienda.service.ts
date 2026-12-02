import 'dotenv/config';
import { Pieza } from "../models/Pieza.ts"
import type {transaccion, tipoTransaccion} from "../models/Transaccion.ts";
import {Historial_transacciones} from "../models/Transaccion.ts";
import { repositoryPiezas } from "../repository/repository.Piezas.ts";

const {
    RUTA_BASE,
    URL_BD
} = process.env

const bd = new repositoryPiezas(URL_BD);
const historial : Historial_transacciones = new Historial_transacciones();

export interface resultado{
    mensaje : string,
    status : number,
    contenido : Object
}

export interface filtrosCatalogo {
    tipo? : string;
    es_chatarra? : boolean 
    precio_max? : number
}

const tiendaservice = {

    //Algun momento debo cambiar esto para devolver fallo al no contactar con algunos de los dos catalogo pero como no podemos conectarnos a chatarreria por ahora lo dejo así.
    obtenerCatalogo : async ( filtros : filtrosCatalogo) : Promise<resultado> => {
        let catalogo : Pieza[] = [];
        let catalogoFabrica : Pieza[] = [];
        let catalogoChatarreria : Pieza[] = [];
        let mensaje_respuesta : string = '';

        try {
            catalogoFabrica = await bd.leerTabla()
        } catch (error) {
            mensaje_respuesta = mensaje_respuesta + " No se pudo recuperar el catalogo de fabrica"
        }

        try{
            const respuesta = await fetch(`${RUTA_BASE}/chatarreria/items`);
            if (respuesta.ok) {
                const json = await respuesta.json();
                if (json && Array.isArray(json.items_chatarra)) {
                    catalogoChatarreria = json.items_chatarra;
                }else{
                    console.error("M2 devolvio un array invalido")
                }
            }
        }catch (error){
            mensaje_respuesta = mensaje_respuesta + " No se pudo recuperar el catalogo de chatarreria"
        }

        catalogo = [...catalogoFabrica , ...catalogoChatarreria]

        if (filtros.tipo !== undefined) {
            catalogo = catalogo.filter(
                (p) => p.tipo.toLowerCase() === filtros.tipo
            );
        }

        if (filtros.es_chatarra !== undefined) {
            catalogo = catalogo.filter(
                (p) => p.es_chatarra === filtros.es_chatarra
            );
        }

        if (filtros.precio_max !== undefined && !isNaN(filtros.precio_max)) {
            catalogo = catalogo.filter(
                (p) => p.precio_final <= filtros.precio_max!
            );
        }

        if(mensaje_respuesta.trim() === "") mensaje_respuesta = "Se ha recuperado el catalogo completos";

        return{
            mensaje : mensaje_respuesta,
            status : 200,
            contenido : {
                items : catalogo,
                total : catalogo.length
            }  
        };
    },

    comprarFabrica : async (jugador_id : string, sku : string, cantidad : number) : Promise<resultado> => {
        let saldo : number = 0;
        let pieza_comprada : Pieza | null;

        try {
            const perfil_jugador = await fetch(`${RUTA_BASE}/jugadores/${jugador_id}/perfil`)

            if(perfil_jugador.ok){
                const body_perfil_jugador = await perfil_jugador.json();

                if (body_perfil_jugador && body_perfil_jugador.saldo && typeof body_perfil_jugador.saldo ==="number" ) {
                    saldo = body_perfil_jugador.saldo;

                }else{
                    return{
                        mensaje : "Garaje devolvio un objeto invalido",
                        status : 500,
                        contenido : {}  
                    }
                }
            }else{
                return{
                        mensaje : "La solicitud de saldo a garaje a fallado",
                        status : 500,
                        contenido : {}  
                    }
            }
        } catch (error) {
            return{
                mensaje : "No se pudo conectar con garaje",
                status : 500,
                contenido : {}  
            }
        }

        try { 
            pieza_comprada = await bd.buscarPorsku(sku);

        } catch (error) {
            return{
                mensaje : "No se pudo conectar con la base de datos",
                status : 500,
                contenido : {}  
            }
        }

        if(!pieza_comprada){
            return{
                mensaje : "No existe esa pieza en la base de datos",
                status : 400,
                contenido : {}  
            }
        }

        if(pieza_comprada.stock_disponible < cantidad){
            return{
                mensaje : "la cantidad ha comprar excede el stock actual",
                status : 400,
                contenido : {}  
            }
        }

        if( (pieza_comprada.precio_final * cantidad ) > saldo ){
            return{
                mensaje : "El saldo del jugador es menor al precio total",
                status : 400,
                contenido : {}  
            }
        }
        
        //PREGUNTAR EN EL FUTURO QUE DATOS DE INTERES TIENE LA PIEZA NUEVA PARA EL PAYLOAD
        const pieza_nueva : Pieza = {...pieza_comprada, stock_disponible: pieza_comprada.stock_disponible - cantidad};

        try {
            await fetch(`${RUTA_BASE}/jugadores/${jugador_id}/saldo`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    monto : pieza_comprada.precio_final * cantidad,
                    concepto : "Compra de pieza proveniente de fabrica", 
                    tipo : 'DEBITO'
                })
            })

            await fetch(`${RUTA_BASE}/jugadores/${jugador_id}/inventario`,{
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    item_payload : pieza_nueva
                })
            })
            

        } catch (error) {
            return{
                mensaje : "fallo en el proceso de compra por parte de la api de garaje",
                status : 500,
                contenido : {}  
            }
        }
        

        if(await bd.modificarPieza(pieza_nueva)){
            
            const id_nuevo = historial.obtenerTranscciones().length + 1;
            const transaccion : transaccion = {
                transaccion_id : id_nuevo,
                jugador_id : jugador_id,
                sku : pieza_nueva.sku,
                tipo : "COMPRA",
                fecha : new Date(),
                monto : pieza_comprada.precio_final * cantidad,
                cantida : cantidad,
                mensaje : "Compra realizada con exito"
            }

            historial.agregarTransaccion(transaccion);


            return{
            mensaje : "Se ha comprado con exito",
            status : 200,
            contenido : {
                transaccion_id : id_nuevo,
                estado : true, 
                saldo : saldo - pieza_comprada.precio_final * cantidad
            }

        };
        }else{
            return{
            mensaje : "fallo en el proceso de compra por parte de la base de datos",
            status : 500,
            contenido : {
            }  
        };
        }
    },

    comprarChatarreria : async (jugador_id : string ,item_chatarra_id : string) : Promise<resultado> => {
        return{
            mensaje : "No ha sido implementado el service solicitado",
            status : 500,
            contenido : {
            }  
        };
    },

    validarCupon : async (cupon_codigo : string, monto_carrito : number) : Promise<resultado> => {
        return{
            mensaje : "No ha sido implementado el service solicitado",
            status : 500,
            contenido : {
            }  
        };
    },

    obtenerHistorial : async (jugador_id : string) : Promise<resultado> => {
        const historialRecuperado : transaccion[] = historial.obtenerTransaccionesJugador(jugador_id);
        let historialFiltrado = [];

        if(historialRecuperado.length === 0){
            return{
                mensaje : "El jugador_id no tiene transacciones hechas",
                status : 400,
                contenido : {}  
            }
        }

        for(const transaccion of historialRecuperado){
            historialFiltrado.push({
                sku :transaccion.sku,
                fecha : transaccion.fecha,
                monto : transaccion.monto
            })
        }

        return{
            mensaje : "Se ha recuperado el historial de trasacciones del jugador con exito",
            status : 200,
            contenido : {
                compras : historialFiltrado
            }  
        };
    },

    crearOfertas : async (sku : string, descuento_pct : number, duracion_hs : number) : Promise<resultado> => {
        return{
            mensaje : "No ha sido implementado el service solicitado",
            status : 500,
            contenido : {
            }  
        };
    },

    reabastecerStock : async (sku : string, unidades_nuevas : number) : Promise<resultado> => {
        try {
            const pieza_vieja : Pieza | null = await bd.buscarPorsku(sku);

            if(!pieza_vieja){
                return{
                    mensaje : "El sku indicado no existe en la base de datos",
                    status : 400,
                    contenido : {}
                }  
            }

            const pieza_nueva : Pieza = {...pieza_vieja, stock_disponible : pieza_vieja.stock_disponible + unidades_nuevas}

            if(await bd.modificarPieza(pieza_nueva)){
                return{
                    mensaje : `El stock ha sido abastecido con ${unidades_nuevas} nuevas unidades`,
                    status : 200,
                    contenido : {}
                }  
            }else{
                return{
                    mensaje : "Error en el proceso de modificación de la base de datos ",
                    status : 500,
                    contenido : {}
                }
            }

        } catch (error) {
            return{
                    mensaje : "No se ha podido conectar a la base de datos",
                    status : 500,
                    contenido : {}
                }
        }
    },

    
    webhook : async (robot_id : string, piezas_embargadas : Pieza[]) : Promise<resultado> => {
        return{
            mensaje : "No ha sido implementado el service solicitado",
            status : 500,
            contenido : {
            }  
        };
    },
    
    destacados: async (limite : number) : Promise<resultado> => {
        return{
            mensaje : "No ha sido implementado el service solicitado",
            status : 500,
            contenido : {
            }  
        };
    },

    devolucion : async (transaccion_id : number, motivo : string) : Promise<resultado>=> {
        const transaccionVieja : transaccion | undefined = historial.obtenerTransaccionPorID(transaccion_id);

        if(!transaccionVieja){
            return{
                mensaje : "El transaccion_id no concuerda con ninguna transaccion realizada",
                status : 400,
                contenido : {}  
            }
        }else{
            try {
                const pieza_vieja : Pieza | null = await bd.buscarPorsku(transaccionVieja.sku);  
                if(!pieza_vieja){
                    return{
                        mensaje : "No existe esa pieza en la base de datos",
                        status : 400,
                        contenido : {}  
                    }
                }
            } catch (error) {
                return{
                    mensaje : "No se pudo conectar con la base de datos",
                    status : 500,
                    contenido : {}  
                }
            }

            let saldo : number = 0;
            try {
                const perfil_jugador = await fetch(`${RUTA_BASE}/jugadores/${transaccionVieja.jugador_id}/perfil`)

                if(perfil_jugador.ok){
                    const body_perfil_jugador = await perfil_jugador.json();

                    if (body_perfil_jugador && body_perfil_jugador.saldo && typeof body_perfil_jugador.saldo ==="number" ) {
                        saldo = body_perfil_jugador.saldo;

                    }else{
                        return{
                            mensaje : "Garaje devolvio un objeto invalido",
                            status : 500,
                            contenido : {}  
                        }
                    }
                }else{
                    return{
                            mensaje : "La solicitud de saldo a garaje a fallado",
                            status : 500,
                            contenido : {}  
                        }
                }
            } catch (error) {
                return{
                    mensaje : "No se pudo conectar con garaje",
                    status : 500,
                    contenido : {}  
                }
            }

            //PREGUNTAR ACERCA DE QUE METODO ME PERMITE QUITAR LA PIEZA DEL INVENTARIO DE GARAJE

            return{
                mensaje : "No ha sido implementado el service solicitado",
                status : 500,
                contenido : {}  
            };
        }
    }
    
}

export default tiendaservice;