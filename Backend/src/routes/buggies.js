import { Router } from 'express';
import * as buggies from '../controllers/buggies.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();
const admin = requireRole('admin');
const staff = requireRole('admin', 'technieker');

router.use(requireAuth);

router.get('/', buggies.list);
router.post('/', staff, buggies.create);
router.get('/:id', buggies.show);
router.put('/:id', staff, buggies.update);
router.patch('/:id/status', staff, buggies.setStatus);
router.delete('/:id', admin, buggies.remove);
router.get('/:id/related', buggies.related);
router.get('/:id/compatible', buggies.compatible);
router.post('/:id/images', staff, uploadImage, buggies.addImage);
router.delete('/:id/images/:index', staff, buggies.removeImage);

export default router;
