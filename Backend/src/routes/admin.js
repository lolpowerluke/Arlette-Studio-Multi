import { Router } from 'express';
import * as admin from '../controllers/admin.js';
import * as admins from '../controllers/admins.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const isAdmin = requireRole('admin');
const isStaff = requireRole('admin', 'technieker');

router.get('/theme', admin.getTheme);
router.put('/theme', isAdmin, admin.updateTheme);
router.get('/settings', requireAuth, admin.getSettings);
router.get('/settings/below-minimum-price', isAdmin, admin.belowMinimumPrice);
router.put('/settings', isAdmin, admin.updateSettings);
router.get('/dashboard', isStaff, admin.dashboard);
router.get('/admins', isAdmin, admins.list);
router.post('/admins', isAdmin, admins.create);
router.put('/admins/:id', isAdmin, admins.update);
router.delete('/admins/:id', isAdmin, admins.remove);

export default router;
