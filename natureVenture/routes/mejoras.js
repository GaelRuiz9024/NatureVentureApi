import express from 'express'
import{middleware} from '../middleware/jwt.middleware.js'

import { getMejorasActivas,insertarMejoraActiva,finalizarMejoraActiva } from '../controllers/mejoras.controller.js'
const router = express.Router()

router.get('/:usuario_id',middleware, getMejorasActivas);
// Insertar nueva mejora
router.post('/insertar', middleware ,insertarMejoraActiva);

router.post('/desactivar', middleware ,finalizarMejoraActiva);


export default router;

