// backend/src/middlewares/auth.middleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthMiddleware {
  // Middleware para verificar token JWT
  async authenticate(req, res, next) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'Token não fornecido. Faça login novamente.'
        });
      }

      // Verificar token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'connectid_secret_default_key');
      
      // Buscar usuário
      const user = await User.findById(decoded.userId);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }

      if (!user.active) {
        return res.status(401).json({
          success: false,
          message: 'Usuário desativado'
        });
      }

      // Verificar se conta está bloqueada
      if (user.lockedUntil && user.lockedUntil > new Date()) {
        return res.status(401).json({
          success: false,
          message: 'Conta bloqueada. Tente novamente mais tarde.'
        });
      }

      // Anexar usuário ao request
      req.user = user;
      req.userId = user._id;
      
      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expirado. Faça login novamente.'
        });
      }
      
      return res.status(401).json({
        success: false,
        message: 'Token inválido'
      });
    }
  }

  // Middleware para verificar se é ADMIN
  requireAdmin(req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não autenticado'
      });
    }

    // Verificar se é admin OU é o email específico do Master Admin
    if (req.user.role !== 'admin' && !req.user.isMasterAdmin && req.user.email !== 'gustavomacedo.consultor@gmail.com') {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado. Apenas administradores.'
      });
    }

    next();
  }

  // Middleware para verificar se é MASTER ADMIN (apenas gustavomacedo.consultor@gmail.com)
  requireMasterAdmin(req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não autenticado'
      });
    }

    // Verificar se é o master admin pelo email exclusivo
    if (req.user.email !== 'gustavomacedo.consultor@gmail.com') {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado. Apenas o administrador master (gustavomacedo.consultor@gmail.com) tem permissão de acesso.'
      });
    }

    next();
  }

  // Middleware para verificar permissão específica
  requirePermission(permission) {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      // Master admin tem todas as permissões
      if (req.user.isMasterAdmin || req.user.email === 'gustavomacedo.consultor@gmail.com') {
        return next();
      }

      if (!req.user.hasPermission(permission)) {
        return res.status(403).json({
          success: false,
          message: `Permissão negada. Requer: ${permission}`
        });
      }

      next();
    };
  }
}

module.exports = new AuthMiddleware();
