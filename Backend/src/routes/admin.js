import { Router } from 'express';
import * as admin from '../controllers/admin.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const isAdmin = requireRole('admin');

router.get('/theme', admin.getTheme);
router.put('/theme', isAdmin, admin.updateTheme);
router.get('/settings', requireAuth, admin.getSettings);
router.put('/settings', isAdmin, admin.updateSettings);
router.get('/dashboard', isAdmin, admin.dashboard);

export default router;
