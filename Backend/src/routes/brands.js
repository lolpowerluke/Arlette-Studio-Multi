import { Router } from 'express';
import * as brands from '../controllers/brands.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const admin = requireRole('admin');

router.use(requireAuth);

router.get('/', brands.list);
router.post('/', admin, brands.create);
router.put('/:id', admin, brands.update);
router.delete('/:id', admin, brands.remove);

export default router;
