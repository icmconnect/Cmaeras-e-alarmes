'use client';

import React, { useState } from 'react';
import { CameraCard } from '../CameraCard';
import { 
  Activity, Bell, HardDrive, MapPin, Video, PlayCircle, 
  Siren, Shield, Lock, Unlock, X, Radio, CheckCircle2, AlertTriangle,
  ShieldCheck, ShieldHalf, KeyRound, Send, RefreshCw, Terminal
} from 'lucide-react';
import VideoPlayer from '../VideoPlayer';
import { useAlarm } from '@/context/AlarmContext';

export const CONNECTID_CAMERAS = [
  { 
    id: '107c9326e906', 
    name: 'GR Team', 
    city: 'Garça', 
    address: 'Garça, SP', 
    protocol: 'HLS', 
    status: 'online' as const,
    thumbnailUrl: 'https://connect-363.servicestream.io:8060/107c9326e906/last.jpg',
    streamUrl: 'https://connect-363.servicestream.io:8060/107c9326e906/index.m3u8'
  },
  { 
    id: '5f596bf60441', 
    name: 'Academia', 
    city: 'Garça', 
    address: 'Garça, SP', 
    protocol: 'HLS', 
    status: 'online' as const,
    thumbnailUrl: 'https://connect-363.servicestream.io:8060/5f596bf60441/last.jpg',
    streamUrl: 'https://connect-363.servicestream.io:8060/5f596bf60441/index.m3u8'
  },
  { 
    id: 'd6ad53dbc0aa', 
    name: 'Corredor Lateral', 
    city: 'Gália', 
    address: 'Gália, SP', 
    protocol: 'HLS', 
    status: 'online' as const,
    thumbnailUrl: 'https://connect-363.servicestream.io:8060/d6ad53dbc0aa/last.jpg',
    streamUrl: 'https://connect-363.servicestream.io:8060/d6ad53dbc0aa/index.m3u8'
  },
  { 
    id: '2439e493d46d', 
    name: 'Entrada Rua', 
    city: 'Gália', 
    address: 'Gália, SP', 
    protocol: 'HLS', 
    status: 'online' as const,
    thumbnailUrl: 'https://connect-363.servicestream.io:8060/2439e493d46d/last.jpg',
    streamUrl: 'https://connect-363.servicestream.io:8060/2439e493d46d/index.m3u8'
  },
];

