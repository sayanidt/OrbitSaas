import express from 'express';
import { getTenants, getTenantById, createTenant, updateTenant } from '../controllers/tenantController.js';
import { protect, authorize, tenantScope } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
    .get(authorize('Super Admin'), getTenants)
    .post(authorize('Super Admin'), createTenant);

// Allow Tenant Admins to view/modify their own tenant; tenantScope automatically protects cross-tenant leaks.
router.route('/:id')
    .get(authorize('Super Admin', 'Tenant Admin'), tenantScope, getTenantById)
    .put(authorize('Super Admin', 'Tenant Admin'), tenantScope, updateTenant);

export default router;
