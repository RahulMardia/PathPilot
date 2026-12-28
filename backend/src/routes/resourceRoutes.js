import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createResourceLimiter } from '../middleware/rateLimit.js';
import {
  resourceIdParamsSchema,
  listResourcesQuerySchema,
  createResourceSchema,
  updateProgressSchema,
} from '../validators/resourceValidators.js';
import { list, getById, create } from '../controllers/resourceController.js';
import { updateProgress } from '../controllers/progressController.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate({ query: listResourcesQuerySchema }), list);
router.post('/', createResourceLimiter, validate({ body: createResourceSchema }), create);
router.get('/:id', validate({ params: resourceIdParamsSchema }), getById);
router.put(
  '/:id/progress',
  validate({ params: resourceIdParamsSchema, body: updateProgressSchema }),
  updateProgress
);

export default router;
