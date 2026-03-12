import express from 'express';
import { getTenants, getTenantById, createTenant, updateTenant } from '../controllers/tenantController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Only Super Admins can manage tenants
router.use(protect);
router.use(authorize('Super Admin'));

router.route('/')
    .get(getTenants)
    .post(createTenant);

router.route('/:id')
    .get(getTenantById)
    .put(updateTenant);

export default router;
