import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import healthRoutes from './routes/health.js';
import connectorRoutes from './routes/connectors.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

// CLIENT_URL: the frontend's address(es), comma-separated, e.g. https://app.example.com,http://localhost:5173
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

app.use('/api/health', healthRoutes);
app.use('/api/connectors', connectorRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
