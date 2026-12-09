import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();
const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];

router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    database: states[mongoose.connection.readyState] ?? 'unknown',
    time: new Date().toISOString(),
  });
});

export default router;
