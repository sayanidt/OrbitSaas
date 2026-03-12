import express from 'express';
import { login, registerTenant } from '../controllers/authController.js';

const router = express.Router();

router.post('/login', login);
router.post('/register', registerTenant); // Public access to sign up new organization

export default router;
