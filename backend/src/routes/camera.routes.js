// backend/src/routes/camera.routes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/auth.middleware');

// Mock camera controller se controller não existir
const mockCameras = [
  { id: 'cam-001', name: 'Entrada Rua', address: 'Gália, SP', protocol: 'RTSP', status: 'online' },
  { id: 'cam-002', name: 'Sala TI', address: 'Gália, SP', protocol: 'ONVIF', status: 'online' },
  { id: 'cam-003', name: 'Corredor Lateral', address: 'Gália, SP', protocol: 'HTTP-FLV', status: 'offline' },
  { id: 'cam-004', name: 'GR Team', address: 'Garça, SP', protocol: 'RTMP', status: 'online' },
  { id: 'cam-005', name: 'Sala 101', address: 'Marília, SP', protocol: 'RTSP', status: 'error' }
];

// Rotas protegidas (qualquer usuário autenticado)
router.get('/', authMiddleware.authenticate, (req, res) => {
  res.json({ success: true, data: mockCameras });
});

router.get('/:id', authMiddleware.authenticate, (req, res) => {
  const camera = mockCameras.find(c => c.id === req.params.id);
  if (!camera) return res.status(404).json({ success: false, message: 'Câmera não encontrada' });
  res.json({ success: true, data: camera });
});

// Rotas ADMIN - requer privilégio de Admin ou Master Admin
router.post('/', authMiddleware.authenticate, authMiddleware.requireAdmin, (req, res) => {
  const newCam = { id: `cam-${Date.now()}`, ...req.body, status: 'online' };
  mockCameras.push(newCam);
  res.status(201).json({ success: true, message: 'Câmera cadastrada com sucesso', data: newCam });
});

router.put('/:id', authMiddleware.authenticate, authMiddleware.requireAdmin, (req, res) => {
  const index = mockCameras.findIndex(c => c.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Câmera não encontrada' });
  mockCameras[index] = { ...mockCameras[index], ...req.body };
  res.json({ success: true, message: 'Câmera atualizada', data: mockCameras[index] });
});

router.delete('/:id', authMiddleware.authenticate, authMiddleware.requireAdmin, (req, res) => {
  const index = mockCameras.findIndex(c => c.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Câmera não encontrada' });
  mockCameras.splice(index, 1);
  res.json({ success: true, message: 'Câmera excluída com sucesso' });
});

// Rota de sincronização - EXCLUSIVA Master Admin (gustavomacedo.consultor@gmail.com)
router.post('/sync/hddmaster', authMiddleware.authenticate, authMiddleware.requireMasterAdmin, (req, res) => {
  res.json({
    success: true,
    message: 'Sincronização com HDDMaster realizada com sucesso pelo Master Admin.',
    timestamp: new Date().toISOString(),
    camerasSynchronized: mockCameras.length
  });
});

module.exports = router;
