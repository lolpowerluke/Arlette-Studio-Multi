import express, { Router } from 'express';
import env from '../utils/env.js';
import { loadUser } from '../middleware/auth.js';
import authRoutes from './auth.js';
import buggyRoutes from './buggies.js';
import needRoutes from './needs.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});
router.use('/uploads', express.static(env.uploads.dir));

router.use(loadUser);
router.use(authRoutes);
router.use('/buggies', buggyRoutes);
router.use(needRoutes);

export default router;
