import { Router } from 'express';
import * as volunteers from '../controllers/volunteers.js';
import { requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

// Admins only: the list holds every volunteer's login code
router.use(requireRole('admin'));
router.get('/', volunteers.list);
router.post('/', volunteers.create);
router.put('/:id', volunteers.update);
router.delete('/:id', volunteers.remove);
router.post('/:id/photo', uploadImage, volunteers.setPhoto);

export default router;
