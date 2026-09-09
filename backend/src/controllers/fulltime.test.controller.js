// backend/src/controllers/fulltime.test.controller.js
const fulltimeService = require('../services/fulltime.service');
const logger = require('../config/logger');

class FulltimeTestController {
  // Teste de autenticação
  async testAuth(req, res) {
    try {
      const result = await fulltimeService.authenticate();
      res.json({
        success: true,
        message: 'Autenticação Fulltime bem-sucedida',
        data: result
      });
    } catch (error) {
      logger.error('Erro no teste de autenticação:', error);
      res.status(500).json({
        success: false,
        message: 'Erro na autenticação Fulltime',
        error: error.message
      });
    }
  }

  // Teste de listagem de câmeras
  async testCameras(req, res) {
    try {
      const cameras = await fulltimeService.getCameras();
      res.json({
        success: true,
        message: `${cameras.length} câmeras encontradas`,
        data: cameras
      });
    } catch (error) {
      logger.error('Erro ao listar câmeras:', error);
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar câmeras',
        error: error.message
      });
    }
  }

  // Teste de stream ao vivo
  async testLiveStream(req, res) {
    try {
      const { cameraId } = req.params;
      const stream = await fulltimeService.getLiveStream(cameraId);
      res.json({
        success: true,
        message: 'Stream obtido com sucesso',
        data: stream
      });
    } catch (error) {
      logger.error('Erro no stream ao vivo:', error);
      res.status(500).json({
        success: false,
        message: 'Erro ao obter stream',
        error: error.message
      });
    }
  }

  // Teste de gravações
  async testRecordings(req, res) {
    try {
      const { cameraId } = req.params;
      const { startDate, endDate } = req.query;
      
      const recordings = await fulltimeService.getRecordings(
        cameraId,
        startDate || new Date(Date.now() - 24 * 60 * 60 * 1000),
        endDate || new Date()
      );
      
      res.json({
        success: true,
        message: `${recordings.length} gravações encontradas`,
        data: recordings
      });
    } catch (error) {
      logger.error('Erro ao buscar gravações:', error);
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar gravações',
        error: error.message
      });
    }
  }

  // Teste de alarme
  async testAlarm(req, res) {
    try {
      const { action, zone } = req.body;
      const result = await fulltimeService.setAlarm(action, zone);
      res.json({
        success: true,
        message: `Alarme ${action} executado com sucesso`,
        data: result
      });
    } catch (error) {
      logger.error('Erro no controle de alarme:', error);
      res.status(500).json({
        success: false,
        message: 'Erro no controle de alarme',
        error: error.message
      });
    }
  }

  // Teste completo do sistema
  async testFullSystem(req, res) {
    try {
      const results = {
        auth: await fulltimeService.authenticate().catch(e => ({ error: e.message })),
        cameras: await fulltimeService.getCameras().catch(e => ({ error: e.message })),
        status: await fulltimeService.getSystemStatus().catch(e => ({ error: e.message })),
        alarm: await fulltimeService.getAlarmStatus().catch(e => ({ error: e.message }))
      };

      const allOk = Object.values(results).every(r => !r.error);

      res.json({
        success: allOk,
        message: allOk ? 'Todos os testes passaram!' : 'Alguns testes falharam',
        results
      });
    } catch (error) {
      logger.error('Erro nos testes do sistema:', error);
      res.status(500).json({
        success: false,
        message: 'Erro nos testes do sistema',
        error: error.message
      });
    }
  }
}

module.exports = new FulltimeTestController();
