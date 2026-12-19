'use client';

import React, { useState } from 'react';
import {
  ShieldCheck, ShieldAlert, X, Lock, Unlock,
  CheckCircle2, Radio, Info, KeyRound, ShieldHalf
} from 'lucide-react';
import { useAlarm } from '@/context/AlarmContext';

export default function AlarmCardModal() {
  const {
    config,
    status,
    partition,
    logicalOnly,
    liveConnected,
    tokenRequired,
    controlToken,
    setControlToken,
    isCardOpen,
    closeCard,
    armAlarm,
    partialArmAlarm,
    disarmAlarm,
    loading,
    history,
    error,
  } = useAlarm();

  const [selectedZone, setSelectedZone] = useState('Todas as zonas');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [tokenInput, setTokenInput] = useState(controlToken);

  if (!isCardOpen) return null;

  const isArmed = status === 'armed';
  const isPartial = status === 'partial';
  const isDisarmed = status === 'disarmed';

  const handleArm = async () => {
    setFeedback(null);
    const ok = await armAlarm(selectedZone, 'Área do Cliente', partition);
    if (ok) {
      setFeedback('Estado lógico atualizado: Sistema ARMADO com sucesso!');
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handlePartial = async () => {
    setFeedback(null);
    const ok = await partialArmAlarm(selectedZone, 'Área do Cliente', partition);
    if (ok) {
      setFeedback('Estado lógico atualizado: Sistema em ARME PARCIAL!');
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handleDisarm = async () => {
    setFeedback(null);
    const ok = await disarmAlarm(selectedZone, 'Área do Cliente', partition);
    if (ok) {
      setFeedback('Estado lógico atualizado: Sistema DESARMADO com sucesso!');
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={closeCard}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-blue-100 max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Superior com gradiente corporativo */}
        <div
          className={`p-6 text-white transition-colors duration-500 ${
            isArmed
              ? 'bg-gradient-to-r from-red-600 via-rose-700 to-red-800'
              : isPartial
                ? 'bg-gradient-to-r from-amber-600 via-amber-700 to-orange-700'
                : 'bg-gradient-to-r from-brand-primary via-blue-900 to-brand-secondary'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                {isArmed ? (
                  <ShieldAlert className="w-7 h-7 text-white animate-pulse" />
                ) : isPartial ? (
                  <ShieldHalf className="w-7 h-7 text-white" />
                ) : (
                  <ShieldCheck className="w-7 h-7 text-white" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full font-bold">
                    Central de Segurança
                  </span>
                  <span className="text-xs text-white/80 font-semibold">
                    {config.brand || 'Intelbras'}
                  </span>
                </div>
                <h2 className="text-xl font-bold tracking-tight text-white mt-0.5">
                  Controle do Alarme
                </h2>
              </div>
            </div>

            <button
              onClick={closeCard}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Dados do Alarme configurado no ADM */}
          <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-white/90">
            <div>
              <span className="text-white/60">Marca:</span>{' '}
              <strong className="text-white">{config.brand || 'Não definida'}</strong>
            </div>
            <div>
              <span className="text-white/60">Tipo:</span>{' '}
              <strong className="text-white">{config.type || 'Monitorado 24h'}</strong>
            </div>
            {config.model && (
              <div className="hidden sm:block">
                <span className="text-white/60">Modelo:</span>{' '}
                <strong className="text-white">{config.model}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Corpo do Card */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Status Display com Badge Grande */}
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
              isArmed
                ? 'bg-red-50/80 border-red-200 text-red-950'
                : isPartial
                  ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                  : 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-3.5 h-3.5 rounded-full ${
                  isArmed
                    ? 'bg-red-600 animate-ping'
                    : isPartial
                      ? 'bg-amber-500 animate-pulse'
                      : 'bg-emerald-600'
                }`}
              />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Status Atual · Partição {partition}
                </p>
                <p className="text-lg font-black tracking-tight">
                  {isArmed
                    ? 'SISTEMA ARMADO'
                    : isPartial
                      ? 'ARME PARCIAL (STAY)'
                      : 'SISTEMA DESARMADO'}
                </p>
              </div>
            </div>

            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                isArmed
                  ? 'bg-red-100 border-red-300 text-red-800'
                  : isPartial
                    ? 'bg-amber-100 border-amber-300 text-amber-800'
                    : 'bg-emerald-100 border-emerald-300 text-emerald-800'
              }`}
            >
              {isArmed ? 'Proteção Total' : isPartial ? 'Perímetro Ativo' : 'Zonas Liberadas'}
            </span>
          </div>

          {tokenRequired && (
            <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-brand-primary">
                <KeyRound className="w-4 h-4" />
                <span>Token de Controle Obrigatório</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Informe ALARM_CONTROL_TOKEN..."
                  className="flex-1 bg-white border border-blue-200 rounded-lg px-3 py-1.5 text-xs font-mono outline-none focus:ring-2 focus:ring-brand-primary"
                />
                <button
                  type="button"
                  onClick={() => setControlToken(tokenInput)}
                  className="px-3 py-1.5 rounded-lg bg-brand-primary text-white text-xs font-bold hover:bg-brand-light transition"
                >
                  Validar
                </button>
              </div>
            </div>
          )}

          {/* Feedback temporário */}
          {(feedback || error) && (
            <div
              className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in border ${
                error
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-blue-50 border-blue-200 text-brand-primary'
              }`}
            >
              <CheckCircle2 className={`w-4 h-4 shrink-0 ${error ? 'text-red-500' : 'text-brand-secondary'}`} />
              <span>{error || feedback}</span>
            </div>
          )}

          {/* Seleção de Zona / Partição */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2 flex items-center justify-between">
              <span>Partição / Zonas de Aplicação</span>
              <span className="text-[10px] text-gray-400 font-normal">Selecione para armar</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'Todas as zonas', label: 'Arme Total (Todas)' },
                { id: 'Perímetro e Jardim', label: 'Perímetro Noturno' },
                { id: 'Entrada e Garagem', label: 'Garagem & Acessos' },
                { id: 'Salas Internas', label: 'Salas Internas' },
              ].map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZone(zone.id)}
                  className={`py-2 px-3 text-xs rounded-xl font-medium border text-left transition ${
                    selectedZone === zone.id
                      ? 'bg-blue-50 border-brand-primary text-brand-primary font-bold shadow-2xs'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {zone.label}
                </button>
              ))}
            </div>
          </div>

          {/* BOTOES PRINCIPAIS: ARMAR, PARCIAL E DESARMAR */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            <button
              type="button"
              onClick={handleArm}
              disabled={loading || isArmed}
              className={`p-3.5 rounded-2xl font-bold flex flex-col items-center justify-center gap-1.5 transition shadow-md ${
                isArmed
                  ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed'
                  : 'bg-gradient-to-tr from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white shadow-red-500/20 cursor-pointer'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center ${
                  isArmed ? 'bg-gray-200 text-gray-400' : 'bg-white/20 text-white'
                }`}
              >
                <Lock className="w-4 h-4" />
              </div>
              <div className="text-center">
                <span className="block text-xs uppercase tracking-wider font-extrabold">
                  ARMAR
                </span>
                <span className="block text-[10px] opacity-80 font-normal">Total</span>
              </div>
            </button>

            <button
              type="button"
              onClick={handlePartial}
              disabled={loading || isPartial}
              className={`p-3.5 rounded-2xl font-bold flex flex-col items-center justify-center gap-1.5 transition shadow-md ${
                isPartial
                  ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed'
                  : 'bg-gradient-to-tr from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-amber-500/20 cursor-pointer'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center ${
                  isPartial ? 'bg-gray-200 text-gray-400' : 'bg-white/20 text-white'
                }`}
              >
                <ShieldHalf className="w-4 h-4" />
              </div>
              <div className="text-center">
                <span className="block text-xs uppercase tracking-wider font-extrabold">
                  PARCIAL
                </span>
                <span className="block text-[10px] opacity-80 font-normal">Modo Stay</span>
              </div>
            </button>

            <button
              type="button"
              onClick={handleDisarm}
              disabled={loading || isDisarmed}
              className={`p-3.5 rounded-2xl font-bold flex flex-col items-center justify-center gap-1.5 transition shadow-md ${
                isDisarmed
                  ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed'
                  : 'bg-gradient-to-tr from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-emerald-500/20 cursor-pointer'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center ${
                  isDisarmed ? 'bg-gray-200 text-gray-400' : 'bg-white/20 text-white'
                }`}
              >
                <Unlock className="w-4 h-4" />
              </div>
              <div className="text-center">
                <span className="block text-xs uppercase tracking-wider font-extrabold">
                  DESARMAR
                </span>
                <span className="block text-[10px] opacity-80 font-normal">Liberar</span>
              </div>
            </button>
          </div>

          {/* Nota de controle lógico / receptor Contact ID */}
          <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed">
              <strong>Receptor Contact ID & Estado Lógico:</strong> Central {config.brand || 'configurada'} ({config.type || 'Monitorado 24h'}).{' '}
              {logicalOnly
                ? 'Os comandos do painel atualizam o estado lógico e o histórico Contact ID em tempo real.'
                : 'Conectado ao gateway físico.'}
              {config.apiUrl && (
                <span className="block text-emerald-700 font-mono mt-0.5">✓ Endpoint configurado: {config.apiUrl}</span>
              )}
            </div>
          </div>

          {/* Mini histórico recente */}
          <div className="pt-2 border-t border-gray-100">
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
              Últimos Eventos Contact ID / Painel
            </p>
            <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
              {history.length > 0 ? (
                history.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-xs py-1.5 px-2.5 bg-gray-50 rounded-lg gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          item.action === 'arm'
                            ? 'bg-red-500'
                            : item.action === 'partial'
                              ? 'bg-amber-500'
                              : item.action === 'alert'
                                ? 'bg-rose-600'
                                : 'bg-emerald-500'
                        }`}
                      />
                      <span className="font-semibold text-gray-700 truncate">
                        {item.title || (item.action === 'arm' ? 'Arme' : item.action === 'partial' ? 'Arme Parcial' : 'Desarme')}
                      </span>
                      {item.contactId?.eventCode && (
                        <span className="text-[10px] font-mono bg-blue-50 text-brand-primary px-1.5 py-0.5 rounded border border-blue-100 shrink-0">
                          CID {item.contactId.eventCode}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono shrink-0">{item.timestamp}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 py-2">Nenhum evento registrado.</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer do Card */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <Radio className={`w-3.5 h-3.5 ${liveConnected ? 'text-emerald-600 animate-pulse' : 'text-gray-400'}`} />
            {liveConnected ? 'Stream Contact ID Ativo' : 'Receptor Pronto'}
          </span>
          <button
            onClick={closeCard}
            className="px-4 py-1.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold transition text-xs"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
