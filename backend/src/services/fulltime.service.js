// backend/src/services/fulltime.service.js
const axios = require('axios');
const logger = require('../config/logger');

class FulltimeService {
  constructor() {
    // URLs da Fulltime (baseado na documentação)
    this.baseURL = process.env.FULLTIME_API_URL || 'https://api.fulltime.com.br/v1';
    this.token = process.env.FULLTIME_TOKEN;
    
    // Timeouts e configurações
    this.timeout = 30000;
    this.maxRetries = 3;
    this.retryDelay = 1000;
  }

  // Cliente HTTP com retry automático
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    let lastError;
    
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        logger.info(`🔄 Fulltime API: Tentativa ${attempt}/${this.maxRetries} - ${endpoint}`);
        
        const response = await axios({
          url,
          method: options.method || 'GET',
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-API-Version': '1.0',
            ...options.headers
          },
          data: options.data,
          params: options.params,
          timeout: this.timeout,
          validateStatus: (status) => status < 500 // Aceita 4xx para tratamento
        });

        // Verificar resposta
        if (response.status >= 400) {
          const error = new Error(`Fulltime API Error ${response.status}`);
          error.response = response;
          throw error;
        }

        logger.info(`✅ Fulltime API: Sucesso - ${endpoint}`);
        return response.data;

      } catch (error) {
        lastError = error;
        logger.error(`❌ Fulltime API: Erro na tentativa ${attempt} - ${endpoint}`, {
          error: error.message,
          status: error.response?.status,
          data: error.response?.data
        });

        // Se for erro de autenticação, não tenta novamente
        if (error.response?.status === 401) {
          throw new Error('Token Fulltime inválido ou expirado');
        }

        // Se for o último retry, lança o erro
        if (attempt === this.maxRetries) {
          throw error;
        }

        // Aguarda antes de tentar novamente
        await new Promise(resolve => setTimeout(resolve, this.retryDelay * attempt));
      }
    }

    throw lastError;
  }

  // ============ MÉTODOS DA API FULLTIME ============

  // 1. Autenticação
  async authenticate() {
    return this.request('/auth/validate', {
      method: 'POST',
      data: { token: this.token }
    });
  }

  // 2. Listar Câmeras
  async getCameras() {
    const result = await this.request('/cameras');
    return result.data || result;
  }

  // 3. Obter Stream ao Vivo
  async getLiveStream(cameraId, options = {}) {
    const params = {
      cameraId,
      protocol: options.protocol || 'hls',
      quality: options.quality || 'auto',
      ...options
    };
    
    const result = await this.request('/stream/live', { params });
    return result.data || result;
  }

  // 4. Obter Gravações
  async getRecordings(cameraId, startDate, endDate, options = {}) {
    const params = {
      cameraId,
      startDate: startDate instanceof Date ? startDate.toISOString() : startDate,
      endDate: endDate instanceof Date ? endDate.toISOString() : endDate,
      limit: options.limit || 100,
      offset: options.offset || 0,
      ...options
    };
    
    const result = await this.request('/recordings', { params });
    return result.data || result;
  }

  // 5. Obter Stream de Gravação
  async getRecordingStream(cameraId, recordingId, options = {}) {
    const params = {
      cameraId,
      recordingId,
      protocol: options.protocol || 'hls',
      ...options
    };
    
    const result = await this.request('/stream/recording', { params });
    return result.data || result;
  }

  // 6. Controle de Alarmes
  async getAlarmStatus() {
    const result = await this.request('/alarm/status');
    return result.data || result;
  }

  async setAlarm(action, zone = 'all', options = {}) {
    const result = await this.request('/alarm/control', {
      method: 'POST',
      data: {
        action, // 'arm', 'disarm', 'partial'
        zone,
        ...options
      }
    });
    return result.data || result;
  }

  // 7. Eventos e Notificações
  async getAlarmEvents(startDate, endDate, options = {}) {
    const params = {
      startDate: startDate instanceof Date ? startDate.toISOString() : startDate,
      endDate: endDate instanceof Date ? endDate.toISOString() : endDate,
      limit: options.limit || 50,
      ...options
    };
    
    const result = await this.request('/alarm/events', { params });
    return result.data || result;
  }

  // 8. Status do Sistema
  async getSystemStatus() {
    const result = await this.request('/system/status');
    return result.data || result;
  }

  // 9. Mosaicos e Grupos
  async getMosaics() {
    const result = await this.request('/mosaics');
    return result.data || result;
  }

  async createMosaic(data) {
    const result = await this.request('/mosaics', {
      method: 'POST',
      data
    });
    return result.data || result;
  }

  // 10. Relatórios
  async getReports(startDate, endDate, type = 'daily') {
    const params = {
      startDate: startDate instanceof Date ? startDate.toISOString() : startDate,
      endDate: endDate instanceof Date ? endDate.toISOString() : endDate,
      type
    };
    
    const result = await this.request('/reports', { params });
    return result.data || result;
  }
}

module.exports = new FulltimeService();
