// backend/src/scripts/testFulltime.js
require('dotenv').config();
const fulltimeService = require('../services/fulltime.service');
const logger = require('../config/logger');

async function testFulltimeIntegration() {
  console.log('\n🔍 TESTANDO INTEGRAÇÃO FULLTIME\n');
  console.log('='.repeat(50));

  try {
    // 1. Testar autenticação
    console.log('\n📡 1. Testando Autenticação...');
    const auth = await fulltimeService.authenticate();
    console.log(`✅ Autenticação bem-sucedida: ${auth.message || 'OK'}`);

    // 2. Listar câmeras
    console.log('\n📹 2. Listando Câmeras...');
    const cameras = await fulltimeService.getCameras();
    console.log(`✅ ${cameras.length} câmeras encontradas`);
    if (cameras.length > 0) {
      console.log('   Primeiras câmeras:');
      cameras.slice(0, 5).forEach(cam => {
        console.log(`   - ${cam.name} (ID: ${cam.id}) - ${cam.status}`);
      });
    }

    // 3. Status do sistema
    console.log('\n🔧 3. Status do Sistema...');
    const status = await fulltimeService.getSystemStatus();
    console.log(`✅ Status: ${status.status || 'Operacional'}`);

    // 4. Status do alarme
    console.log('\n🔔 4. Status do Alarme...');
    const alarm = await fulltimeService.getAlarmStatus();
    console.log(`✅ Alarme: ${alarm.status || 'Desconhecido'}`);

    // 5. Testar stream da primeira câmera
    if (cameras.length > 0) {
      console.log('\n📺 5. Testando Stream...');
      const firstCamera = cameras[0];
      const stream = await fulltimeService.getLiveStream(firstCamera.id);
      console.log(`✅ Stream obtido para ${firstCamera.name}:`);
      console.log(`   URL: ${stream.url?.substring(0, 50)}...`);
    }

    console.log('\n' + '='.repeat(50));
    console.log('🎉 Todos os testes concluídos com sucesso!');

  } catch (error) {
    console.error('\n❌ ERRO NOS TESTES:');
    console.error(`   ${error.message}`);
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Dados:`, error.response.data);
    }
    process.exit(1);
  }

  process.exit(0);
}

// Executar testes
testFulltimeIntegration();
