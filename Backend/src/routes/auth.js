import { Router } from 'express';
import * as auth from '../controllers/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';

const router = Router();

router.post('/login', rateLimit({ max: 10, windowMs: 15 * 60 * 1000 }), auth.login);
router.post('/logout', auth.logout);
router.get('/me', requireAuth, auth.me);

export default router;
