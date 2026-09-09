// backend/src/services/fulltime.adapter.js
// Adaptador para usar o código Fulltime existente

class FulltimeAdapter {
  constructor() {
    try {
      const FulltimeServer = require('@fulltime/server');
      this.server = new FulltimeServer({
        apiKey: process.env.FULLTIME_API_KEY,
        baseURL: process.env.FULLTIME_API_URL
      });
    } catch {
      // Fallback gracioso caso @fulltime/server seja um pacote proprietário externo
      this.server = null;
    }
  }

  async getCameras() {
    if (this.server && this.server.cameras && typeof this.server.cameras.list === 'function') {
      return this.server.cameras.list();
    }
    const fulltimeService = require('./fulltime.service');
    return fulltimeService.getCameras();
  }

  async getStream(cameraId) {
    if (this.server && this.server.stream && typeof this.server.stream.get === 'function') {
      return this.server.stream.get(cameraId);
    }
    const fulltimeService = require('./fulltime.service');
    return fulltimeService.getLiveStream(cameraId);
  }

  async getRecordings(cameraId, start, end) {
    if (this.server && this.server.recordings && typeof this.server.recordings.get === 'function') {
      return this.server.recordings.get(cameraId, { start, end });
    }
    const fulltimeService = require('./fulltime.service');
    return fulltimeService.getRecordings(cameraId, start, end);
  }

  async controlAlarm(action, zone) {
    if (this.server && this.server.alarm && typeof this.server.alarm.control === 'function') {
      return this.server.alarm.control({ action, zone });
    }
    const fulltimeService = require('./fulltime.service');
    return fulltimeService.setAlarm(action, zone);
  }
}

module.exports = new FulltimeAdapter();
