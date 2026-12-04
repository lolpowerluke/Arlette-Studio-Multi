import { Router } from 'express';
import * as features from '../controllers/features.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const admin = requireRole('admin');
const auth = requireAuth;

router.get('/feature-categories', auth, features.listCategories);
router.post('/feature-categories', admin, features.createCategory);
router.put('/feature-categories/:id', admin, features.updateCategory);
router.delete('/feature-categories/:id', admin, features.removeCategory);

router.get('/features', auth, features.listFeatures);
router.post('/features', admin, features.createFeature);
router.put('/features/:id', admin, features.updateFeature);
router.delete('/features/:id', admin, features.removeFeature);

router.post('/match', auth, features.match);

export default router;
