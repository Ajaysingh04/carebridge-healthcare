import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import healthRoutes from './routes/health.routes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import apiRoutes from './routes/api.routes.js';
import phase2Routes from './routes/phase2.routes.js';

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGINS || 'http://localhost:5173,http://localhost:5174').split(',').map((origin) => origin.trim()).filter(Boolean);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/health', healthRoutes);
app.use('/api/v1', apiRoutes);
app.use('/api/v1', phase2Routes);
app.use(notFound);
app.use(errorHandler);

export default app;
