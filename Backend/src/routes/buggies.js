import { Router } from 'express';
import * as buggies from '../controllers/buggies.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();
const admin = requireRole('admin');
const staff = requireRole('admin', 'technieker');

router.use(requireAuth, buggies.hidePriceForTechnieker);

router.get('/', buggies.list);
router.post('/', staff, buggies.create);
router.get('/:id', buggies.show);
router.put('/:id', staff, buggies.update);
router.patch('/:id/status', staff, buggies.setStatus);
router.delete('/:id', admin, buggies.remove);
// Werkplaats: inspection, repair/cleaning and scrapping
router.post('/:id/inspection', staff, buggies.inspect);
router.patch('/:id/maintenance', staff, buggies.maintenance);
router.post('/:id/scrap-proposal', staff, buggies.proposeScrap);
router.delete('/:id/scrap-proposal', admin, buggies.rejectScrap);
router.post('/:id/scrap', admin, buggies.scrap);
router.delete('/:id/scrap', admin, buggies.unscrap);
router.get('/:id/related', buggies.related);
router.get('/:id/compatible', buggies.compatible);
router.post('/:id/images', staff, uploadImage, buggies.addImage);
router.delete('/:id/images/:index', staff, buggies.removeImage);

export default router;
