import { Router } from 'express';
import * as orders from '../controllers/orders.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/orders', requireAuth, orders.create);

export default router;
