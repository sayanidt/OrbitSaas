import express from 'express';
import { getMyTasks, logTaskTime } from '../controllers/taskController.js';
import { protect, tenantScope } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(tenantScope);

// GET /api/tasks/my-tasks
router.get('/my-tasks', getMyTasks);

// POST /api/tasks/:id/time
router.post('/:id/time', logTaskTime);

export default router;
