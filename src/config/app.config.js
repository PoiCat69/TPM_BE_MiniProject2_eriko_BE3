import 'dotenv/config';

const rawCorsOrigin = process.env.CORS_ORIGIN || '*';
const corsOrigin =
  rawCorsOrigin === '*'
    ? '*'
    : rawCorsOrigin
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);

export const appConfig = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin,
  lowStockThreshold: 5,
  rackCapacity: 200,
  allowedPanelTypes: ['led', 'qled', 'oled', 'miniled'],
  allowedResolutions: ['hd', 'fhd', '4k', '8k'],
};
