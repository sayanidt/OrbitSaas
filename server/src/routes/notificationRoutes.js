import express from 'express';
import { getMyNotifications, markAsRead } from '../controllers/notificationController.js';
import { protect, tenantScope } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(tenantScope);

router.get('/', getMyNotifications);
router.put('/:id/read', markAsRead);

export default router;
