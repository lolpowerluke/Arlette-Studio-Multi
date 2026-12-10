import { Router } from 'express';
import * as types from '../controllers/types.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const admin = requireRole('admin');

router.use(requireAuth);

router.get('/', types.list);
router.post('/', admin, types.create);
router.put('/:id', admin, types.update);
router.put('/:id/checklist', admin, types.updateChecklist);
router.delete('/:id', admin, types.remove);

export default router;
