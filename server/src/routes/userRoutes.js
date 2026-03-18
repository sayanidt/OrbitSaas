import express from 'express';
import { getUsers, createUser, deleteUser, updateUserRole } from '../controllers/userController.js';
import { protect, authorize, tenantScope } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(tenantScope);

// Super Admin and Tenant Admin can manage users
router.route('/')
    .get(authorize('Super Admin', 'Tenant Admin'), getUsers)
    .post(authorize('Super Admin', 'Tenant Admin'), createUser);

router.route('/:id')
    .delete(authorize('Super Admin', 'Tenant Admin'), deleteUser);

router.route('/:id/role')
    .put(authorize('Super Admin', 'Tenant Admin'), updateUserRole);

export default router;
