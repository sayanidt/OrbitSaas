import express from 'express';
import { handleAIChat, handleAITaskSuggestions, handleAIReportGeneration } from '../controllers/aiController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect); // Secure all AI endpoints to logged in users

// Chat Feature
router.post('/chat', handleAIChat);

// Task Suggestions
router.post('/tasks/suggest', handleAITaskSuggestions);

// Analytics Report Generation
router.post('/reports/generate', handleAIReportGeneration);

export default router;
