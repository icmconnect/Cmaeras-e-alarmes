// backend/src/scripts/testAlarm.js
require('dotenv').config();
const fulltimeService = require('../services/fulltime.service');
const fs = require('fs');

async function testAlarm() {
  console.log('\n' + '='.repeat(60));
  console.log('🔔 TESTE DE ALARME (ARMAR/DESARMAR)');
  console.log('='.repeat(60) + '\n');

  try {
    // 1. Verificar status atual
    console.log('📡 Verificando status atual do alarme...');
    const currentStatus = await fulltimeService.getAlarmStatus();
    
    console.log(`\n🔵 Status atual: ${currentStatus.status || 'Desconhecido'}`);
    console.log(`   Zonas: ${JSON.stringify(currentStatus.zones || 'N/A')}`);
    console.log(`   Última alteração: ${currentStatus.lastUpdate || currentStatus.lastCheck || 'N/A'}`);

    // 2. Testar armar alarme
    console.log('\n🔒 Testando ARMAR alarme...');
    const armResult = await fulltimeService.setAlarm('arm', 'all');
    console.log(`   ✅ Alarme armado com sucesso!`);
    console.log(`   Resposta: ${JSON.stringify(armResult, null, 2)}`);

    // 3. Aguardar 2 segundos
    console.log('\n⏳ Aguardando 2 segundos...');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 4. Verificar status após armar
    console.log('\n📡 Verificando status após armar...');
    const afterArmStatus = await fulltimeService.getAlarmStatus();
    console.log(`   Status: ${afterArmStatus.status || 'Desconhecido'}`);

    // 5. Testar desarmar alarme
    console.log('\n🔓 Testando DESARMAR alarme...');
    const disarmResult = await fulltimeService.setAlarm('disarm', 'all');
    console.log(`   ✅ Alarme desarmado com sucesso!`);
    console.log(`   Resposta: ${JSON.stringify(disarmResult, null, 2)}`);

    // 6. Aguardar 2 segundos
    console.log('\n⏳ Aguardando 2 segundos...');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 7. Verificar status final
    console.log('\n📡 Verificando status final...');
    const finalStatus = await fulltimeService.getAlarmStatus();
    console.log(`   Status: ${finalStatus.status || 'Desconhecido'}`);

    // 8. Buscar eventos recentes
    console.log('\n📋 Buscando eventos recentes do alarme...');
    const endDate = new Date();
    const startDate = new Date();
    startDate.setHours(startDate.getHours() - 1);
    
    const events = await fulltimeService.getAlarmEvents(startDate, endDate).catch(() => []);
    console.log(`   ${events.length || 0} eventos encontrados`);

    // 9. Salvar relatório
    const output = {
      timestamp: new Date().toISOString(),
      initialStatus: currentStatus,
      armResult,
      afterArmStatus,
      disarmResult,
      finalStatus,
      events: events.slice(0, 10)
    };
    fs.writeFileSync('alarm-test-output.json', JSON.stringify(output, null, 2));
    console.log('\n✅ Relatório salvo em alarm-test-output.json');

    console.log('\n' + '='.repeat(60));
    console.log('✅ Teste de alarme concluído!');
    console.log('');

  } catch (error) {
    console.error('❌ Erro no teste de alarme:', error.message);
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error(`Dados: ${JSON.stringify(error.response.data, null, 2)}`);
    }
  }
}

testAlarm();
