import { Router } from 'express';
import {
  createBrand,
  deleteBrand,
  getAllBrands,
  getBrandById,
  updateBrand,
} from '../controllers/brandController.js';
import { validateBrandPayload, validateIdParam } from '../middlewares/validator.js';

const router = Router();

router.get('/', getAllBrands);
router.get('/:id', validateIdParam('id'), getBrandById);
router.post('/', validateBrandPayload({ partial: false }), createBrand);
router.put('/:id', validateIdParam('id'), validateBrandPayload({ partial: false }), updateBrand);
router.patch('/:id', validateIdParam('id'), validateBrandPayload({ partial: true }), updateBrand);
router.delete('/:id', validateIdParam('id'), deleteBrand);

export default router;
