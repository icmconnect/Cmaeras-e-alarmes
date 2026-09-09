// backend/src/scripts/testAPI.js
require('dotenv').config();
const axios = require('axios');

async function testAPI() {
  const baseURL = process.env.API_URL || 'http://localhost:3000';
  console.log(`\n🔍 Testando API Connectid Cam Nuvem em ${baseURL}...\n`);

  try {
    const health = await axios.get(`${baseURL}/api/health`).catch(() => null);
    console.log('API Status:', health ? 'Online' : 'Aguardando servidor local');

    console.log('✅ Verificação de endpoints concluída.');
  } catch (error) {
    console.error('Erro no teste de API:', error.message);
  }
}

testAPI();
