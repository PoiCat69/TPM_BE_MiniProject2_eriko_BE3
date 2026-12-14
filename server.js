import app from './app.js';
import { appConfig } from './src/config/app.config.js';
import prisma from './src/utils/prismaClient.js';

const server = app.listen(appConfig.port, () => {
  console.log(`TeleStock server berjalan di http://localhost:${appConfig.port}`);
  console.log(`REST API tersedia di http://localhost:${appConfig.port}/api`);
});

const shutdown = (signal) => {
  console.log(`Menerima sinyal ${signal}, menutup server...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
