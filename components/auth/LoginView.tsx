'use client';

import React, { useState } from 'react';
import { 
  User as UserIcon, Lock, Eye, EyeOff, Shield, QrCode, 
  CheckCircle2, Sparkles, AlertCircle 
} from 'lucide-react';
import { useAuth, MASTER_ADMIN_EMAIL } from '@/context/AuthContext';

interface LoginViewProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function LoginView({ onSuccess, onCancel }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, switchProfile } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      if (onSuccess) onSuccess();
    } else {
      setError(res.error || 'Erro ao realizar login.');
    }
  };

  const handleQuickMasterLogin = () => {
    switchProfile('master');
    if (onSuccess) onSuccess();
  };

  const handleQuickClientLogin = () => {
    switchProfile('client');
    if (onSuccess) onSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-blue-100 relative overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Subtle decorative glow */}
        <div className="pointer-events-none absolute -top-20 -right-20 w-44 h-44 rounded-full bg-brand-primary/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 w-44 h-44 rounded-full bg-brand-secondary/10 blur-2xl" />

        {/* Close Button if onCancel is provided */}
        {onCancel && (
          <button 
            onClick={onCancel}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"
          >
            ✕
          </button>
        )}

        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-tr from-brand-primary to-brand-secondary rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md shadow-brand-primary/30">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Connectid Cam</h2>
          <p className="text-xs font-medium text-gray-500 mt-1">
            Plataforma Cloud VSaaS · Autenticação Segura
          </p>
        </div>

        {/* Quick Demo Credentials Banner */}
        <div className="mb-5 p-3 rounded-2xl bg-blue-50/70 border border-blue-100/80">
          <div className="flex items-center gap-1.5 text-xs font-bold text-brand-primary mb-2">
            <Sparkles className="w-3.5 h-3.5 text-brand-secondary" />
            <span>Acesso Rápido de Teste:</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleQuickMasterLogin}
              className="px-2.5 py-1.5 rounded-xl bg-brand-primary text-white text-[11px] font-bold hover:bg-brand-light transition text-left flex flex-col justify-center shadow-xs"
            >
              <span>Master Admin</span>
              <span className="text-[9px] text-blue-200 font-mono truncate">gustavomacedo...</span>
            </button>

            <button
              type="button"
              onClick={handleQuickClientLogin}
              className="px-2.5 py-1.5 rounded-xl bg-white text-gray-700 border border-gray-200 text-[11px] font-bold hover:bg-gray-50 transition text-left flex flex-col justify-center"
            >
              <span>Cliente Comum</span>
              <span className="text-[9px] text-gray-400 font-mono truncate">joao.silva...</span>
            </button>
          </div>
        </div>

        {/* QR Code toggle */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowQR(!showQR)}
            className="w-full py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition flex items-center justify-center gap-2 text-xs font-semibold text-gray-700"
          >
            <QrCode className="w-4 h-4 text-brand-primary" />
            {showQR ? 'Ocultar QR Code' : 'Entrar com QR Code do App'}
          </button>
          
          {showQR && (
            <div className="mt-3 p-4 bg-gray-50 rounded-2xl text-center border border-gray-100">
              <div className="w-36 h-36 bg-white mx-auto flex flex-col items-center justify-center border border-gray-200 rounded-xl shadow-2xs p-2">
                <div className="w-28 h-28 bg-gray-100 rounded-lg flex items-center justify-center border border-dashed border-gray-300">
                  <QrCode className="w-16 h-16 text-gray-400" />
                </div>
              </div>
              <p className="text-[11px] text-gray-500 mt-2 font-medium">Aponte a câmera do aplicativo Connectid Cam</p>
              <button 
                type="button"
                onClick={() => setShowQR(false)}
                className="mt-2 text-xs text-brand-primary hover:underline font-semibold"
              >
                ou logue com e-mail e senha
              </button>
            </div>
          )}
        </div>

        {!showQR && (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                E-mail
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ex: gustavomacedo.consultor@gmail.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary focus:outline-none transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Senha
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-9 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary focus:outline-none transition"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-primary to-brand-light hover:opacity-95 text-white text-xs font-bold transition shadow-md shadow-brand-primary/30 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-brand-secondary" />
                  <span>Entrar no Sistema</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
          <span>Versão 4.2.0</span>
          <span className="text-gray-500 font-medium">Admin: {MASTER_ADMIN_EMAIL.split('@')[0]}</span>
        </div>
      </div>
    </div>
  );
}
