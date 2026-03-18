import express from 'express';
import { login, registerTenant, switchTenant } from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/login', login);
router.post('/register', registerTenant); // Public access to sign up new organization
router.post('/switch-tenant', protect, switchTenant);

export default router;
