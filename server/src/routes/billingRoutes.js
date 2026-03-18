import express from 'express';
import { getBillingDetails, createCheckoutSession, getInvoices } from '../controllers/billingController.js';
import { protect, authorize, tenantScope } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(tenantScope);

// Both Super Admin and Tenant Admin can access billing details
router.get('/', authorize('Super Admin', 'Tenant Admin'), getBillingDetails);
router.post('/checkout', authorize('Super Admin', 'Tenant Admin'), createCheckoutSession);
router.get('/invoices', authorize('Super Admin', 'Tenant Admin'), getInvoices);

export default router;
