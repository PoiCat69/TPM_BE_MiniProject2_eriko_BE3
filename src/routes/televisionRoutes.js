import { Router } from 'express';
import {
  createTelevision,
  deleteTelevision,
  getAllTelevisions,
  getTelevisionById,
  updateTelevision,
} from '../controllers/televisionController.js';
import { validateIdParam, validateTelevisionPayload } from '../middlewares/validator.js';

const router = Router();

router.get('/', getAllTelevisions);
router.get('/:id', validateIdParam('id'), getTelevisionById);
router.post('/', validateTelevisionPayload({ partial: false }), createTelevision);
router.put(
  '/:id',
  validateIdParam('id'),
  validateTelevisionPayload({ partial: false }),
  updateTelevision
);
router.patch(
  '/:id',
  validateIdParam('id'),
  validateTelevisionPayload({ partial: true }),
  updateTelevision
);
router.delete('/:id', validateIdParam('id'), deleteTelevision);

export default router;
