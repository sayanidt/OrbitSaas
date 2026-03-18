import express from 'express';
import { 
    getApiKeys, createApiKey, deleteApiKey,
    getWebhooks, createWebhook, deleteWebhook 
} from '../controllers/integrationController.js';
import { protect, authorize, tenantScope } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(tenantScope);

// Both Super Admin and Tenant Admin config rights
router.use(authorize('Super Admin', 'Tenant Admin'));

// API Keys
router.get('/keys', getApiKeys);
router.post('/keys', createApiKey);
router.delete('/keys/:id', deleteApiKey);

// Webhooks
router.get('/webhooks', getWebhooks);
router.post('/webhooks', createWebhook);
router.delete('/webhooks/:id', deleteWebhook);

export default router;
