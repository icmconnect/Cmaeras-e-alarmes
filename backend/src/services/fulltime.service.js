// DESATIVADO 2026-12-19 por decisao do Gustavo: Fulltime fora. Usar contact-id.service.js
const disabled=async()=>{throw new Error('Fulltime desativado: usar Contact ID');};
module.exports={authenticate:disabled,getCameras:disabled,getLiveStream:disabled,getRecordings:disabled,setAlarm:disabled,getAlarmStatus:disabled};
