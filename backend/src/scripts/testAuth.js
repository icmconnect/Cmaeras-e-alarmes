// backend/src/scripts/testAuth.js
require('dotenv').config();
const fulltimeService = require('../services/fulltime.service');

async function testAuth() {
  console.log('\n📡 Testando Autenticação Fulltime...\n');
  try {
    const auth = await fulltimeService.authenticate();
    console.log('✅ Autenticação bem-sucedida!');
    console.log(JSON.stringify(auth, null, 2));
  } catch (error) {
    console.error('❌ Erro na autenticação:', error.message);
    if (error.response) {
      console.error('Dados da resposta:', error.response.data);
    }
  }
}

testAuth();
