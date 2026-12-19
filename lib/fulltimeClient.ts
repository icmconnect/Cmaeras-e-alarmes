// DESATIVADO 2026-12-19: Fulltime fora do jogo. Alarme via Contact ID (lib/alarmStore.ts).
export interface FulltimeCamera{id:string;name:string;address:string;protocol:string;status:string;streamUrl?:string}
export class FulltimeClient{async request(){throw new Error('Fulltime desativado: usar Contact ID');}}
