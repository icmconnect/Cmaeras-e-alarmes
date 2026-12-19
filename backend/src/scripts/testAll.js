// backend/src/scripts/testAll.js
const { exec } = require('child_process');
const fs = require('fs');

async function runAllTests() {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 TESTE COMPLETO - INTEGRAÇÃO FULLTIME');
  console.log('='.repeat(60) + '\n');

  const tests = [
    { name: 'Autenticação', script: 'test:auth' },
    { name: 'Listar Câmeras', script: 'test:cameras' },
    { name: 'Stream ao Vivo', script: 'test:stream' },
    { name: 'Gravações', script: 'test:recordings' },
    { name: 'Alarme', script: 'test:alarm' }
  ];

  const results = [];

  for (const test of tests) {
    console.log(`\n▶️ Executando: ${test.name}`);
    console.log('─'.repeat(50));
    
    try {
      const result = await new Promise((resolve) => {
        exec(`npm run ${test.script}`, (error, stdout, stderr) => {
          resolve({ 
            stdout, 
            stderr, 
            error,
            success: !error 
          });
        });
      });

      results.push({
        name: test.name,
        success: result.success,
        output: result.stdout || result.stderr
      });

      if (result.success) {
        console.log(`✅ ${test.name} - PASS`);
      } else {
        console.log(`❌ ${test.name} - FAIL`);
        if (result.stderr) {
          console.log(`   ${result.stderr.substring(0, 200)}`);
        }
      }
    } catch (error) {
      results.push({
        name: test.name,
        success: false,
        error: error.message
      });
      console.log(`❌ ${test.name} - FAIL`);
    }
  }

  // Resumo
  console.log('\n' + '='.repeat(60));
  console.log('📊 RESUMO FINAL');
  console.log('='.repeat(60));

  const passed = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;

  results.forEach(r => {
    const status = r.success ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} - ${r.name}`);
  });

  console.log('\n' + '─'.repeat(60));
  console.log(`✅ Passaram: ${passed}`);
  console.log(`❌ Falharam: ${failed}`);
  console.log(`📊 Total: ${passed + failed}`);
  console.log('='.repeat(60));

  if (failed === 0) {
    console.log('\n🎉 TODOS OS TESTES PASSARAM! Integração FULLTIME 100% funcional.\n');
  } else {
    console.log(`\n⚠️ ${failed} teste(s) falharam. Verifique os logs acima.\n`);
  }

  // Salvar relatório
  const report = {
    timestamp: new Date().toISOString(),
    summary: { passed, failed, total: passed + failed },
    results
  };
  fs.writeFileSync('test-report.json', JSON.stringify(report, null, 2));
  console.log('📄 Relatório salvo em test-report.json');
}

runAllTests();
