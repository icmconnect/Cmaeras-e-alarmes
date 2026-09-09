// backend/src/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email é obrigatório'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Senha é obrigatória'],
    minlength: 6
  },
  role: {
    type: String,
    enum: ['admin', 'user', 'viewer'],
    default: 'user'
  },
  isMasterAdmin: {
    type: Boolean,
    default: false
  },
  permissions: {
    viewLive: { type: Boolean, default: true },
    viewRecordings: { type: Boolean, default: true },
    controlAlarm: { type: Boolean, default: false },
    manageCameras: { type: Boolean, default: false },
    manageUsers: { type: Boolean, default: false },
    manageAlarms: { type: Boolean, default: false },
    viewReports: { type: Boolean, default: false },
    manageSystem: { type: Boolean, default: false }
  },
  addresses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Address'
  }],
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: { type: String },
  lastLogin: { type: Date },
  lastLoginIP: { type: String },
  loginAttempts: { type: Number, default: 0 },
  lockedUntil: { type: Date },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// Middleware para definir isMasterAdmin baseado no email exclusivo
userSchema.pre('save', function(next) {
  // Definir como Master Admin se for o email específico
  if (this.email === 'gustavomacedo.consultor@gmail.com') {
    this.isMasterAdmin = true;
    this.role = 'admin';
    // Dar todas as permissões irrestritas
    this.permissions = {
      viewLive: true,
      viewRecordings: true,
      controlAlarm: true,
      manageCameras: true,
      manageUsers: true,
      manageAlarms: true,
      viewReports: true,
      manageSystem: true
    };
  }
  next();
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Método para verificar se é admin master
userSchema.methods.isAdmin = function() {
  return this.role === 'admin' || this.isMasterAdmin === true;
};

// Método para verificar permissões específicas
userSchema.methods.hasPermission = function(permission) {
  if (this.isMasterAdmin) return true;
  return this.permissions[permission] === true;
};

module.exports = mongoose.model('User', userSchema);
