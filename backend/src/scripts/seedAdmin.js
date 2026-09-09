// backend/src/scripts/seedAdmin.js
const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

async function createMasterAdmin() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/connectid';
    await mongoose.connect(mongoUri);
    console.log('📦 Conectado ao MongoDB:', mongoUri);

    const adminEmail = 'gustavomacedo.consultor@gmail.com';
    
    // Verificar se já existe
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log('✅ Admin master já existe:', existingAdmin.email);
      
      // Atualizar para garantir que tem todas as permissões
      existingAdmin.isMasterAdmin = true;
      existingAdmin.role = 'admin';
      existingAdmin.permissions = {
        viewLive: true,
        viewRecordings: true,
        controlAlarm: true,
        manageCameras: true,
        manageUsers: true,
        manageAlarms: true,
        viewReports: true,
        manageSystem: true
      };
      await existingAdmin.save();
      console.log('🔄 Admin master atualizado com permissões completas');
      
      process.exit(0);
    }

    // Criar novo admin master
    const admin = new User({
      name: 'Gustavo Macedo',
      email: adminEmail,
      password: 'Admin@2026#Connect',
      role: 'admin',
      isMasterAdmin: true,
      permissions: {
        viewLive: true,
        viewRecordings: true,
        controlAlarm: true,
        manageCameras: true,
        manageUsers: true,
        manageAlarms: true,
        viewReports: true,
        manageSystem: true
      }
    });

    await admin.save();
    console.log('✅ Admin master criado com sucesso!');
    console.log(`📧 Email: ${adminEmail}`);
    console.log('🔑 Senha: Admin@2026#Connect (MUDE IMEDIATAMENTE)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao criar admin master:', error);
    process.exit(1);
  }
}

createMasterAdmin();
