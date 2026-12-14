import { Router } from 'express';
import prisma from '../utils/prismaClient.js';
import { sendSuccess } from '../utils/response.js';
import brandRoutes from './brandRoutes.js';
import televisionRoutes from './televisionRoutes.js';

const router = Router();

router.get('/health', async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return sendSuccess(res, {
      message: 'TeleStock API sehat dan terhubung ke database MySQL',
      data: {
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.use('/brands', brandRoutes);
router.use('/televisions', televisionRoutes);

export default router;
