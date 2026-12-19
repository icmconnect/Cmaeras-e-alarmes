'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface AlarmConfig {
  brand: string;
  type: string;
  model: string;
  apiUrl?: string;
  apiKey?: string;
  zonesCount?: number;
}

export interface ContactIdMeta {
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

export interface AlarmLog {
  id: string;
  source?: 'contact-id' | 'panel-command' | 'system';
  action: 'arm' | 'disarm' | 'partial' | 'alert' | 'status';
  type?: 'armed' | 'disarmed' | 'partial' | 'alert' | 'status';
  title?: string;
  message?: string;
  severity?: 'info' | 'warning' | 'critical';
  user: string;
  timestamp: string;
  displayTime?: string;
  zone: string;
  partition?: string;
  contactId?: ContactIdMeta;
}

export type AlarmStatus = 'armed' | 'disarmed' | 'partial';

interface AlarmContextType {
  config: AlarmConfig;
  status: AlarmStatus;
  logicalOnly: boolean;
  partition: string;
  lastUser: string;
  lastEventAt: string | null;
  lastContactIdCode: string | null;
  liveConnected: boolean;
  tokenProtected: boolean;
  tokenRequired: boolean;
  controlToken: string;
  setControlToken: (token: string) => void;
  isCardOpen: boolean;
  history: AlarmLog[];
  events: AlarmLog[];
  loading: boolean;
  message: string | null;
  error: string | null;
  openCard: () => void;
  closeCard: () => void;
  toggleCard: () => void;
  refreshEvents: (tokenOverride?: string) => Promise<void>;
  armAlarm: (zone?: string, user?: string, partition?: string) => Promise<boolean>;
  partialArmAlarm: (zone?: string, user?: string, partition?: string) => Promise<boolean>;
  disarmAlarm: (zone?: string, user?: string, partition?: string) => Promise<boolean>;
  sendContactIdEvent: (payload: string | {
    raw?: string;
    account?: string;
    qualifier?: '1' | '3' | '6';
    eventCode?: string;
    partition?: string;
    zoneOrUser?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateConfig: (newConfig: Partial<AlarmConfig>) => Promise<boolean>;
}

const DEFAULT_CONFIG: AlarmConfig = {
  brand: 'Intelbras',
  type: 'Central Monitorada 24h (Contact ID)',
  model: 'AMT 8000 Full Wireless',
  apiUrl: '',
  apiKey: '',
  zonesCount: 8,
};

const AlarmContext = createContext<AlarmContextType | undefined>(undefined);

function mapServerEvent(raw: any): AlarmLog {
  return {
    id: String(raw.id || `${Date.now()}`),
    source: raw.source || 'panel-command',
    action: raw.action || 'status',
    type: raw.type || 'status',
    title: raw.title,
    message: raw.message,
    severity: raw.severity || 'info',
    user: raw.user || 'Sistema',
    timestamp: raw.displayTime || raw.timestamp || 'Agora',
    displayTime: raw.displayTime,
    zone: raw.zone || 'Partição 01',
    partition: raw.partition || '01',
    contactId: raw.contactId,
  };
}

export function AlarmProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<AlarmConfig>(DEFAULT_CONFIG);
  const [status, setStatus] = useState<AlarmStatus>('disarmed');
  const [logicalOnly, setLogicalOnly] = useState(true);
  const [partition, setPartition] = useState('01');
  const [lastUser, setLastUser] = useState('Sistema');
  const [lastEventAt, setLastEventAt] = useState<string | null>(null);
  const [lastContactIdCode, setLastContactIdCode] = useState<string | null>(null);

  const [liveConnected, setLiveConnected] = useState(false);
  const [tokenProtected, setTokenProtected] = useState(false);
  const [tokenRequired, setTokenRequired] = useState(false);
  const [controlToken, setControlTokenState] = useState('');

  const [isCardOpen, setIsCardOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<AlarmLog[]>([]);

  const buildHeaders = useCallback(
    (tokenOverride?: string): Record<string, string> => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      const effectiveToken = (tokenOverride ?? controlToken).trim();
      if (effectiveToken) {
        headers['Authorization'] = `Bearer ${effectiveToken}`;
      }
      return headers;
    },
    [controlToken]
  );

  const applyServerState = useCallback((stateData: any) => {
    if (!stateData) return;
    if (stateData.status === 'armed' || stateData.status === 'disarmed' || stateData.status === 'partial') {
      setStatus(stateData.status);
    }
    if (typeof stateData.logicalOnly === 'boolean') {
      setLogicalOnly(stateData.logicalOnly);
    }
    if (typeof stateData.partition === 'string') {
      setPartition(stateData.partition);
    }
    if (typeof stateData.lastUser === 'string') {
      setLastUser(stateData.lastUser);
    }
    if (typeof stateData.lastEventAt === 'string') {
      setLastEventAt(stateData.lastEventAt);
    }
    if (typeof stateData.lastContactIdCode === 'string') {
      setLastContactIdCode(stateData.lastContactIdCode);
    }
  }, []);

  const refreshEvents = useCallback(
    async (tokenOverride?: string) => {
      try {
        const res = await fetch('/api/alarm/events?limit=50', {
          headers: buildHeaders(tokenOverride),
          cache: 'no-store',
        });

        if (res.status === 401) {
          setTokenProtected(true);
          setTokenRequired(true);
          return;
        }

        if (res.ok) {
          const data = await res.json();
          setTokenRequired(false);
          if (typeof data.tokenProtected === 'boolean') {
            setTokenProtected(data.tokenProtected);
          }
          if (data.state) {
            applyServerState(data.state);
          }
          if (Array.isArray(data.events)) {
            setHistory(data.events.map(mapServerEvent));
          }
        }
      } catch {
        // Mantém estado atual em caso de indisponibilidade transitória
      }
    },
    [applyServerState, buildHeaders]
  );

  const setControlToken = useCallback(
    (nextToken: string) => {
      setControlTokenState(nextToken);
      setError(null);
      void refreshEvents(nextToken);
    },
    [refreshEvents]
  );

  // Carregamento inicial: configurações, status público e eventos Contact ID
  useEffect(() => {
    let active = true;

    async function loadInitialStatusAndEvents() {
      try {
        const [settingsRes, statusRes] = await Promise.all([
          fetch('/api/alarm/settings', { cache: 'no-store' }),
          fetch('/api/alarm/status', { cache: 'no-store' }),
        ]);

        if (!active) return;

        if (settingsRes.ok) {
          const settingsData = await settingsRes.json();
          if (settingsData?.config) {
            setConfig(settingsData.config);
          }
        }

        if (statusRes.ok) {
          const statusData = await statusRes.json();
          if (statusData?.state) {
            applyServerState(statusData.state);
          }
          if (typeof statusData?.tokenProtected === 'boolean') {
            setTokenProtected(statusData.tokenProtected);
          }
        }

        await refreshEvents();
      } catch {
        // Ignora erro inicial se offline
      }
    }

    void loadInitialStatusAndEvents();
    return () => {
      active = false;
    };
  }, [applyServerState, refreshEvents]);

  // Assinatura em tempo real via fetch SSE (evita token em query string)
  useEffect(() => {
    if (tokenProtected && !controlToken.trim()) {
      return;
    }

    const controller = new AbortController();
    let closed = false;

    async function connectStream() {
      try {
        const res = await fetch('/api/alarm/stream', {
          headers: buildHeaders(),
          signal: controller.signal,
          cache: 'no-store',
        });

        if (res.status === 401) {
          if (!closed) {
            setTokenRequired(true);
            setLiveConnected(false);
          }
          return;
        }

        if (!res.ok || !res.body) {
          if (!closed) setLiveConnected(false);
          return;
        }

        if (!closed) {
          setLiveConnected(true);
          setTokenRequired(false);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (!closed) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() || '';

          for (const frame of frames) {
            const lines = frame.split('\n');
            let eventName = 'message';
            let dataLine = '';

            for (const line of lines) {
              if (line.startsWith('event:')) {
                eventName = line.slice(6).trim();
              } else if (line.startsWith('data:')) {
                dataLine += line.slice(5).trim();
              }
            }

            if (!dataLine) continue;

            try {
              const payload = JSON.parse(dataLine);
              if (eventName === 'connected' && payload.state) {
                applyServerState(payload.state);
              } else if (eventName === 'alarm') {
                if (payload.state) {
                  applyServerState(payload.state);
                }
                if (payload.event) {
                  const mapped = mapServerEvent(payload.event);
                  setHistory((prev) => {
                    if (prev.some((item) => item.id === mapped.id)) return prev;
                    return [mapped, ...prev].slice(0, 100);
                  });
                }
              }
            } catch {
              // Ignora frame malformado
            }
          }
        }
      } catch {
        if (!closed) {
          setLiveConnected(false);
        }
      }
    }

    void connectStream();

    return () => {
      closed = true;
      controller.abort();
      setLiveConnected(false);
    };
  }, [applyServerState, buildHeaders, controlToken, tokenProtected]);

  const openCard = () => setIsCardOpen(true);
  const closeCard = () => setIsCardOpen(false);
  const toggleCard = () => setIsCardOpen((prev) => !prev);

  const sendControlCommand = async (
    action: 'arm' | 'partial' | 'disarm',
    zone: string = 'Todas as zonas',
    user: string = 'Cliente',
    targetPartition: string = partition || '01'
  ): Promise<boolean> => {
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch('/api/alarm/control', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({ action, zone, user, partition: targetPartition }),
      });
      const data = await res.json();

      if (res.status === 401) {
        setTokenProtected(true);
        setTokenRequired(true);
        setError(data?.error || 'Token de controle (ALARM_CONTROL_TOKEN) obrigatório.');
        return false;
      }

      if (!res.ok || !data.success) {
        setError(data?.error || 'Não foi possível executar o comando lógico.');
        return false;
      }

      if (data.state) {
        applyServerState(data.state);
      }
      if (data.event) {
        const mapped = mapServerEvent(data.event);
        setHistory((prev) => {
          if (prev.some((item) => item.id === mapped.id)) return prev;
          return [mapped, ...prev].slice(0, 100);
        });
      }

      const successLabel =
        action === 'arm'
          ? 'Estado lógico alterado para ARMADO.'
          : action === 'partial'
            ? 'Estado lógico alterado para ARME PARCIAL.'
            : 'Estado lógico alterado para DESARMADO.';
      setMessage(successLabel);
      return true;
    } catch {
      setError('Falha de comunicação com o servidor de alarme.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const armAlarm = (zone?: string, user?: string, targetPartition?: string) =>
    sendControlCommand('arm', zone, user, targetPartition);

  const partialArmAlarm = (zone?: string, user?: string, targetPartition?: string) =>
    sendControlCommand('partial', zone, user, targetPartition);

  const disarmAlarm = (zone?: string, user?: string, targetPartition?: string) =>
    sendControlCommand('disarm', zone, user, targetPartition);

  const sendContactIdEvent: AlarmContextType['sendContactIdEvent'] = async (payload) => {
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const bodyPayload = typeof payload === 'string' ? { raw: payload } : payload;
      const res = await fetch('/api/alarm/contact-id', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(bodyPayload),
      });
      const data = await res.json();

      if (res.status === 401) {
        setTokenProtected(true);
        setTokenRequired(true);
        const errMsg = data?.error || 'Token obrigatório para enviar evento Contact ID.';
        setError(errMsg);
        return { ok: false, error: errMsg };
      }

      if (!res.ok || !data.success) {
        const errMsg = data?.error || 'Falha ao processar frame Contact ID.';
        setError(errMsg);
        return { ok: false, error: errMsg };
      }

      if (data.state) {
        applyServerState(data.state);
      }
      if (data.event) {
        const mapped = mapServerEvent(data.event);
        setHistory((prev) => {
          if (prev.some((item) => item.id === mapped.id)) return prev;
          return [mapped, ...prev].slice(0, 100);
        });
      }
      setMessage(`Evento Contact ID ${data.parsed?.eventCode || ''} registrado com sucesso.`);
      return { ok: true };
    } catch {
      const errMsg = 'Erro de rede ao enviar evento Contact ID.';
      setError(errMsg);
      return { ok: false, error: errMsg };
    } finally {
      setLoading(false);
    }
  };

  const updateConfig = async (newConfig: Partial<AlarmConfig>) => {
    const updated = { ...config, ...newConfig };
    setConfig(updated);
    try {
      const res = await fetch('/api/alarm/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.config) {
          setConfig(data.config);
        }
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  return (
    <AlarmContext.Provider
      value={{
        config,
        status,
        logicalOnly,
        partition,
        lastUser,
        lastEventAt,
        lastContactIdCode,
        liveConnected,
        tokenProtected,
        tokenRequired,
        controlToken,
        setControlToken,
        isCardOpen,
        history,
        events: history,
        loading,
        message,
        error,
        openCard,
        closeCard,
        toggleCard,
        refreshEvents,
        armAlarm,
        partialArmAlarm,
        disarmAlarm,
        sendContactIdEvent,
        updateConfig,
      }}
    >
      {children}
    </AlarmContext.Provider>
  );
}

export function useAlarm() {
  const context = useContext(AlarmContext);
  if (!context) {
    throw new Error('useAlarm must be used within an AlarmProvider');
  }
  return context;
}
