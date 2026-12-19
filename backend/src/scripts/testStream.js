// backend/src/scripts/testStream.js
require('dotenv').config();
const fulltimeService = require('../services/fulltime.service');
const fs = require('fs');

async function testStream() {
  console.log('\n' + '='.repeat(60));
  console.log('📺 TESTE DE STREAM HLS');
  console.log('='.repeat(60) + '\n');

  try {
    const cameras = await fulltimeService.getCameras();
    const onlineCameras = cameras.filter(c => c.status === 'online');
    
    if (onlineCameras.length === 0) {
      console.log('⚠️ Nenhuma câmera online disponível para testar stream');
      return;
    }

    console.log('📹 Câmeras online disponíveis:');
    onlineCameras.forEach((cam, i) => {
      console.log(`   ${i + 1}. ${cam.name || cam.id} (${cam.id})`);
    });

    const camera = onlineCameras[0];
    console.log(`\n🎯 Testando stream da câmera: ${camera.name || camera.id}`);
    console.log(`   ID: ${camera.id}`);
    console.log(`   Protocolo: ${camera.protocol || 'HLS'}\n`);

    const stream = await fulltimeService.getLiveStream(camera.id, {
      protocol: 'hls',
      quality: 'auto'
    });

    console.log('📡 Stream obtido:');
    console.log(`   URL: ${stream.url}`);
    console.log(`   Protocolo: ${stream.protocol || 'HLS'}`);
    console.log(`   Qualidade: ${stream.quality || 'auto'}`);
    console.log(`   Expira em: ${stream.expiresIn || 'N/A'}`);

    const output = {
      timestamp: new Date().toISOString(),
      camera: {
        id: camera.id,
        name: camera.name
      },
      stream: stream
    };
    fs.writeFileSync('stream-output.json', JSON.stringify(output, null, 2));
    console.log('\n✅ Stream salvo em stream-output.json');

    console.log('\n' + '='.repeat(60));
    console.log('✅ Teste de stream concluído!');
    console.log('');

  } catch (error) {
    console.error('❌ Erro no teste de stream:', error.message);
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error(`Dados: ${JSON.stringify(error.response.data, null, 2)}`);
    }
  }
}

testStream();
