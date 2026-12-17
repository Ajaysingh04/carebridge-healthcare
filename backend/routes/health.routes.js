import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

const health = (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      service: 'healthcare-api',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    }
  });
};

router.get('/', health);
router.get('/live', health);
router.get('/ready', (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({
    success: ready,
    data: { status: ready ? 'ready' : 'not_ready', service: 'healthcare-api', database: ready ? 'connected' : 'disconnected' }
  });
});

export default router;
