import { Router } from 'express';
import * as volunteers from '../controllers/volunteers.js';
import { requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

const admin = requireRole('admin');

// A technieker may look up volunteers, not change them
router.get('/', requireRole('admin', 'technieker'), volunteers.list);
router.use(admin);
router.post('/', volunteers.create);
router.put('/:id', volunteers.update);
router.delete('/:id', volunteers.remove);
router.post('/:id/photo', uploadImage, volunteers.setPhoto);

export default router;
