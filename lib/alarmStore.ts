import crypto from 'crypto';
import { NextRequest } from 'next/server';

export type AlarmLogicalStatus = 'armed' | 'disarmed' | 'partial';

export type AlarmEventSeverity = 'info' | 'warning' | 'critical';

export interface AlarmEventRecord {
  id: string;
  source: 'contact-id' | 'panel-command' | 'system';
  action: 'arm' | 'disarm' | 'partial' | 'alert' | 'status';
  type: 'armed' | 'disarmed' | 'partial' | 'alert' | 'status';
  title: string;
  message: string;
  severity: AlarmEventSeverity;
  user: string;
  zone: string;
  partition: string;
  timestamp: string;
  displayTime: string;
  contactId?: {
    raw: string;
    account: string;
    messageType: string;
    qualifier: '1' | '3' | '6';
    qualifierLabel: string;
    eventCode: string;
    eventDescription: string;
    partition: string;
    zoneOrUser: string;
  };
}

export interface AlarmConfigState {
  brand: string;
  type: string;
  model: string;
  apiUrl: string;
  apiKey: string;
  zonesCount: number;
  updatedAt: string;
  lastUpdatedBy: string;
}

export interface AlarmLogicalState {
  status: AlarmLogicalStatus;
  zone: string;
  partition: string;
  lastUser: string;
  lastEventAt: string;
  logicalOnly: boolean;
  lastContactIdCode?: string;
}

interface ContactIdCatalogEntry {
  description: string;
  kind: 'arm_disarm' | 'partial_arm_disarm' | 'alarm' | 'trouble' | 'test';
  severity: AlarmEventSeverity;
}

const CONTACT_ID_CATALOG: Record<string, ContactIdCatalogEntry> = {
  '100': { description: 'Emergência Médica', kind: 'alarm', severity: 'critical' },
  '110': { description: 'Alarme de Incêndio', kind: 'alarm', severity: 'critical' },
  '120': { description: 'Pânico Silencioso / Audível', kind: 'alarm', severity: 'critical' },
  '121': { description: 'Coação / Senha de Pânico', kind: 'alarm', severity: 'critical' },
  '130': { description: 'Disparo de Zona (Intrusão)', kind: 'alarm', severity: 'critical' },
  '131': { description: 'Disparo Perimetral', kind: 'alarm', severity: 'critical' },
  '134': { description: 'Alarme Entrada / Saída', kind: 'alarm', severity: 'critical' },
  '135': { description: 'Disparo Dia / Noite', kind: 'alarm', severity: 'critical' },
  '140': { description: 'Alarme Geral', kind: 'alarm', severity: 'critical' },
  '301': { description: 'Energia AC da Central', kind: 'trouble', severity: 'warning' },
  '302': { description: 'Bateria da Central', kind: 'trouble', severity: 'warning' },
  '305': { description: 'Reinício do Sistema', kind: 'trouble', severity: 'info' },
  '400': { description: 'Arme / Desarme Geral', kind: 'arm_disarm', severity: 'info' },
  '401': { description: 'Arme / Desarme por Usuário', kind: 'arm_disarm', severity: 'info' },
  '403': { description: 'Arme / Desarme Automático', kind: 'arm_disarm', severity: 'info' },
  '407': { description: 'Arme / Desarme Remoto', kind: 'arm_disarm', severity: 'info' },
  '408': { description: 'Arme Rápido', kind: 'arm_disarm', severity: 'info' },
  '441': { description: 'Arme Parcial (Modo Stay)', kind: 'partial_arm_disarm', severity: 'info' },
  '602': { description: 'Teste Periódico da Central', kind: 'test', severity: 'info' },
};

export interface ParsedContactId {
  raw: string;
  account: string;
  messageType: string;
  qualifier: '1' | '3' | '6';
  qualifierLabel: string;
  eventCode: string;
  eventDescription: string;
  partition: string;
  zoneOrUser: string;
}

export function formatDisplayTime(isoDate: string): string {
  try {
    return new Date(isoDate).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return isoDate;
  }
}

