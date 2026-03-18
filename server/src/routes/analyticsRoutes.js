import express from 'express';
import { getAnalyticsOverview } from '../controllers/analyticsController.js';
import { protect, tenantScope } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(tenantScope);

router.get('/', getAnalyticsOverview);

export default router;
