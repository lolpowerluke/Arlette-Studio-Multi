import { Router } from 'express';
import * as babytheken from '../controllers/babytheken.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

// Admin only, like the volunteers they belong to
router.use(requireRole('admin'));
router.get('/', babytheken.list);
router.post('/', babytheken.create);
router.put('/:id', babytheken.update);
router.delete('/:id', babytheken.remove);

export default router;
