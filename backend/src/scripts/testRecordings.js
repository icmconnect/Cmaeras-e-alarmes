// backend/src/scripts/testRecordings.js
require('dotenv').config();
const fulltimeService = require('../services/fulltime.service');
const fs = require('fs');

async function testRecordings() {
  console.log('\n' + '='.repeat(60));
  console.log('📅 TESTE DE GRAVAÇÕES (CALENDÁRIO)');
  console.log('='.repeat(60) + '\n');

  try {
    const cameras = await fulltimeService.getCameras();
    const availableCameras = cameras.filter(c => c.status === 'online' || c.status === 'offline');
    
    if (availableCameras.length === 0) {
      console.log('⚠️ Nenhuma câmera disponível');
      return;
    }

    console.log('📹 Escolha uma câmera para testar gravações:');
    availableCameras.forEach((cam, i) => {
      console.log(`   ${i + 1}. ${cam.name || cam.id} (${cam.id}) - ${cam.status}`);
    });

    const camera = availableCameras[0];
    console.log(`\n🎯 Testando gravações da câmera: ${camera.name || camera.id}`);

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    console.log(`\n📅 Período: ${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`);

    console.log('\n⏳ Buscando gravações...');
    const recordings = await fulltimeService.getRecordings(
      camera.id,
      startDate,
      endDate,
      { limit: 100 }
    );

    console.log(`\n📊 Encontradas: ${recordings.length} gravações`);

    if (recordings.length === 0) {
      console.log('⚠️ Nenhuma gravação encontrada no período');
      return;
    }

    const output = {
      timestamp: new Date().toISOString(),
      camera: {
        id: camera.id,
        name: camera.name
      },
      period: {
        start: startDate.toISOString(),
        end: endDate.toISOString()
      },
      total: recordings.length,
      recordings: recordings.map(r => ({
        id: r.id,
        timestamp: r.timestamp || r.startTime,
        duration: r.duration,
        size: r.size,
        url: r.url
      }))
    };
    fs.writeFileSync('recordings-output.json', JSON.stringify(output, null, 2));
    console.log('\n✅ Gravações salvas em recordings-output.json');

    console.log('\n' + '='.repeat(60));
    console.log('✅ Teste de gravações concluído!');
    console.log('');

  } catch (error) {
    console.error('❌ Erro no teste de gravações:', error.message);
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error(`Dados: ${JSON.stringify(error.response.data, null, 2)}`);
    }
  }
}

testRecordings();
