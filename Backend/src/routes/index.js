import express, { Router } from 'express';
import env from '../utils/env.js';
import { loadUser } from '../middleware/auth.js';
import authRoutes from './auth.js';
import buggyRoutes from './buggies.js';
import needRoutes from './needs.js';
import rentalRoutes from './rentals.js';
import volunteerRoutes from './volunteers.js';
import adminsRoutes from './admins.js';
import adminRoutes from './admin.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});
router.use('/uploads', express.static(env.uploads.dir));

router.use(loadUser);
router.use(authRoutes);
router.use('/buggies', buggyRoutes);
router.use(needRoutes);
router.use(rentalRoutes);
router.use('/volunteers', volunteerRoutes);
router.use('/admins', adminsRoutes);
router.use(adminRoutes);

export default router;
