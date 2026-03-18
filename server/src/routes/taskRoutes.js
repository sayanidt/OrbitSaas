import express from 'express';
import { getTasksByProject, createTask, updateTask, addComment, deleteTask, getSubtasks } from '../controllers/taskController.js';
import { protect, authorize, tenantScope } from '../middlewares/authMiddleware.js';

const router = express.Router({ mergeParams: true }); // Merge params to get projectId from parent router

router.use(protect);
router.use(tenantScope);

router.route('/')
    .get(getTasksByProject)
    .post(createTask);

router.route('/:id')
    .put(updateTask)
    .delete(deleteTask);

router.route('/:id/subtasks')
    .get(getSubtasks);

router.route('/:id/comments')
    .post(addComment);

export default router;
