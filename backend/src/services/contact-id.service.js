// Contact ID (Ademco) - alarmes VET e centrais recentes. Fulltime fora do jogo.
// Parser ACCT 18 Q EEE GG ZZZ + fila de comandos armar/desarmar p/ receptor TCP/IP (SIA DC-09).
const CATALOG={'130':'Disparo de Zona','131':'Perimetral','134':'Entrada/Saida','140':'Alarme Geral','301':'Falha AC','302':'Bateria','400':'Arme/Desarme','401':'Arme/Desarme Usuario','403':'Arme/Desarme Automatico','407':'Arme/Desarme Remoto','602':'Teste Periodico'};
function parseContactId(raw){const m=String(raw||'').trim().match(/^(\d{4})\s*18\s*([136])\s*(\d{3})\s*(\d{2})\s*(\d{3})$/);if(!m)throw new Error('Contact ID invalido');const[,account,qualifier,eventCode,partition,zoneOrUser]=m;return{account,qualifier,eventCode,description:CATALOG[eventCode]||'Evento '+eventCode,partition,zoneOrUser,armed:['400','401','403','407'].includes(eventCode)?qualifier==='1':undefined,timestamp:new Date().toISOString()};}
const queue=[];
function queueCommand(action,partition='01',user='001'){if(!['arm','disarm','partial'].includes(action))throw new Error('acao invalida');const cmd={id:Date.now().toString(36),action,partition,user,status:'queued',createdAt:new Date().toISOString()};queue.push(cmd);return cmd;}
module.exports={parseContactId,queueCommand,listQueue:()=>[...queue],CATALOG};
