import express from 'express';
import {  getUserInfo, checkUserExists,actualizarUsuario } from '../controllers/user.controller.js';
import{middleware} from '../middleware/jwt.middleware.js'

const router = express.Router();

router.get('/usuarioExiste', checkUserExists);
router.get('/getUserInfo',middleware, getUserInfo);
router.put('/actualizar/:id',middleware, actualizarUsuario);


export default router;
