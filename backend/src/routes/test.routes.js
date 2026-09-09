// backend/src/routes/test.routes.js
const express = require('express');
const router = express.Router();
const fulltimeTestController = require('../controllers/fulltime.test.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Todas as rotas de teste requerem autenticação
router.use(authMiddleware.authenticate);

// Rota de teste de autenticação
router.get('/fulltime/auth', fulltimeTestController.testAuth);

// Rota de teste de câmeras
router.get('/fulltime/cameras', fulltimeTestController.testCameras);

// Rota de teste de stream ao vivo
router.get('/fulltime/stream/:cameraId', fulltimeTestController.testLiveStream);

// Rota de teste de gravações
router.get('/fulltime/recordings/:cameraId', fulltimeTestController.testRecordings);

// Rota de teste de alarme
router.post('/fulltime/alarm', fulltimeTestController.testAlarm);

// Rota de teste completo do sistema
router.get('/fulltime/system', fulltimeTestController.testFullSystem);

module.exports = router;
