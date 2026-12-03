import { Router } from 'express';
import * as admins from '../controllers/admins.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireRole('admin'));

router.post('/', admins.create);

export default router;
