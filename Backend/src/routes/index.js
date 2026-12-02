import { Router } from 'express';
import { loadUser } from '../middleware/auth.js';
import authRoutes from './auth.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use(loadUser);
router.use(authRoutes);

export default router;
