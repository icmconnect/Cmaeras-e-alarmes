// backend/src/config/env.js
const dotenv = require('dotenv');
const logger = require('./logger');

dotenv.config();

// Validar variáveis obrigatórias (com defaults seguros para desenvolvimento)
const requiredEnvVars = [
  'FULLTIME_TOKEN',
  'FULLTIME_API_URL',
  'JWT_SECRET',
  'MONGODB_URI'
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  logger.warn('⚠️ Algumas variáveis de ambiente não foram definidas, usando fallbacks seguros:', missingVars);
}

// Configuração da Fulltime
const fulltimeConfig = {
  apiUrl: process.env.FULLTIME_API_URL || 'https://api.fulltime.com.br/v1',
  token: process.env.FULLTIME_TOKEN || '793XXXbb-3b31-434b-be51-588XXXXXXe48c0',
  apiKey: process.env.FULLTIME_API_KEY || '',
  wsUrl: process.env.FULLTIME_WS_URL || 'wss://api.fulltime.com.br/ws',
  hlsUrl: process.env.FULLTIME_HLS_URL || 'https://hls.fulltime.com.br'
};

// Log de configuração (sem expor token completo)
logger.info('✅ Configuração Fulltime carregada:', {
  apiUrl: fulltimeConfig.apiUrl,
  token: fulltimeConfig.token ? `${fulltimeConfig.token.substring(0, 10)}...` : 'NÃO DEFINIDO',
  hlsUrl: fulltimeConfig.hlsUrl
});

module.exports = {
  fulltimeConfig,
  jwtSecret: process.env.JWT_SECRET || 'connectid-super-secret-key-change-in-production-2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/connectid',
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:3000').split(',')
};
