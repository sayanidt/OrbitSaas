import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import { setupSwagger } from './utils/swagger.js';
import { errorHandler, notFound } from './middlewares/errorMiddleware.js';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/authRoutes.js';
import tenantRoutes from './routes/tenantRoutes.js';
import userRoutes from './routes/userRoutes.js';
import roleRoutes from './routes/roleRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import activityRoutes from './routes/activityLogRoutes.js';
import billingRoutes from './routes/billingRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import integrationRoutes from './routes/integrationRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import taskGlobalRoutes from './routes/taskGlobalRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


dotenv.config();

// Connect to MongoDB
await connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Global Rate Limiting configuration
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 200, // 200 requests per 15 minutes per IP
    message: { message: 'Action blocked. Too many requests originating from this IP.' },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api/', apiLimiter);

// Serve static files for uploaded attachments securely using cross-origin-resource-policy relaxation
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Routes
/**
 * @swagger
 * /:
 *   get:
 *     summary: Verify API status
 *     responses:
 *       200:
 *         description: Welcome message
 */
import aiRoutes from './routes/aiRoutes.js';

app.use('/api/auth', authRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/users', userRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskGlobalRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', aiRoutes);

// Swagger Documentation
setupSwagger(app);

// Root Endpoint
app.get('/', (req, res) => {
    res.send('OrbitSaaS API is running...');
});

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Trigger restart 7
const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    app.listen(PORT, () => console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`));
}

// Export for Vercel
export default app;
