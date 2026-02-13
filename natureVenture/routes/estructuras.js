import express from 'express';
import { getEstructurasPorUsuario, actualizarEstructurasPorUsuario,reiniciarEstructuraRandom } from '../controllers/estructuras.controller.js';
import { middleware } from '../middleware/jwt.middleware.js';

const router = express.Router();

// GET /naturaVenture/estructuras/:usuario_id
router.get('/:usuario_id',middleware, getEstructurasPorUsuario);
router.put('/:usuario_id',middleware, actualizarEstructurasPorUsuario);
router.post('/:usuario_id',middleware, reiniciarEstructuraRandom);


export default router;
