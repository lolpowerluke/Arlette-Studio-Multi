import { Router } from 'express';
import * as orders from '../controllers/orders.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

// Techniekers don't place orders (and never see prices)
router.post('/orders', requireRole('admin', 'vrijwilliger'), orders.create);

export default router;
