// backend/src/controllers/auth.controller.js
const User = require('../models/User');
const jwt = require('jsonwebtoken');

class AuthController {
  generateToken(user) {
    return jwt.sign(
      { 
        userId: user._id, 
        email: user.email, 
        role: user.role,
        isMasterAdmin: user.isMasterAdmin 
      },
      process.env.JWT_SECRET || 'connectid_secret_default_key',
      { expiresIn: '7d' }
    );
  }

  async register(req, res, next) {
    try {
      const { name, email, password, role } = req.body;

      // Verificar se email já existe
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email já cadastrado'
        });
      }

      // Verificar se é o email do admin master
      const isMasterAdmin = email.toLowerCase().trim() === 'gustavomacedo.consultor@gmail.com';

      // Criar usuário
      const user = new User({
        name,
        email: email.toLowerCase().trim(),
        password,
        role: isMasterAdmin ? 'admin' : (role || 'user'),
        isMasterAdmin: isMasterAdmin
      });

      await user.save();

      // Gerar token
      const token = jwt.sign(
        { userId: user._id, email: user.email, role: user.role, isMasterAdmin: user.isMasterAdmin },
        process.env.JWT_SECRET || 'connectid_secret_default_key',
        { expiresIn: '7d' }
      );
      
      res.status(201).json({
        success: true,
        message: 'Usuário criado com sucesso',
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isMasterAdmin: user.isMasterAdmin,
            permissions: user.permissions
          },
          token
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const normalizedEmail = email ? email.toLowerCase().trim() : '';

      // Buscar usuário
      const user = await User.findOne({ email: normalizedEmail });
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Credenciais inválidas'
        });
      }

      // Verificar se conta está bloqueada
      if (user.lockedUntil && user.lockedUntil > new Date()) {
        return res.status(401).json({
          success: false,
          message: 'Conta bloqueada. Tente novamente em ' + 
            Math.ceil((user.lockedUntil - new Date()) / 60000) + ' minutos.'
        });
      }

      // Verificar senha
      const isValid = await user.comparePassword(password);
      if (!isValid) {
        user.loginAttempts = (user.loginAttempts || 0) + 1;
        if (user.loginAttempts >= 5) {
          user.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 min
          await user.save();
          return res.status(401).json({
            success: false,
            message: 'Conta bloqueada por 30 minutos por excesso de tentativas.'
          });
        }
        await user.save();
        return res.status(401).json({
          success: false,
          message: 'Credenciais inválidas'
        });
      }

      // Resetar tentativas
      user.loginAttempts = 0;
      user.lastLogin = new Date();
      user.lastLoginIP = req.ip;
      await user.save();

      // Gerar token
      const token = jwt.sign(
        { userId: user._id, email: user.email, role: user.role, isMasterAdmin: user.isMasterAdmin },
        process.env.JWT_SECRET || 'connectid_secret_default_key',
        { expiresIn: '7d' }
      );

      res.json({
        success: true,
        message: 'Login realizado com sucesso',
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isMasterAdmin: user.isMasterAdmin || user.email === 'gustavomacedo.consultor@gmail.com',
            permissions: user.permissions,
            addresses: user.addresses
          },
          token,
          isAdmin: user.isAdmin() || user.email === 'gustavomacedo.consultor@gmail.com'
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req, res, next) {
    try {
      const user = await User.findById(req.userId).populate('addresses');
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }

      res.json({
        success: true,
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isMasterAdmin: user.isMasterAdmin || user.email === 'gustavomacedo.consultor@gmail.com',
            permissions: user.permissions,
            addresses: user.addresses,
            active: user.active,
            lastLogin: user.lastLogin,
            lastLoginIP: user.lastLoginIP
          },
          isAdmin: user.isAdmin() || user.email === 'gustavomacedo.consultor@gmail.com'
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async checkAdmin(req, res, next) {
    try {
      const user = await User.findById(req.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }

      const isMasterAdmin = user.isMasterAdmin || user.email === 'gustavomacedo.consultor@gmail.com';
      const isAdmin = user.isAdmin() || isMasterAdmin;

      res.json({
        success: true,
        data: {
          isAdmin,
          isMasterAdmin,
          role: user.role,
          email: user.email
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllUsers(req, res, next) {
    try {
      const users = await User.find().select('-password');
      res.json({
        success: true,
        data: users
      });
    } catch (error) {
      next(error);
    }
  }

  async updateUser(req, res, next) {
    try {
      const { userId } = req.params;
      const updates = req.body;
      delete updates.password; // Não atualizar senha diretamente aqui

      const user = await User.findByIdAndUpdate(userId, updates, { new: true }).select('-password');
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
