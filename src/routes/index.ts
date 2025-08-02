import { Router } from 'express';
import decisaoRoutes from './api/decisao';

const router = Router();

// Rotas principais
router.use('/api/decisao', decisaoRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