export function parseContactIdPayload(input: string | {
  raw?: string;
  account?: string;
  messageType?: string;
  qualifier?: string;
  eventCode?: string;
  partition?: string;
  zoneOrUser?: string;
}): ParsedContactId | null {
  let account = '';
  let messageType = '18';
  let qualifierRaw = '';
  let eventCode = '';
  let partition = '01';
  let zoneOrUser = '000';
  let rawString = '';

  if (typeof input === 'string') {
    rawString = input.trim().toUpperCase();
    const compact = rawString.replace(/[^0-9A-F]/g, '');
    const match = compact.match(/^([0-9A-F]{4})(18|98)([136])([0-9]{3})([0-9]{2})([0-9]{3})$/);
    if (!match) {
      return null;
    }
    [, account, messageType, qualifierRaw, eventCode, partition, zoneOrUser] = match;
  } else if (input && typeof input === 'object') {
    if (typeof input.raw === 'string' && input.raw.trim().length > 0) {
      const fromRaw = parseContactIdPayload(input.raw);
      if (fromRaw) return fromRaw;
    }
    account = String(input.account || '0001').replace(/[^0-9A-Za-z]/g, '').slice(0, 8).padStart(4, '0').toUpperCase();
    messageType = String(input.messageType || '18').slice(0, 2);
    qualifierRaw = String(input.qualifier || '').trim().toUpperCase();
    if (qualifierRaw === 'E') qualifierRaw = '1';
    if (qualifierRaw === 'R') qualifierRaw = '3';
    eventCode = String(input.eventCode || '').replace(/[^0-9]/g, '').slice(0, 3).padStart(3, '0');
    partition = String(input.partition || '01').replace(/[^0-9]/g, '').slice(0, 2).padStart(2, '0');
    zoneOrUser = String(input.zoneOrUser || '001').replace(/[^0-9]/g, '').slice(0, 3).padStart(3, '0');

    if (!['1', '3', '6'].includes(qualifierRaw) || eventCode.length !== 3) {
      return null;
    }
    rawString = `${account} ${messageType} ${qualifierRaw} ${eventCode} ${partition} ${zoneOrUser}`;
  } else {
    return null;
  }

  const qualifier = qualifierRaw as '1' | '3' | '6';
  const entry = CONTACT_ID_CATALOG[eventCode];
  const qualifierLabel =
    qualifier === '1' ? 'Novo Evento / Abertura' :
    qualifier === '3' ? 'Restauração / Fechamento' :
    'Relatório de Status';

  return {
    raw: rawString,
    account,
    messageType,
    qualifier,
    qualifierLabel,
    eventCode,
    eventDescription: entry?.description || `Evento Contact ID ${eventCode}`,
    partition,
    zoneOrUser,
  };
}

interface AlarmStoreSingleton {
  state: AlarmLogicalState;
  config: AlarmConfigState;
  events: AlarmEventRecord[];
  listeners: Set<(payload: { type: string; state: AlarmLogicalState; event?: AlarmEventRecord }) => void>;
}

const globalForAlarm = globalThis as unknown as { __connectidAlarmStore?: AlarmStoreSingleton };

