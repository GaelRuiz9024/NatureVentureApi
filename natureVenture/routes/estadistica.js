// routes/estadisticaRoutes.js
import express from 'express';
import { registrarEstadistica, getTopUsers, getUserStats, getWeeklySummary} from '../controllers/estadistica.controller.js';
import{middleware} from '../middleware/jwt.middleware.js'

const router = express.Router();

// POST /api/estadisticas
router.post('/', registrarEstadistica);

router.get('/ranking', middleware,getTopUsers);
router.get('/stats/:userId',middleware, getUserStats);
router.get('/weeklySummary/:userId',middleware, getWeeklySummary);

export default router;