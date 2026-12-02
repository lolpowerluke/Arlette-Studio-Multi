import { Router } from 'express';
import * as needs from '../controllers/needs.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/needs', requireAuth, needs.list);
router.post('/match', requireAuth, needs.match);

export default router;
