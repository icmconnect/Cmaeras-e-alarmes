'use client';

import React, { useState, useEffect } from 'react';
import { 
  Bot, Plus, Play, Pause, Trash2, Video, Bell, 
  Car, UserCheck, Flame, ShieldAlert, Cpu, Sparkles, 
  Activity, CheckCircle2, Sliders, RefreshCw, X, ArrowRight
} from 'lucide-react';

interface AutomationRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  trigger: {
    type: string;
    deviceId?: string;
    eventType: string;
    schedule?: { time: string };
  };
  actions: Array<{ type: string; message?: string; command?: string }>;
  triggerCount: number;
  lastTriggered?: string | null;
}

interface AutomationEvent {
  id: string;
  deviceId: string;
  deviceName: string;
  type: string;
  topic: string;
  severity: string;
  timestamp: string;
  details: string;
}

export default function AutomationView() {
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [events, setEvents] = useState<AutomationEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'rules' | 'events' | 'mqtt'>('rules');

  // New Rule form state
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleDesc, setNewRuleDesc] = useState('');
  const [newRuleEventType, setNewRuleEventType] = useState('movimento');
  const [newRuleDevice, setNewRuleDevice] = useState('2439e493d46d');
  const [newRuleActionMsg, setNewRuleActionMsg] = useState('Alerta de segurança disparado!');

  const refreshData = async () => {
    setLoading(true);
    try {
      const [rulesRes, eventsRes] = await Promise.all([
        fetch('/api/automation/rules'),
        fetch('/api/automation/events')
      ]);
      const rulesData = await rulesRes.json();
      const eventsData = await eventsRes.json();
      if (rulesData.success) setRules(rulesData.data);
      if (eventsData.success) setEvents(eventsData.data);
    } catch (err) {
      console.error("Erro ao carregar dados de automação:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [rulesRes, eventsRes] = await Promise.all([
          fetch('/api/automation/rules'),
          fetch('/api/automation/events')
        ]);
        const rulesData = await rulesRes.json();
        const eventsData = await eventsRes.json();
        if (active) {
          if (rulesData.success) setRules(rulesData.data);
          if (eventsData.success) setEvents(eventsData.data);
          setLoading(false);
        }
      } catch (err) {
        console.error("Erro ao carregar dados de automação:", err);
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const handleToggle = async (ruleId: string, currentStatus: boolean) => {
    try {
      setRules(prev => prev.map(r => r.id === ruleId ? { ...r, enabled: !currentStatus } : r));
      await fetch('/api/automation/rules', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ruleId, enabled: !currentStatus })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (ruleId: string) => {
    try {
      setRules(prev => prev.filter(r => r.id !== ruleId));
      await fetch(`/api/automation/rules?id=${ruleId}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName) return;

    try {
      const res = await fetch('/api/automation/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newRuleName,
          description: newRuleDesc,
          enabled: true,
          trigger: {
            type: 'event',
            deviceId: newRuleDevice,
            eventType: newRuleEventType
          },
          actions: [
            { type: 'notify', message: newRuleActionMsg }
          ]
        })
      });
      const data = await res.json();
      if (data.success) {
        setRules(prev => [data.data, ...prev]);
        setIsModalOpen(false);
        setNewRuleName('');
        setNewRuleDesc('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'movimento': return <Activity className="w-4 h-4 text-amber-500" />;
      case 'pessoa': return <UserCheck className="w-4 h-4 text-blue-500" />;
      case 'veiculo': return <Car className="w-4 h-4 text-emerald-500" />;
      case 'face': return <Sparkles className="w-4 h-4 text-purple-500" />;
      case 'alarme': return <ShieldAlert className="w-4 h-4 text-red-500" />;
      default: return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2.5">
            <Bot className="w-7 h-7 text-brand-primary" />
            Automação & Eventos IoT
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Motor de regras inteligentes integrado com MQTT, Webhooks e inteligência de vídeo das câmeras ConnectID.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('rules')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'rules' ? 'bg-white text-brand-primary shadow-xs font-bold' : 'text-gray-600'
              }`}
            >
              Regras ({rules.length})
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'events' ? 'bg-white text-brand-primary shadow-xs font-bold' : 'text-gray-600'
              }`}
            >
              Eventos ({events.length})
            </button>
            <button
              onClick={() => setActiveTab('mqtt')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'mqtt' ? 'bg-white text-brand-primary shadow-xs font-bold' : 'text-gray-600'
              }`}
            >
              Broker MQTT
            </button>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-brand-primary hover:bg-brand-light text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            Nova Automação
          </button>
        </div>
      </div>

      {/* Tab: Regras de Automação */}
      {activeTab === 'rules' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rules.map((rule) => (
            <div 
              key={rule.id}
              className={`bg-white rounded-2xl p-5 border transition-all duration-200 shadow-sm flex flex-col justify-between ${
                rule.enabled ? 'border-blue-100 hover:border-blue-300' : 'border-gray-200 opacity-70'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      rule.enabled ? 'bg-blue-50 text-brand-primary' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {getEventIcon(rule.trigger.eventType)}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-gray-800 leading-snug">{rule.name}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        rule.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {rule.enabled ? 'Ativa' : 'Pausada'}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggle(rule.id, rule.enabled)}
                    className="text-gray-400 hover:text-gray-600 p-1"
                    title={rule.enabled ? 'Desativar' : 'Ativar'}
                  >
                    {rule.enabled ? <Pause className="w-4 h-4 text-emerald-600" /> : <Play className="w-4 h-4 text-gray-400" />}
                  </button>
                </div>

                <p className="text-xs text-gray-500 mb-4 line-clamp-2">{rule.description}</p>

                {/* Condição SE -> ENTÃO */}
                <div className="space-y-2 bg-gray-50/80 p-3 rounded-xl text-xs border border-gray-100 mb-4">
                  <div className="flex items-center gap-1.5 text-gray-700">
                    <span className="font-mono text-[10px] bg-blue-100 text-brand-primary font-bold px-1.5 py-0.5 rounded">SE</span>
                    <span>Evento <strong>{rule.trigger.eventType}</strong> {rule.trigger.deviceId && `em (${rule.trigger.deviceId.slice(0, 8)}...)`}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-700">
                    <span className="font-mono text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">ENTÃO</span>
                    <span>{rule.actions[0]?.message || 'Disparar ação programada'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-400">
                <span>Disparos: <strong className="text-gray-600">{rule.triggerCount}</strong></span>
                <button
                  onClick={() => handleDelete(rule.id)}
                  className="text-red-400 hover:text-red-600 p-1 transition"
                  title="Excluir regra"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Eventos em Tempo Real */}
      {activeTab === 'events' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-800">Histórico de Eventos e Disparos</h2>
            <button onClick={refreshData} className="text-xs text-brand-primary flex items-center gap-1 hover:underline">
              <RefreshCw className="w-3.5 h-3.5" /> Atualizar
            </button>
          </div>

          <div className="space-y-3">
            {events.map((evt) => (
              <div key={evt.id} className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/60 flex items-center justify-between gap-4 hover:bg-gray-50 transition">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
                    {getEventIcon(evt.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-gray-800">{evt.deviceName}</span>
                      <span className="text-[10px] font-mono bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded">
                        {evt.type.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{evt.details}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] font-mono text-gray-400 block">
                    {new Date(evt.timestamp).toLocaleTimeString('pt-BR')}
                  </span>
                  <span className="text-[9px] font-mono text-gray-400">{evt.topic}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Broker MQTT & ONVIF */}
      {activeTab === 'mqtt' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-brand-primary" /> Integração MQTT & Protocolo ONVIF
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Configurações de telemetria e tópicos assíncronos para sensores e DVRs.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Broker Ativo · Conectado
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
              <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Tópicos Assinados</h3>
              <ul className="space-y-1.5 text-xs font-mono text-gray-600">
                <li className="bg-white p-2 rounded border border-gray-100">automacao/cameras/+/eventos/movimento</li>
                <li className="bg-white p-2 rounded border border-gray-100">automacao/cameras/+/eventos/pessoa</li>
                <li className="bg-white p-2 rounded border border-gray-100">automacao/cameras/+/eventos/veiculo</li>
                <li className="bg-white p-2 rounded border border-gray-100">automacao/cameras/+/eventos/face</li>
                <li className="bg-white p-2 rounded border border-gray-100">automacao/alarme/status</li>
              </ul>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
              <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Parâmetros de Conexão</h3>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-gray-400 block text-[10px]">HOST / BROKER</span>
                  <span className="font-mono font-bold text-gray-800">wss://mqtt.connectid.click:8084/mqtt</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px]">STREAM SERVER</span>
                  <span className="font-mono font-bold text-gray-800">https://connect-363.servicestream.io:8060</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px]">QoS</span>
                  <span className="font-mono font-bold text-gray-800">QoS 1 (At least once)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Criar Regra */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateRule} className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-blue-100">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Plus className="w-5 h-5 text-brand-primary" /> Nova Regra de Automação
              </h2>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Nome da Regra</label>
              <input
                type="text"
                required
                value={newRuleName}
                onChange={(e) => setNewRuleName(e.target.value)}
                placeholder="Ex: Alerta de Invasão Noturna"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-xs outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Descrição</label>
              <input
                type="text"
                value={newRuleDesc}
                onChange={(e) => setNewRuleDesc(e.target.value)}
                placeholder="Explique quando e por que esta regra roda..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-xs outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Tipo de Evento Gatilho</label>
                <select
                  value={newRuleEventType}
                  onChange={(e) => setNewRuleEventType(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-xs outline-none focus:ring-2 focus:ring-brand-primary"
                >
                  <option value="movimento">Movimento</option>
                  <option value="pessoa">Pessoa Detectada</option>
                  <option value="veiculo">Veículo</option>
                  <option value="face">Reconhecimento Facial</option>
                  <option value="alarme">Disparo de Alarme</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Câmera de Origem</label>
                <select
                  value={newRuleDevice}
                  onChange={(e) => setNewRuleDevice(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-xs outline-none focus:ring-2 focus:ring-brand-primary"
                >
                  <option value="107c9326e906">GR Team (Garça)</option>
                  <option value="5f596bf60441">Academia (Garça)</option>
                  <option value="d6ad53dbc0aa">Corredor Lateral (Gália)</option>
                  <option value="2439e493d46d">Entrada Rua (Gália)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Mensagem de Notificação / Ação</label>
              <input
                type="text"
                required
                value={newRuleActionMsg}
                onChange={(e) => setNewRuleActionMsg(e.target.value)}
                placeholder="Ex: Notificar aplicativo e acionar holofote"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-xs outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-xs text-gray-600 hover:bg-gray-100 rounded-xl transition font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs bg-brand-primary hover:bg-brand-light text-white rounded-xl transition font-bold shadow-sm"
              >
                Criar Automação
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