function createInitialStore(): AlarmStoreSingleton {
  const now = Date.now();
  const t1 = new Date(now - 1000 * 60 * 45).toISOString();
  const t2 = new Date(now - 1000 * 60 * 180).toISOString();
  const t3 = new Date(now - 1000 * 60 * 540).toISOString();

  const initialEvents: AlarmEventRecord[] = [
    {
      id: `cid-${now - 1}`,
      source: 'contact-id',
      action: 'disarm',
      type: 'disarmed',
      title: 'Desarme por Usuário (CID 401)',
      message: 'Sistema desarmado logicamente após evento Contact ID 1 401 (Usuário 001)',
      severity: 'info',
      user: 'Usuário 001',
      zone: 'Partição 01 · Todas as zonas',
      partition: '01',
      timestamp: t1,
      displayTime: formatDisplayTime(t1),
      contactId: {
        raw: '1234 18 1 401 01 001',
        account: '1234',
        messageType: '18',
        qualifier: '1',
        qualifierLabel: 'Novo Evento / Abertura',
        eventCode: '401',
        eventDescription: 'Arme / Desarme por Usuário',
        partition: '01',
        zoneOrUser: '001',
      },
    },
    {
      id: `cid-${now - 2}`,
      source: 'contact-id',
      action: 'arm',
      type: 'armed',
      title: 'Arme por Usuário (CID 401)',
      message: 'Sistema armado logicamente após evento Contact ID 3 401 (Usuário 001)',
      severity: 'info',
      user: 'Usuário 001',
      zone: 'Partição 01 · Todas as zonas',
      partition: '01',
      timestamp: t2,
      displayTime: formatDisplayTime(t2),
      contactId: {
        raw: '1234 18 3 401 01 001',
        account: '1234',
        messageType: '18',
        qualifier: '3',
        qualifierLabel: 'Restauração / Fechamento',
        eventCode: '401',
        eventDescription: 'Arme / Desarme por Usuário',
        partition: '01',
        zoneOrUser: '001',
      },
    },
    {
      id: `cid-${now - 3}`,
      source: 'contact-id',
      action: 'status',
      type: 'status',
      title: 'Teste Periódico da Central (CID 602)',
      message: 'Supervisão Contact ID recebida sem falhas',
      severity: 'info',
      user: 'Central Contact ID',
      zone: 'Partição 01',
      partition: '01',
      timestamp: t3,
      displayTime: formatDisplayTime(t3),
      contactId: {
        raw: '1234 18 1 602 01 000',
        account: '1234',
        messageType: '18',
        qualifier: '1',
        qualifierLabel: 'Novo Evento / Abertura',
        eventCode: '602',
        eventDescription: 'Teste Periódico da Central',
        partition: '01',
        zoneOrUser: '000',
      },
    },
  ];

  return {
    state: {
      status: 'disarmed',
      zone: 'Partição 01 · Todas as zonas',
      partition: '01',
      lastUser: 'Usuário 001',
      lastEventAt: t1,
      logicalOnly: true,
      lastContactIdCode: '401',
    },
    config: {
      brand: 'Intelbras',
      type: 'Central Monitorada 24h (Contact ID)',
      model: 'AMT 8000 Full Wireless',
      apiUrl: '',
      apiKey: '',
      zonesCount: 8,
      updatedAt: t1,
      lastUpdatedBy: 'Master Admin',
    },
    events: initialEvents,
    listeners: new Set(),
  };
}

function getStore(): AlarmStoreSingleton {
  if (!globalForAlarm.__connectidAlarmStore) {
    globalForAlarm.__connectidAlarmStore = createInitialStore();
  }
  return globalForAlarm.__connectidAlarmStore;
}

function notifyListeners(payload: { type: string; state: AlarmLogicalState; event?: AlarmEventRecord }) {
  const store = getStore();
  for (const listener of store.listeners) {
    try {
      listener(payload);
    } catch {
      // ignora listener fechado
    }
  }
}

export function subscribeAlarmUpdates(
  listener: (payload: { type: string; state: AlarmLogicalState; event?: AlarmEventRecord }) => void
): () => void {
  const store = getStore();
  store.listeners.add(listener);
  return () => {
    store.listeners.delete(listener);
  };
}

export function isControlTokenConfigured(): boolean {
  return Boolean(process.env.ALARM_CONTROL_TOKEN && process.env.ALARM_CONTROL_TOKEN.trim().length > 0);
}

export function verifyAlarmControlToken(req: NextRequest): { authorized: boolean; tokenRequired: boolean } {
  const expected = process.env.ALARM_CONTROL_TOKEN?.trim();
  if (!expected) {
    return { authorized: true, tokenRequired: false };
  }

  const authHeader = req.headers.get('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerToken = req.headers.get('x-alarm-token')?.trim() || '';
  const provided = bearerToken || headerToken;

  if (!provided) {
    return { authorized: false, tokenRequired: true };
  }

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return { authorized: false, tokenRequired: true };
  }

  const match = crypto.timingSafeEqual(expectedBuf, providedBuf);
  return { authorized: match, tokenRequired: true };
}

export function getAlarmPublicStatus() {
  const store = getStore();
  return {
    ...store.state,
    totalEvents: store.events.length,
    tokenProtected: isControlTokenConfigured(),
  };
}

export function getAlarmEvents(limit = 50): AlarmEventRecord[] {
  const store = getStore();
  const safeLimit = Math.max(1, Math.min(200, limit));
  return store.events.slice(0, safeLimit);
}

export function getAlarmSettings(): AlarmConfigState {
  const store = getStore();
  return {
    ...store.config,
    apiKey: store.config.apiKey ? '••••••••' : '',
  };
}

