import { Router } from 'express';
import * as buggies from '../controllers/buggies.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();
const admin = requireRole('admin');

router.use(requireAuth);

router.get('/', buggies.list);
router.post('/', admin, buggies.create);
router.get('/:id', buggies.show);
router.put('/:id', admin, buggies.update);
router.delete('/:id', admin, buggies.remove);
router.get('/:id/related', buggies.related);
router.get('/:id/compatible', buggies.compatible);
router.get('/:id/passport', admin, buggies.passport);
router.post('/:id/images', admin, uploadImage, buggies.addImage);
router.delete('/:id/images/:index', admin, buggies.removeImage);

export default router;