export function UserDashboard({ navigateTo }: { navigateTo: (view: any) => void }) {
  const { status: alarmStatus, config: alarmConfig, openCard, events, lastContactIdCode } = useAlarm();
  const [selectedCam, setSelectedCam] = useState<typeof CONNECTID_CAMERAS[0] | null>(null);

  const isArmed = alarmStatus === 'armed';
  const isPartial = alarmStatus === 'partial';
  const latestEvent = events[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Botão de Destaque ALARME na Área do Cliente */}
      <div className={`p-5 rounded-2xl border transition-all duration-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isArmed 
          ? 'bg-gradient-to-r from-red-500/10 via-red-500/5 to-transparent border-red-200'
          : isPartial
            ? 'bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-amber-200'
            : 'bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-200'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
            isArmed ? 'bg-red-600 text-white animate-pulse' : isPartial ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'
          }`}>
            <Siren className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Central de Segurança</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isArmed ? 'bg-red-100 text-red-700' : isPartial ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'
              }`}>
                {isArmed ? 'PROTEÇÃO TOTAL ATIVA' : isPartial ? 'ARME PARCIAL (STAY)' : 'SISTEMA DESARMADO'}
              </span>
              {lastContactIdCode && (
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-50 text-brand-primary border border-blue-100">
                  CID {lastContactIdCode}
                </span>
              )}
            </div>
            <h2 className="text-lg font-black text-gray-800 tracking-tight flex items-center gap-2">
              Alarme {alarmConfig.brand} {alarmConfig.model ? `· ${alarmConfig.model}` : ''}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Tipo: <strong className="text-gray-700 font-semibold">{alarmConfig.type}</strong>
              {latestEvent ? ` · Último evento: ${latestEvent.title || latestEvent.message}` : '. Controle lógico e receptor Contact ID.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={openCard}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-md transition hover:scale-102 active:scale-98 cursor-pointer ${
              isArmed
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-500/25'
                : isPartial
                  ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/25'
                  : 'bg-brand-primary hover:bg-brand-light text-white shadow-brand-primary/25'
            }`}
          >
            <Siren className="w-4 h-4 animate-bounce" />
            <span>CONTROLE DO ALARME</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-brand-primary rounded-full flex items-center justify-center">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{CONNECTID_CAMERAS.length}</div>
            <div className="text-sm text-gray-500">Câmeras Conectadas</div>
          </div>
        </div>
        
        <div 
          onClick={openCard}
          className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4 cursor-pointer hover:border-blue-200 transition"
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            isArmed ? 'bg-red-50 text-brand-danger' : isPartial ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
          }`}>
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">{events.length}</div>
            <div className="text-sm text-gray-500">
              {isArmed ? 'Alarme Armado' : isPartial ? 'Alarme Parcial' : 'Eventos Contact ID'}
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-green-50 text-brand-success rounded-full flex items-center justify-center">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">7 Dias</div>
            <div className="text-sm text-gray-500">Retenção de Gravações</div>
          </div>
        </div>
      </div>

      {/* Featured Cameras (ConnectID Live) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Câmeras em Tempo Real</h2>
            <p className="text-xs text-gray-500">Servidor ConnectID: connect-363.servicestream.io:8060</p>
          </div>
          <button onClick={() => navigateTo('cameras')} className="text-brand-primary hover:underline text-sm font-medium">
            Ver todas
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CONNECTID_CAMERAS.map(cam => (
            <CameraCard 
              key={cam.id} 
              camera={cam} 
              onClick={() => setSelectedCam(cam)} 
            />
          ))}
        </div>
      </div>

      {/* Recent Recordings & Addresses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
           <div className="flex items-center justify-between mb-4">
             <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
               <PlayCircle className="w-5 h-5 text-brand-secondary" /> Últimas Gravações
             </h2>
           </div>
           <div className="space-y-3">
              {[
                { cam: 'GR Team', time: '14:30', date: 'Hoje', city: 'Garça' },
                { cam: 'Academia', time: '12:15', date: 'Hoje', city: 'Garça' },
                { cam: 'Corredor Lateral', time: '09:00', date: 'Hoje', city: 'Gália' },
                { cam: 'Entrada Rua', time: '07:45', date: 'Hoje', city: 'Gália' },
              ].map((rec, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition" onClick={() => navigateTo('recordings')}>
                  <div className="flex items-center gap-3">
                    <Video className="w-5 h-5 text-gray-400" />
                    <div>
                      <span className="font-semibold text-gray-800 text-sm">{rec.cam}</span>
                      <span className="text-xs text-gray-400 ml-2 font-mono">({rec.city})</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 font-mono">{rec.time} · {rec.date}</div>
                </div>
              ))}
           </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
           <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4">
             <MapPin className="w-5 h-5 text-brand-accent" /> Pontos Monitorados
           </h2>
           <ul className="space-y-3">
             {[
               { city: 'Garça, SP', detail: 'GR Team & Academia (2 câmeras)' },
               { city: 'Gália, SP', detail: 'Entrada Rua & Corredor (2 câmeras)' },
               { city: 'Marília, SP', detail: 'Base de Monitoramento Central' }
             ].map((loc, i) => (
               <li key={i} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                 <div className="flex items-center gap-2 text-gray-800 font-bold text-xs">
                   <div className="w-2 h-2 rounded-full bg-brand-primary"></div>
                   {loc.city}
                 </div>
                 <p className="text-[11px] text-gray-500 mt-0.5 pl-4">{loc.detail}</p>
               </li>
             ))}
           </ul>
        </div>
      </div>

      {/* Modal de Reprodução de Câmera Ao Vivo (HLS.js) */}
      {selectedCam && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-4 bg-gray-950 border-b border-gray-800 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
                <h3 className="font-bold text-base">{selectedCam.name} ({selectedCam.city})</h3>
                <span className="text-[10px] font-mono bg-blue-900/60 text-blue-300 border border-blue-700/50 px-2 py-0.5 rounded">
                  {selectedCam.protocol} LIVE
                </span>
              </div>
              <button 
                onClick={() => setSelectedCam(null)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4 bg-black">
              <VideoPlayer streamUrl={selectedCam.streamUrl} />
            </div>

            <div className="p-3 bg-gray-950 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400">
              <span className="font-mono">ID: {selectedCam.id}</span>
              <span className="font-mono">Stream: {selectedCam.streamUrl}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function CameraGrid({ navigateTo }: { navigateTo?: (view: any) => void }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCam, setSelectedCam] = useState<typeof CONNECTID_CAMERAS[0] | null>(null);

  const filtered = CONNECTID_CAMERAS.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Visualização de Câmeras ConnectID</h1>
          <p className="text-gray-500 text-sm">{CONNECTID_CAMERAS.length} câmeras integradas em nuvem</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome ou cidade..." 
            className="px-4 py-2 border border-gray-200 rounded-lg w-full md:w-64 focus:ring-2 focus:ring-brand-primary outline-none text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filtered.map(cam => (
          <CameraCard 
            key={cam.id} 
            camera={cam} 
            onClick={() => setSelectedCam(cam)} 
          />
        ))}
      </div>

      {/* Live Player Modal */}
      {selectedCam && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-4 bg-gray-950 border-b border-gray-800 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
                <h3 className="font-bold text-base">{selectedCam.name} ({selectedCam.city})</h3>
                <span className="text-[10px] font-mono bg-blue-900/60 text-blue-300 border border-blue-700/50 px-2 py-0.5 rounded">
                  HLS LIVE
                </span>
              </div>
              <button 
                onClick={() => setSelectedCam(null)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4 bg-black">
              <VideoPlayer streamUrl={selectedCam.streamUrl} />
            </div>

            <div className="p-3 bg-gray-950 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400">
              <span className="font-mono">ID: {selectedCam.id}</span>
              <span className="font-mono">Stream: {selectedCam.streamUrl}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AlarmsView() {
  const {
    status,
    config,
    partition,
    lastUser,
    lastContactIdCode,
    logicalOnly,
    liveConnected,
    tokenRequired,
    controlToken,
    setControlToken,
    armAlarm,
    partialArmAlarm,
    disarmAlarm,
    sendContactIdEvent,
    refreshEvents,
    openCard,
    events,
    loading,
    message,
    error,
  } = useAlarm();

  const [eventFilter, setEventFilter] = useState<'all' | 'contact-id' | 'arm-disarm' | 'alerts'>('all');
  const [cidInput, setCidInput] = useState('1234 18 3 401 01 001');
  const [cidFeedback, setCidFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [tokenInput, setTokenInput] = useState(controlToken);

  const isArmed = status === 'armed';
  const isPartial = status === 'partial';
  const isDisarmed = status === 'disarmed';

  const latestAlert = events.find(
    (ev) => ev.severity === 'critical' || ev.action === 'alert'
  );

  const filteredEvents = events.filter((ev) => {
    if (eventFilter === 'contact-id') return ev.source === 'contact-id';
    if (eventFilter === 'arm-disarm') return ev.action === 'arm' || ev.action === 'partial' || ev.action === 'disarm';
    if (eventFilter === 'alerts') return ev.action === 'alert' || ev.severity === 'critical' || ev.severity === 'warning';
    return true;
  });

  const handleSimulateCid = async (frame: string) => {
    setCidFeedback(null);
    const res = await sendContactIdEvent(frame);
    if (res.ok) {
      setCidFeedback({ ok: true, text: `Frame Contact ID processado: ${frame}` });
    } else {
      setCidFeedback({ ok: false, text: res.error || 'Erro ao processar frame Contact ID.' });
    }
    setTimeout(() => setCidFeedback(null), 4000);
  };

  const zones = [
    { id: '001', name: 'Entrada Rua (Gália)', perimeter: true },
    { id: '002', name: 'Corredor Lateral (Gália)', perimeter: true },
    { id: '003', name: 'GR Team (Garça)', perimeter: false },
    { id: '004', name: 'Academia (Garça)', perimeter: false },
  ].map((z) => {
    const hasRecentAlert = events.some(
      (ev) =>
        ev.action === 'alert' &&
        ev.severity === 'critical' &&
        ev.contactId?.zoneOrUser === z.id
    );

    if (hasRecentAlert) {
      return {
        ...z,
        statusLabel: 'DISPARO / ALERTA',
        color: 'text-red-700',
        bg: 'bg-red-100 border border-red-200',
      };
    }

    if (isArmed) {
      return {
        ...z,
        statusLabel: 'ARMADA',
        color: 'text-red-700',
        bg: 'bg-red-50 border border-red-100',
      };
    }

    if (isPartial) {
      return z.perimeter
        ? {
            ...z,
            statusLabel: 'PERÍMETRO ATIVO',
            color: 'text-amber-800',
            bg: 'bg-amber-50 border border-amber-200',
          }
        : {
            ...z,
            statusLabel: 'BYPASS (STAY)',
            color: 'text-gray-600',
            bg: 'bg-gray-100 border border-gray-200',
          };
    }

    return {
      ...z,
      statusLabel: 'LIBERADA',
      color: 'text-emerald-700',
      bg: 'bg-emerald-50 border border-emerald-100',
    };
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500 pb-8">
      {/* Cabeçalho mantendo o padrão visual ConnectID */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Siren className="text-brand-danger" /> Central de Alarme - {config.brand}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                liveConnected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-blue-50 text-brand-primary border-blue-200'
              }`}
            >
              <Radio className={`w-3 h-3 ${liveConnected ? 'animate-pulse text-emerald-600' : 'text-brand-primary'}`} />
              {liveConnected ? 'Receptor Contact ID Ao Vivo' : 'Modo Receptor Contact ID'}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Monitoramento de eventos Ademco Contact ID, estado lógico da partição e comandos rápidos do painel.
          </p>
        </div>

        <button
          onClick={openCard}
          className="px-4 py-2.5 bg-brand-primary hover:bg-brand-light text-white text-xs font-bold rounded-xl transition shadow-xs flex items-center gap-2 w-fit cursor-pointer"
        >
          <Activity className="w-4 h-4" />
          Abrir Painel Flutuante
        </button>
      </div>

      {/* Token de Controle (exibido somente se ALARM_CONTROL_TOKEN estiver ativo no backend) */}
      {tokenRequired && (
        <div className="bg-white/95 rounded-2xl border border-blue-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-gray-700">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-brand-primary flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-gray-800">Autenticação do Painel de Alarme (ALARM_CONTROL_TOKEN)</p>
              <p className="text-[11px] text-gray-500">
                Informe o token configurado no servidor para liberar o histórico completo e comandos lógicos.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Bearer token..."
              className="flex-1 sm:w-52 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-mono outline-none focus:ring-2 focus:ring-brand-primary"
            />
            <button
              type="button"
              onClick={() => setControlToken(tokenInput)}
              className="px-4 py-2 rounded-xl bg-brand-primary hover:bg-brand-light text-white text-xs font-bold transition cursor-pointer"
            >
              Desbloquear
            </button>
          </div>
        </div>
      )}

      {/* Card Principal de Status e Comandos */}
      <div
        className={`border p-6 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-5 transition-all duration-300 shadow-xs ${
          isArmed
            ? 'bg-red-500/10 border-red-200'
            : isPartial
              ? 'bg-amber-500/10 border-amber-200'
              : 'bg-emerald-500/10 border-emerald-200'
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              className={`text-xl font-bold flex items-center gap-2 ${
                isArmed ? 'text-brand-danger' : isPartial ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              <Activity className="animate-pulse" />
              {isArmed
                ? 'SISTEMA ARMADO (PROTEÇÃO TOTAL)'
                : isPartial
                  ? 'ARME PARCIAL (MODO STAY / PERÍMETRO)'
                  : 'SISTEMA DESARMADO'}
            </h2>
            {logicalOnly && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/80 text-gray-600 border border-gray-200">
                Estado Lógico
              </span>
            )}
          </div>
          <p className="text-xs text-gray-600">
            Marca: <strong className="text-gray-800">{config.brand}</strong> · Modelo:{' '}
            <strong className="text-gray-800">{config.model}</strong> · Tipo:{' '}
            <strong className="text-gray-800">{config.type}</strong>
          </p>
          <p className="text-[11px] text-gray-500">
            Os comandos abaixo atualizam o estado lógico da central e registram eventos Contact ID; eventos recebidos via receptor Contact ID atualizam este painel em tempo real.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            onClick={() => disarmAlarm('Todas as zonas', 'Painel Web', partition)}
            disabled={loading || isDisarmed}
            className={`px-4 py-2.5 font-bold rounded-xl border transition shadow-sm flex items-center gap-2 text-xs ${
              !isDisarmed
                ? 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50 cursor-pointer'
                : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
            }`}
          >
            <Unlock className="w-4 h-4" /> DESARMAR
          </button>

          <button
            onClick={() => partialArmAlarm('Perímetro e Jardim', 'Painel Web', partition)}
            disabled={loading || isPartial}
            className={`px-4 py-2.5 font-bold rounded-xl transition shadow-sm flex items-center gap-2 text-xs ${
              !isPartial
                ? 'bg-amber-500 text-white hover:bg-amber-600 cursor-pointer shadow-amber-500/20'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <ShieldHalf className="w-4 h-4" /> ARME PARCIAL
          </button>

          <button
            onClick={() => armAlarm('Todas as zonas', 'Painel Web', partition)}
            disabled={loading || isArmed}
            className={`px-5 py-2.5 font-bold rounded-xl transition shadow-sm flex items-center gap-2 text-xs ${
              !isArmed
                ? 'bg-brand-danger text-white hover:bg-red-700 cursor-pointer shadow-red-500/20'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Lock className="w-4 h-4" /> ARMAR TOTAL
          </button>
        </div>
      </div>

      {/* Feedback de Comando ou Erro */}
      {(message || error) && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            error
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-blue-50 border-blue-200 text-brand-primary'
          }`}
        >
          {error ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{error || message}</span>
        </div>
      )}

      {/* Métricas Rápidas Contact ID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Partição Ativa</span>
          <div className="text-xl font-black text-gray-800 mt-1">Partição {partition}</div>
          <p className="text-[11px] text-gray-500 mt-0.5 truncate">Último ator: {lastUser}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Último Código CID</span>
          <div className="text-xl font-black text-brand-primary mt-1 font-mono">
            {lastContactIdCode ? `CID ${lastContactIdCode}` : 'CID 401'}
          </div>
          <p className="text-[11px] text-gray-500 mt-0.5">Protocolo Ademco Contact ID</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Eventos Recentes</span>
          <div className="text-xl font-black text-gray-800 mt-1">{events.length}</div>
          <p className="text-[11px] text-gray-500 mt-0.5">Histórico sincronizado</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Alertas Críticos</span>
          <div className={`text-xl font-black mt-1 ${latestAlert ? 'text-brand-danger' : 'text-emerald-600'}`}>
            {events.filter((e) => e.severity === 'critical').length}
          </div>
          <p className="text-[11px] text-gray-500 mt-0.5 truncate">
            {latestAlert ? latestAlert.title : 'Sem disparos ativos'}
          </p>
        </div>
      </div>

      {/* Grade Principal: Zonas + Simulador Contact ID | Feed de Eventos Recentes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          {/* Zonas Monitoradas */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-brand-primary" /> Zonas Monitoradas
              </span>
              <span className="text-xs font-normal text-gray-400">{zones.length} Zonas</span>
            </h3>
            <div className="space-y-3">
              {zones.map((zone) => (
                <div
                  key={zone.id}
                  className="flex justify-between items-center p-3 rounded-xl border border-gray-100 bg-gray-50/70"
                >
                  <span className="font-medium text-xs text-gray-700 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span>
                      <span className="font-mono text-[10px] text-gray-400 mr-1.5">Z{zone.id}</span>
                      {zone.name}
                    </span>
                  </span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md ${zone.bg} ${zone.color}`}>
                    {zone.statusLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Receptor / Simulador Contact ID */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
                <Terminal className="w-4 h-4 text-brand-primary" /> Receptor Contact ID (Teste)
              </h3>
              <span className="text-[10px] font-mono bg-blue-50 text-brand-primary px-2 py-0.5 rounded border border-blue-100">
                POST /api/alarm/contact-id
              </span>
            </div>

            <p className="text-[11px] text-gray-500">
              Envie um frame Ademco Contact ID (<span className="font-mono">ACCT 18 Q EEE GG ZZZ</span>) para validar disparos, armes e restaurações em tempo real.
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={cidInput}
                onChange={(e) => setCidInput(e.target.value)}
                placeholder="1234 18 3 401 01 001"
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-mono text-gray-800 outline-none focus:ring-2 focus:ring-brand-primary"
              />
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSimulateCid(cidInput)}
                className="px-3.5 py-2 rounded-xl bg-brand-primary hover:bg-brand-light text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" /> Enviar
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Arme (3 401)', frame: '1234 18 3 401 01 001' },
                { label: 'Parcial (3 441)', frame: '1234 18 3 441 01 001' },
                { label: 'Desarme (1 401)', frame: '1234 18 1 401 01 001' },
                { label: 'Disparo Z003 (1 130)', frame: '1234 18 1 130 01 003' },
                { label: 'Teste 24h (1 602)', frame: '1234 18 1 602 01 000' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setCidInput(preset.frame);
                    void handleSimulateCid(preset.frame);
                  }}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-brand-primary border border-gray-200 transition cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {cidFeedback && (
              <div
                className={`p-2.5 rounded-xl text-[11px] font-semibold border ${
                  cidFeedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {cidFeedback.text}
              </div>
            )}
          </div>
        </div>

        {/* Histórico de Eventos Contact ID & Painel */}
        <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-success" />
              <span>Eventos Recentes & Contact ID</span>
            </h3>

            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'all' as const, label: 'Todos' },
                { id: 'contact-id' as const, label: 'Contact ID' },
                { id: 'arm-disarm' as const, label: 'Arme/Desarme' },
                { id: 'alerts' as const, label: 'Alertas' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEventFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    eventFilter === tab.id
                      ? 'bg-brand-primary text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void refreshEvents()}
                className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition cursor-pointer"
                title="Atualizar eventos"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-[30rem] overflow-y-auto pr-1">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((log) => (
                <div
                  key={log.id}
                  className={`p-3.5 rounded-xl border transition ${
                    log.severity === 'critical'
                      ? 'border-red-200 bg-red-50/60'
                      : log.severity === 'warning'
                        ? 'border-amber-200 bg-amber-50/50'
                        : 'border-gray-100 bg-gray-50/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            log.action === 'arm'
                              ? 'bg-red-500'
                              : log.action === 'partial'
                                ? 'bg-amber-500'
                                : log.action === 'alert'
                                  ? 'bg-rose-600 animate-pulse'
                                  : log.action === 'status'
                                    ? 'bg-brand-primary'
                                    : 'bg-emerald-500'
                          }`}
                        />
                        <span className="font-bold text-xs text-gray-800">
                          {log.title ||
                            (log.action === 'arm'
                              ? 'Sistema Armado'
                              : log.action === 'partial'
                                ? 'Arme Parcial'
                                : log.action === 'alert'
                                  ? 'Alerta de Central'
                                  : 'Sistema Desarmado')}
                        </span>
                        {log.contactId?.eventCode && (
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-50 text-brand-primary border border-blue-100">
                            CID {log.contactId.qualifier} {log.contactId.eventCode}
                          </span>
                        )}
                      </div>
                      {log.message && (
                        <p className="text-[11px] text-gray-600 mt-1 pl-4">{log.message}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-500 mt-1.5 pl-4">
                        <span>{log.zone}</span>
                        <span>·</span>
                        <span>Por {log.user}</span>
                        {log.contactId?.raw && (
                          <>
                            <span>·</span>
                            <span className="font-mono text-gray-400">Frame: {log.contactId.raw}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-gray-400 shrink-0">
                      {log.timestamp}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 text-center py-8">
                Nenhum evento encontrado para o filtro selecionado.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