export function updateAlarmSettings(partial: Partial<AlarmConfigState>): AlarmConfigState {
  const store = getStore();

  let sanitizedApiUrl = store.config.apiUrl;
  if (typeof partial.apiUrl === 'string') {
    const trimmed = partial.apiUrl.trim();
    if (trimmed === '') {
      sanitizedApiUrl = '';
    } else {
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          sanitizedApiUrl = parsed.toString();
        }
      } catch {
        // mantém valor anterior se URL inválida
      }
    }
  }

  const nextApiKey =
    typeof partial.apiKey === 'string' && partial.apiKey !== '••••••••'
      ? partial.apiKey.trim().slice(0, 256)
      : store.config.apiKey;

  store.config = {
    brand: typeof partial.brand === 'string' ? partial.brand.trim().slice(0, 80) || store.config.brand : store.config.brand,
    type: typeof partial.type === 'string' ? partial.type.trim().slice(0, 120) || store.config.type : store.config.type,
    model: typeof partial.model === 'string' ? partial.model.trim().slice(0, 100) : store.config.model,
    apiUrl: sanitizedApiUrl,
    apiKey: nextApiKey,
    zonesCount:
      typeof partial.zonesCount === 'number' && Number.isFinite(partial.zonesCount)
        ? Math.max(1, Math.min(128, Math.round(partial.zonesCount)))
        : store.config.zonesCount,
    updatedAt: new Date().toISOString(),
    lastUpdatedBy:
      typeof partial.lastUpdatedBy === 'string'
        ? partial.lastUpdatedBy.trim().slice(0, 80)
        : 'Master Admin',
  };

  return getAlarmSettings();
}

