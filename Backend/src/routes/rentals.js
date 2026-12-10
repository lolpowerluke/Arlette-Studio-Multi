import { Router } from 'express';
import * as rentals from '../controllers/rentals.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();
const ordering = requireRole('admin', 'vrijwilliger');
const staff = requireRole('admin', 'technieker');

router.post('/rentals', ordering, rentals.create);
// Werkplaats: prep, hand over and take back buggies
router.get('/rentals', staff, rentals.list);
router.patch('/rentals/:id/status', staff, rentals.setStatus);

export default router;
