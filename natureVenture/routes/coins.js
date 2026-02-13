import express from 'express';
import {  spendCoins, getCoins } from '../controllers/coins.controller.js';

const router = express.Router();

router.post('/spendCoins', spendCoins);
router.get('/getCoins', getCoins);

export default router;
