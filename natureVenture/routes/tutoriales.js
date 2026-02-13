import express from 'express'
import{middleware} from '../middleware/jwt.middleware.js'

import { getPasosPorUsuario,actualizarPasosPorUsuario} from '../controllers/tutoriales.controller.js'
const router = express.Router()

router.get('/:usuario_id',middleware, getPasosPorUsuario);
// Insertar nueva mejora
router.put('/actualizar/:usuario_id', middleware ,actualizarPasosPorUsuario);


export default router;