export function applyLogicalAlarmCommand(params: {
  action: 'arm' | 'disarm' | 'partial';
  zone?: string;
  user?: string;
  partition?: string;
}): { state: AlarmLogicalState; event: AlarmEventRecord } {
  const store = getStore();
  const nowIso = new Date().toISOString();
  const safeZone = (params.zone || 'Todas as zonas').trim().slice(0, 100);
  const safeUser = (params.user || 'Painel Web').trim().slice(0, 80);
  const safePartition = (params.partition || '01').replace(/[^0-9]/g, '').slice(0, 2).padStart(2, '0');

  const nextStatus: AlarmLogicalStatus =
    params.action === 'arm' ? 'armed' :
    params.action === 'partial' ? 'partial' :
    'disarmed';

  const cidCode = params.action === 'partial' ? '441' : '407';
  const cidQualifier: '1' | '3' = params.action === 'disarm' ? '1' : '3';

  const title =
    params.action === 'arm' ? 'Arme Lógico Total (Painel)' :
    params.action === 'partial' ? 'Arme Lógico Parcial (Painel)' :
    'Desarme Lógico (Painel)';

  const message =
    params.action === 'arm'
      ? `Estado lógico alterado para ARMADO por ${safeUser} (${safeZone}). Não envia comando físico.`
      : params.action === 'partial'
        ? `Estado lógico alterado para ARME PARCIAL por ${safeUser} (${safeZone}). Não envia comando físico.`
        : `Estado lógico alterado para DESARMADO por ${safeUser} (${safeZone}). Não envia comando físico.`;

  const event: AlarmEventRecord = {
    id: `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    source: 'panel-command',
    action: params.action,
    type: nextStatus,
    title,
    message,
    severity: 'info',
    user: safeUser,
    zone: safeZone,
    partition: safePartition,
    timestamp: nowIso,
    displayTime: formatDisplayTime(nowIso),
    contactId: {
      raw: `0001 18 ${cidQualifier} ${cidCode} ${safePartition} 001`,
      account: '0001',
      messageType: '18',
      qualifier: cidQualifier,
      qualifierLabel: cidQualifier === '3' ? 'Restauração / Fechamento' : 'Novo Evento / Abertura',
      eventCode: cidCode,
      eventDescription: CONTACT_ID_CATALOG[cidCode]?.description || 'Arme / Desarme Remoto',
      partition: safePartition,
      zoneOrUser: '001',
    },
  };

  store.state = {
    status: nextStatus,
    zone: safeZone,
    partition: safePartition,
    lastUser: safeUser,
    lastEventAt: nowIso,
    logicalOnly: true,
    lastContactIdCode: cidCode,
  };

  store.events.unshift(event);
  if (store.events.length > 200) {
    store.events = store.events.slice(0, 200);
  }

  notifyListeners({ type: 'state-update', state: store.state, event });
  return { state: store.state, event };
}

export function ingestContactIdEvent(parsed: ParsedContactId): {
  state: AlarmLogicalState;
  event: AlarmEventRecord;
} {
  const store = getStore();
  const nowIso = new Date().toISOString();
  const entry = CONTACT_ID_CATALOG[parsed.eventCode];
  const kind = entry?.kind || 'status';

  let action: AlarmEventRecord['action'] = 'status';
  let type: AlarmEventRecord['type'] = 'status';
  let severity: AlarmEventSeverity = entry?.severity || 'info';
  let nextStatus: AlarmLogicalStatus = store.state.status;
  let title = `${parsed.eventDescription} (CID ${parsed.eventCode})`;
  let message = `Conta ${parsed.account} · Partição ${parsed.partition} · Zona/Usuário ${parsed.zoneOrUser}`;

  if (kind === 'arm_disarm') {
    if (parsed.qualifier === '3') {
      nextStatus = 'armed';
      action = 'arm';
      type = 'armed';
      title = `Arme via Contact ID (${parsed.eventCode})`;
      message = `Central reportou fechamento na partição ${parsed.partition} (Usuário ${parsed.zoneOrUser}).`;
    } else if (parsed.qualifier === '1') {
      nextStatus = 'disarmed';
      action = 'disarm';
      type = 'disarmed';
      title = `Desarme via Contact ID (${parsed.eventCode})`;
      message = `Central reportou abertura na partição ${parsed.partition} (Usuário ${parsed.zoneOrUser}).`;
    }
  } else if (kind === 'partial_arm_disarm') {
    if (parsed.qualifier === '3') {
      nextStatus = 'partial';
      action = 'partial';
      type = 'partial';
      title = `Arme Parcial via Contact ID (${parsed.eventCode})`;
      message = `Central reportou arme parcial na partição ${parsed.partition} (Usuário ${parsed.zoneOrUser}).`;
    } else if (parsed.qualifier === '1') {
      nextStatus = 'disarmed';
      action = 'disarm';
      type = 'disarmed';
      title = `Desarme Parcial via Contact ID (${parsed.eventCode})`;
      message = `Central reportou desarme na partição ${parsed.partition} (Usuário ${parsed.zoneOrUser}).`;
    }
  } else if (kind === 'alarm') {
    action = 'alert';
    type = 'alert';
    severity = parsed.qualifier === '3' ? 'info' : 'critical';
    title =
      parsed.qualifier === '3'
        ? `Restauração: ${parsed.eventDescription} (CID ${parsed.eventCode})`
        : `ALERTA: ${parsed.eventDescription} (CID ${parsed.eventCode})`;
    message =
      parsed.qualifier === '3'
        ? `Zona ${parsed.zoneOrUser} restaurada na partição ${parsed.partition}.`
        : `Disparo detectado na Zona ${parsed.zoneOrUser} (Partição ${parsed.partition}).`;
  } else if (kind === 'trouble') {
    action = 'alert';
    type = 'alert';
    severity = parsed.qualifier === '3' ? 'info' : 'warning';
    title =
      parsed.qualifier === '3'
        ? `Restauração Técnica: ${parsed.eventDescription}`
        : `Aviso Técnico: ${parsed.eventDescription}`;
  }

  const actor =
    kind === 'arm_disarm' || kind === 'partial_arm_disarm'
      ? `Usuário ${parsed.zoneOrUser} (CID)`
      : `Central ${parsed.account} (Zona ${parsed.zoneOrUser})`;

  const zoneLabel = `Partição ${parsed.partition} · ${
    kind === 'arm_disarm' || kind === 'partial_arm_disarm'
      ? `Usuário ${parsed.zoneOrUser}`
      : `Zona ${parsed.zoneOrUser}`
  }`;

  const event: AlarmEventRecord = {
    id: `cid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    source: 'contact-id',
    action,
    type,
    title,
    message,
    severity,
    user: actor,
    zone: zoneLabel,
    partition: parsed.partition,
    timestamp: nowIso,
    displayTime: formatDisplayTime(nowIso),
    contactId: parsed,
  };

  store.state = {
    status: nextStatus,
    zone: zoneLabel,
    partition: parsed.partition,
    lastUser: actor,
    lastEventAt: nowIso,
    logicalOnly: true,
    lastContactIdCode: parsed.eventCode,
  };

  store.events.unshift(event);
  if (store.events.length > 200) {
    store.events = store.events.slice(0, 200);
  }

  notifyListeners({ type: 'contact-id-event', state: store.state, event });
  return { state: store.state, event };
}
