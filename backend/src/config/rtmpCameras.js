// backend/src/config/rtmpCameras.js
// Câmeras RTMP cadastradas manualmente (links recebidos do Gabriel Anselmo).
//
// SEGURANÇA: este repositório é público. As URLs RTMP contêm a chave do
// stream, por isso NUNCA são gravadas no código. Cada câmera lê sua URL de
// uma variável de ambiente definida apenas no servidor / AI Studio Secrets.
// Sem a variável, a câmera aparece no sistema com status "sem-stream".
const RTMP_CAMERAS = [
  { id: 'rtmp-sala-recepcao-detect', name: 'Sala Recepção (Detect)', group: 'Detect', envVar: 'RTMP_SALA_RECEPCAO_DETECT' },
  { id: 'rtmp-gr-team', name: 'GR Team', group: 'GR Team', envVar: 'RTMP_GR_TEAM' },
  { id: 'rtmp-academia', name: 'Academia', group: 'Academia', envVar: 'RTMP_ACADEMIA' },
  { id: 'rtmp-cartorio-sala-trabalho', name: 'Cartório - Sala de Trabalho', group: 'Cartório', envVar: 'RTMP_CARTORIO_SALA_TRABALHO' },
  { id: 'rtmp-cartorio-entrada-rua', name: 'Cartório - Entrada Rua', group: 'Cartório', envVar: 'RTMP_CARTORIO_ENTRADA_RUA' },
  { id: 'rtmp-cartorio-corredor-lateral', name: 'Cartório - Corredor Lateral', group: 'Cartório', envVar: 'RTMP_CARTORIO_CORREDOR_LATERAL' },
  { id: 'rtmp-cartorio-sala-ti', name: 'Cartório - Sala TI', group: 'Cartório', envVar: 'RTMP_CARTORIO_SALA_TI' },
];

function getRtmpCameras() {
  return RTMP_CAMERAS.map((cam) => {
    const streamUrl = process.env[cam.envVar] || null;
    return {
      id: cam.id,
      name: cam.name,
      group: cam.group,
      address: cam.group,
      protocol: 'RTMP',
      source: 'manual-rtmp',
      envVar: cam.envVar,
      status: streamUrl ? 'online' : 'sem-stream',
      // Só sai em rota autenticada; nunca vai para o repositório.
      streamUrl,
    };
  });
}

module.exports = { RTMP_CAMERAS, getRtmpCameras };
