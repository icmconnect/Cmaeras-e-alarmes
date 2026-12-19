// backend/src/scripts/listCameras.js
require('dotenv').config();
const fulltimeService = require('../services/fulltime.service');
const fs = require('fs');

async function listCameras() {
  console.log('\n' + '='.repeat(60));
  console.log('📹 LISTAGEM DE CÂMERAS FULLTIME');
  console.log('='.repeat(60) + '\n');

  try {
    const cameras = await fulltimeService.getCameras();
    
    console.log(`📊 Total: ${cameras.length} câmeras encontradas\n`);
    
    if (cameras.length === 0) {
      console.log('⚠️ Nenhuma câmera disponível na conta Fulltime');
      return;
    }

    // Estatísticas
    const stats = {
      online: cameras.filter(c => c.status === 'online').length,
      offline: cameras.filter(c => c.status === 'offline').length,
      error: cameras.filter(c => c.status === 'error').length,
      unknown: cameras.filter(c => !c.status || c.status === 'unknown').length
    };

    console.log('📈 Estatísticas:');
    console.log(`   🟢 Online: ${stats.online}`);
    console.log(`   🔴 Offline: ${stats.offline}`);
    console.log(`   ⚠️ Erro: ${stats.error}`);
    console.log(`   ❓ Desconhecido: ${stats.unknown}`);
    console.log('');

    // Lista detalhada
    console.log('📋 Lista detalhada:');
    console.log('─'.repeat(60));

    cameras.forEach((camera, index) => {
      console.log(`${String(index + 1).padStart(3)}. ${camera.name || 'Sem nome'}`);
      console.log(`   ID: ${camera.id || 'N/A'}`);
      console.log(`   Status: ${camera.status || 'unknown'}`);
      console.log(`   Protocolo: ${camera.protocol || 'N/A'}`);
      console.log(`   Endereço: ${camera.address || camera.location || 'N/A'}`);
      if (camera.url) {
        console.log(`   URL: ${camera.url.substring(0, 60)}...`);
      }
      console.log('─'.repeat(60));
    });

    // Salvar em arquivo para referência
    const output = {
      timestamp: new Date().toISOString(),
      total: cameras.length,
      stats,
      cameras: cameras.map(c => ({
        id: c.id,
        name: c.name,
        status: c.status,
        protocol: c.protocol,
        address: c.address || c.location
      }))
    };
    fs.writeFileSync('cameras-list.json', JSON.stringify(output, null, 2));
    console.log('\n✅ Lista salva em cameras-list.json');

  } catch (error) {
    console.error('❌ Erro ao listar câmeras:', error.message);
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error(`Dados: ${JSON.stringify(error.response.data, null, 2)}`);
    }
  }
}

listCameras();
