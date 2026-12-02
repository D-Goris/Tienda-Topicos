import type { Request, Response } from 'express';
import tiendaservice from './tienda.service.ts';
import type {filtrosCatalogo} from './tienda.service.ts'

const tiendaController = {
   
    obtenerCatalogo : async (req: Request, res: Response) => {

        try{
            const {tipo, es_chatarra, precio_max} = req.query;
            const filtros : filtrosCatalogo = {};

            if (tipo !== undefined) {
                if (typeof tipo === 'string' && (tipo.toLowerCase() === 'chasis' || tipo.toLowerCase() === 'arma' || tipo.toLowerCase() === 'escudo' || tipo.toLowerCase() === 'motor')) {
                    filtros.tipo = tipo.toLowerCase();

                } else {
                    return res.status(400).json({
                        error: "Un tipo solo puede ser 'chasis' | 'arma' | 'escudo' | 'motor'"
                    });
                }
            }

            if (es_chatarra !== undefined) {
                if (typeof es_chatarra === 'string' && (es_chatarra.toLowerCase() === 'true' || es_chatarra.toLowerCase() === 'false')) {
                    filtros.es_chatarra = es_chatarra.toLowerCase() === 'true';

                } else {
                    return res.status(400).json({
                        error: "El es_chatarra solo acepta valores booleanos 'true' o 'false'"
                    });
                }
            }

            if (precio_max !== undefined) {
                const precioNum = Number(precio_max);
                if (typeof precio_max === 'string' && precio_max.trim() !== '' && !isNaN(precioNum) && precioNum > 0) {
                    filtros.precio_max = precioNum;

                } else {
                    return res.status(400).json({
                        error: "El precio debe de ser un número positivo"
                    });
                }
            }

            const resultado = await tiendaservice.obtenerCatalogo(filtros)

            
            if(resultado.status === 500){
                return res.status(500).json({ 
                    error: resultado.mensaje 
                });
            }

            if(resultado.status === 400){
                return res.status(400).json({ 
                    error: resultado.mensaje
                });
            }

            if(resultado.status === 200){
                return res.status(200).json(resultado.contenido);
            }
            
        } catch (error){
            return res.status(500).json({ 
                error: 'Error interno al consultar el catálogo unificado.' 
            });
        }
        
    },

    comprarFabrica : async (req: Request, res: Response) =>{
        try {
            const {jugador_id, sku, cantidad} = req.body || {};

            if (typeof jugador_id !== 'string' || jugador_id.trim() === '') {
                return res.status(400).json({
                    error: "El jugador_id es obligatorio y debe ser una cadena de texto no nula"
                });
            }

            const regex : RegExp = /^SKU-[a-zA-Z0-9]{1,5}-\d{2}$/;
            if (typeof sku !== 'string' || !regex.test(sku.trim().toUpperCase())) {
                return res.status(400).json({
                    error: "El sku es obligatorio y debe tener el formato válido (ej. SKU-ARM-01)"
                });
            }
 
            if(typeof cantidad !== 'number' || !Number.isInteger(cantidad) || cantidad <= 0){
                return res.status(400).json({
                    error: "La cantidad debe de ser un número positivo"
                });
            }

            const resultado = await tiendaservice.comprarFabrica(jugador_id, sku, cantidad);
            
            if(resultado.status === 500){
                return res.status(500).json({ 
                    error: resultado.mensaje 
                });
            }

            if(resultado.status === 400){
                return res.status(400).json({ 
                    error: resultado.mensaje
                });
            }

            if(resultado.status === 200){
                return res.status(200).json(resultado.contenido);
            }

        } catch (error) {
            return res.status(500).json({ 
                error: 'Error interno al comprar un objeto de fabrica' 
            });
        }
        
    },
    
    comprarChatarreria : async (req: Request, res: Response) =>{
        try {
            const {jugador_id, item_chatarra_id} = req.body || {};

            if (typeof jugador_id !== 'string' || jugador_id.trim() === '') {
                return res.status(400).json({
                    error: "El jugador_id es obligatorio y debe ser una cadena de texto no nula"
                });
            }

            if (typeof item_chatarra_id !== 'string' || item_chatarra_id.trim() === '') {
                return res.status(400).json({
                    error: "El item_chatarra_id es obligatorio y debe ser una cadena de texto no nula"
                });
            }

            const resultado = await tiendaservice.comprarChatarreria(jugador_id ,item_chatarra_id);
            
            if(resultado.status === 500){
                return res.status(500).json({ 
                    error: resultado.mensaje 
                });
            }

            if(resultado.status === 400){
                return res.status(400).json({ 
                    error: resultado.mensaje
                });
            }

            if(resultado.status === 200){
                return res.status(200).json(resultado.contenido);
            }

        } catch (error) {
            return res.status(500).json({ 
                error: 'Error interno al comprar un objeto de Chatarerria' 
            });
        }
    },

    validarCupon : async (req: Request, res: Response) =>{
        try{
        const {cupon_codigo, monto_carrito} = req.body || {};

            if(typeof cupon_codigo !== 'string' || cupon_codigo.trim() == ""){
                return res.status(400).json({
                    error: "El cupon_codigo debe ser una cadena de texto no nula"
                });
            }
            
            if(typeof monto_carrito !== 'number' || !Number.isInteger(monto_carrito) || monto_carrito <= 0){
                return res.status(400).json({
                    error: "El monto_carrito debe de ser un número positivo"
                });
            }

            const resultado = await tiendaservice.validarCupon(cupon_codigo, monto_carrito);
            
            if(resultado.status === 500){
                return res.status(500).json({ 
                    error: resultado.mensaje 
                });
            }

            if(resultado.status === 400){
                return res.status(400).json({ 
                    error: resultado.mensaje
                });
            }

            if(resultado.status === 200){
                return res.status(200).json(resultado.contenido);
            }

        } catch (error) {
            return res.status(500).json({ 
                error: 'Error interno al validar un Cupon' 
            });
        }
    },

    obtenerHistorial : async (req: Request, res: Response) =>{
        try{
            const {jugador_id} = req.params;

            if (typeof jugador_id !== 'string' || jugador_id.trim() === '') {
                    return res.status(400).json({
                        error: "El jugador_id es obligatorio y debe ser una cadena de texto no nula"
                    });
            }

            const resultado = await tiendaservice.obtenerHistorial(jugador_id);
            
            if(resultado.status === 500){
                    return res.status(500).json({ 
                    error: resultado.mensaje 
                });
            }

            if(resultado.status === 400){
                    return res.status(400).json({ 
                    error: resultado.mensaje
                });
            }

            if(resultado.status === 200){
                return res.status(200).json(resultado.contenido);
            }

        } catch (error) {
            return res.status(500).json({ 
                error: 'Error interno al comprar un objeto de Chatarerria' 
            });
        }
    },

    crearOfertas : async (req: Request, res: Response) =>{
        try{
            const {sku, descuento_pct, duracion_hs} = req.body || {};

            const regex : RegExp = /^SKU-[a-zA-Z0-9]{1,5}-\d{2}$/;
            if (typeof sku !== 'string' || !regex.test(sku.trim().toUpperCase())) {
                return res.status(400).json({
                    error: "El sku es obligatorio y debe tener el formato válido (ej. SKU-ARM-01)"
                });
            }
    
            if(typeof descuento_pct !== 'number' || !Number.isInteger(descuento_pct) || descuento_pct <= 0){
                return res.status(400).json({
                    error: "El descuento debe de ser un número positivo"
                });
            }    

            if(typeof duracion_hs !== 'number' || !Number.isInteger(duracion_hs) || duracion_hs <= 0){
                return res.status(400).json({
                    error: "La duración debe de ser un número positivo"
                });
            }   

            const resultado = await tiendaservice.crearOfertas(sku,descuento_pct,duracion_hs);
            
            if(resultado.status === 500){
                return res.status(500).json({ 
                    error: resultado.mensaje 
                });
            }

            if(resultado.status === 400){
                return res.status(400).json({ 
                    error: resultado.mensaje
                });
            }

            if(resultado.status === 200){
                return res.status(200).json(resultado.contenido);
            }

        } catch (error) {
            return res.status(500).json({ 
                error: 'Error interno al comprar un objeto de Chatarerria' 
            });
        }
    },

    reabastecerStock : async (req: Request, res: Response) =>{
        try{
            const {sku, unidades_nuevas} = req.body || {};

            const regex : RegExp = /^SKU-[a-zA-Z0-9]{1,5}-\d{2}$/;
            if (typeof sku !== 'string' || !regex.test(sku.trim().toUpperCase())) {
                return res.status(400).json({
                    error: "El sku es obligatorio y debe tener el formato válido (ej. SKU-ARM-01)"
                });
            }

            if(typeof unidades_nuevas !== 'number' || !Number.isInteger(unidades_nuevas) || unidades_nuevas <= 0){
                return res.status(400).json({
                    error: "La unidades nuevas deben de ser un número entero positivo"
                });
            } 

            const resultado = await tiendaservice.reabastecerStock(sku,unidades_nuevas);
            
            if(resultado.status === 500){
                return res.status(500).json({ 
                    error: resultado.mensaje 
                });
            }

            if(resultado.status === 400){
                return res.status(400).json({ 
                    error: resultado.mensaje
                });
            }

            if(resultado.status === 200){
                return res.status(200).json(resultado.contenido);
            }

        } catch (error) {
            return res.status(500).json({ 
                error: 'Error interno al rebastecer el stock' 
            });
        }
    },

    webhook : async (req: Request, res: Response) =>{
        try{
            const {robot_id, piezas_embargadas} = req.body || {};

            if (typeof robot_id !== 'string' || robot_id.trim() === '') {
                    return res.status(400).json({
                        error: "El robot_id es obligatorio y debe ser una cadena de texto no nula"
                    });
            }

            //Validación para piezas aun no esta implementada

            const resultado = await tiendaservice.webhook(robot_id,piezas_embargadas);
            
            if(resultado.status === 500){
                return res.status(500).json({ 
                    error: resultado.mensaje 
                });
            }

            if(resultado.status === 400){
                return res.status(400).json({ 
                    error: resultado.mensaje
                });
            }

            if(resultado.status === 200){
                return res.status(200).json(resultado.contenido);
            }

        } catch (error) {
            return res.status(500).json({ 
                error: 'Error interno del servicio webhook' 
            });
        }
    },

    destacados: async (req: Request, res: Response) =>{
        try{
            const {limite} = req.query;
            
            let paramLimite : number = 0;
            if (limite !== undefined) {
                    const limiteNum = Number(limite);
                    if (typeof limite === 'string' && limite.trim() !== '' && !isNaN(limiteNum) && limiteNum > 0) {
                        paramLimite = limiteNum;
                    } else {
                        return res.status(400).json({
                            error: "El precio debe de ser un número positivo"
                        });
                    }
                }

            const resultado = await tiendaservice.destacados(paramLimite);
            
            if(resultado.status === 500){
                    return res.status(500).json({ 
                    error: resultado.mensaje 
                });
            }

            if(resultado.status === 400){
                    return res.status(400).json({ 
                    error: resultado.mensaje
                });
            }

            if(resultado.status === 200){
                return res.status(200).json(resultado.contenido);
            }

        } catch (error) {
            return res.status(500).json({ 
                error: 'Error interno al devolver un objeto de destacados' 
            });
        }
    },

    devolucion : async (req: Request, res: Response) =>{
        try{
            const {transaccion_id, motivo} = req.body || {};

            if(typeof transaccion_id !== 'number' || !Number.isInteger(transaccion_id) || transaccion_id < 0){
                return res.status(400).json({
                    error: "La transaccion_id debe de ser un número entero positivo"
                });
            } 

            if (typeof motivo !== 'string' || motivo.trim() === '') {
                    return res.status(400).json({
                        error: "El motivo es obligatorio y debe ser una cadena de texto no nula"
                    });
            }

            const resultado = await tiendaservice.devolucion(transaccion_id,motivo);
            
            if(resultado.status === 500){
                return res.status(500).json({ 
                    error: resultado.mensaje 
                });
            }

            if(resultado.status === 400){
                return res.status(400).json({ 
                    error: resultado.mensaje
                });
            }

            if(resultado.status === 200){
                return res.status(200).json(resultado.contenido);
            }

        } catch (error) {
            return res.status(500).json({ 
                error: 'Error interno al devolver un objeto' 
            });
        }
    }
    
}

export default tiendaController;