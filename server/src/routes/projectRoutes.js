import express from 'express';
import { getProjects, createProject, deleteProject, getProjectById, updateProject, addProjectStatusUpdate } from '../controllers/projectController.js';
import taskRoutes from './taskRoutes.js';
import { protect, authorize, tenantScope } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(protect);

router.get('/', getProjects);
router.post('/', createProject);
router.get('/:id', getProjectById);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);
router.post('/:id/status-updates', addProjectStatusUpdate);

// Mount task router to handle /api/projects/:projectId/tasks
router.use('/:projectId/tasks', taskRoutes);

export default router;
