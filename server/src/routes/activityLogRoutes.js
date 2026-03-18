import express from 'express';
import { getActivities } from '../controllers/activityLogController.js';
import { protect, authorize, tenantScope } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('Super Admin', 'Tenant Admin')); // Only admins can see audit logs

router.get('/', getActivities);

export default router;
