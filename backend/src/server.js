// backend/src/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const logger = require('./config/logger');

// Rotas
const authRoutes = require('./routes/auth.routes');
const cameraRoutes = require('./routes/camera.routes');
const testRoutes = require('./routes/test.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Logging de requisições
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/cameras', cameraRoutes);
app.use('/api/test', testRoutes);

// Rota de Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'Connectid Cam Nuvem - Backend HDDMaster'
  });
});

// Tratamento de Erro Global
app.use((err, req, res, next) => {
  logger.error('Erro não tratado na aplicação:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Erro interno no servidor'
  });
});

// Conexão com MongoDB se configurada
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/connectid';
mongoose.connect(MONGODB_URI)
  .then(() => logger.info('✅ Conectado ao MongoDB com sucesso'))
  .catch((err) => logger.warn(`⚠️ Aviso MongoDB (${err.message}) - Operando em modo tolerante a falhas`));

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`🚀 Servidor Connectid Cam Nuvem rodando na porta ${PORT}`);
  });
}

module.exports = app;
