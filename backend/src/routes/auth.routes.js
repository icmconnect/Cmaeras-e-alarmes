// backend/src/routes/auth.routes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Rotas públicas
router.post('/register', (req, res, next) => authController.register(req, res, next));
router.post('/login', (req, res, next) => authController.login(req, res, next));

// Rotas protegidas
router.get('/profile', 
  authMiddleware.authenticate, 
  (req, res, next) => authController.getProfile(req, res, next)
);

// Rota para verificar se é admin
router.get('/check-admin', 
  authMiddleware.authenticate, 
  (req, res, next) => authController.checkAdmin(req, res, next)
);

// Rota admin - apenas master admin (gustavomacedo.consultor@gmail.com)
router.get('/admin/users', 
  authMiddleware.authenticate,
  authMiddleware.requireMasterAdmin,
  (req, res, next) => authController.getAllUsers(req, res, next)
);

router.put('/admin/users/:userId',
  authMiddleware.authenticate,
  authMiddleware.requireMasterAdmin,
  (req, res, next) => authController.updateUser(req, res, next)
);

module.exports = router;
