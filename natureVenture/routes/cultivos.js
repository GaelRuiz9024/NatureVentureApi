import express from 'express'
import{middleware} from '../middleware/jwt.middleware.js'

import { getCultivos,insertarCultivo,desactivarCultivo } from '../controllers/cultivos.controller.js'
const router = express.Router()

router.get('/:usuario_id',middleware, getCultivos);
// Insertar nueva mejora
router.post('/insertar/:usuario_id', middleware ,insertarCultivo);

router.put('/desactivar/:usuario_id', middleware ,desactivarCultivo);


export default router;

