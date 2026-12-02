import { Router } from 'express';
import * as rentals from '../controllers/rentals.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/rentals', requireAuth, rentals.create);

export default router;
