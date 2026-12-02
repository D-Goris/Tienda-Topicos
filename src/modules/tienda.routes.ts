import {Router} from 'express';
import tiendaController from './tienda.controller.ts'

const tiendaRouter : Router = Router();

//método 01
tiendaRouter.get('/catalogo', tiendaController.obtenerCatalogo);

//método 02
tiendaRouter.get('/comprar-fabrica',tiendaController.comprarFabrica);

//método 03
tiendaRouter.get('/comprar-chatarra',tiendaController.comprarChatarreria);

//método 04
tiendaRouter.get('/cupones/validar',tiendaController.validarCupon);

//método 05
tiendaRouter.get('/historial/:jugador_id',tiendaController.obtenerHistorial);

//método 06
tiendaRouter.get('/ofertas/crear',tiendaController.crearOfertas);

//método 07
tiendaRouter.get('/ofertas/crear',tiendaController.reabastecerStock);

//método 08
tiendaRouter.get('/stock/actualizar',tiendaController.webhook);

//método 09
tiendaRouter.get('/destacados',tiendaController.destacados);

//método 10
tiendaRouter.get('/devolucion',tiendaController.devolucion);

export default tiendaRouter;
