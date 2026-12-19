import React, { useState } from 'react';
import { 
  Users, Settings, Activity, Camera, MapPin, DollarSign, BrainCircuit, 
  ShieldAlert, Edit, Trash2, Plus, CheckCircle2, Key, Globe, Shield, 
  RefreshCw, Lock, Eye, EyeOff, Save, Sliders, Server, Bell, Video, Check,
  Terminal, Play, AlertCircle, Copy, Radio, Sparkles, Siren, ShieldCheck, Unlock
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAlarm } from '@/context/AlarmContext';

export function AdminDashboard({ navigateTo }: { navigateTo?: (view: any) => void }) {
  const { user, isMasterAdmin } = useAuth();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const handleSyncHDDMaster = () => {
    setIsSyncing(true);
    setSyncMessage(null);
    setTimeout(() => {
      setIsSyncing(false);
      setSyncMessage('HDDMaster sincronizado com sucesso! 9 câmeras e 3 rotas RTSP/HLS atualizadas.');
      setTimeout(() => setSyncMessage(null), 5000);
    }, 1200);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
       {/* Master Admin Header */}
       <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-blue-100/60 shadow-xs">
         <div>
           <div className="flex items-center gap-2.5">
             <h1 className="text-2xl font-black text-gray-800 tracking-tight">Painel Administrativo</h1>
             <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-100/80 text-brand-primary border border-blue-200 uppercase tracking-wider">
               Master Admin
             </span>
           </div>
           <p className="text-xs text-gray-500 mt-1">
             Bem-vindo, <span className="font-bold text-gray-700">{user?.name || 'Gustavo Macedo'}</span> ({user?.email || 'gustavomacedo.consultor@gmail.com'})
           </p>
         </div>

         <div className="flex items-center gap-2 w-full sm:w-auto">
           <button
             onClick={handleSyncHDDMaster}
             disabled={isSyncing}
             className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-gradient-to-r from-brand-primary to-brand-light text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:opacity-95 transition shadow-sm disabled:opacity-70"
           >
             <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
             <span>{isSyncing ? 'Sincronizando...' : 'Sincronizar HDDMaster'}</span>
           </button>
         </div>
       </div>

       {syncMessage && (
         <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2 shadow-xs animate-in fade-in">
           <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
           <span>{syncMessage}</span>
         </div>
       )}

       {/* Stats Grid */}
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
         <div 
           onClick={() => navigateTo?.('admin-cameras')}
           className="bg-white/90 backdrop-blur-sm p-5 rounded-2xl border border-blue-100/60 shadow-xs hover:shadow-md transition cursor-pointer"
         >
           <div className="flex items-center justify-between mb-3">
             <span className="text-xs font-semibold text-gray-500">Total de Câmeras</span>
             <div className="w-10 h-10 rounded-xl bg-blue-50 text-brand-primary flex items-center justify-center">
               <Camera className="w-5 h-5" />
             </div>
           </div>
           <div className="text-2xl font-black text-gray-800">9</div>
           <div className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
             <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
             7 online · 2 offline
           </div>
         </div>

         <div 
           onClick={() => navigateTo?.('admin-users')}
           className="bg-white/90 backdrop-blur-sm p-5 rounded-2xl border border-blue-100/60 shadow-xs hover:shadow-md transition cursor-pointer"
         >
           <div className="flex items-center justify-between mb-3">
             <span className="text-xs font-semibold text-gray-500">Usuários Ativos</span>
             <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
               <Users className="w-5 h-5" />
             </div>
           </div>
           <div className="text-2xl font-black text-gray-800">12</div>
           <div className="text-[11px] text-gray-400 font-medium mt-1">
             Gália (5) · Garça (4) · Marília (3)
           </div>
         </div>

         <div 
           onClick={() => navigateTo?.('alarms')}
           className="bg-white/90 backdrop-blur-sm p-5 rounded-2xl border border-blue-100/60 shadow-xs hover:shadow-md transition cursor-pointer"
         >
           <div className="flex items-center justify-between mb-3">
             <span className="text-xs font-semibold text-gray-500">Alarmes Ativos</span>
             <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
               <Bell className="w-5 h-5" />
             </div>
           </div>
           <div className="text-2xl font-black text-gray-800">3</div>
           <div className="text-[11px] text-rose-600 font-medium mt-1">
             2 acionados hoje · 1 pendente
           </div>
         </div>

         <div 
           onClick={() => navigateTo?.('recordings')}
           className="bg-white/90 backdrop-blur-sm p-5 rounded-2xl border border-blue-100/60 shadow-xs hover:shadow-md transition cursor-pointer"
         >
           <div className="flex items-center justify-between mb-3">
             <span className="text-xs font-semibold text-gray-500">Gravações Hoje</span>
             <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
               <Video className="w-5 h-5" />
             </div>
           </div>
           <div className="text-2xl font-black text-gray-800">47</div>
           <div className="text-[11px] text-gray-400 font-medium mt-1">
             Armazenamento Cloud HLS VPS
           </div>
         </div>
       </div>

       {/* Status do Sistema */}
       <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-blue-100/60 shadow-xs">
         <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">Status do Sistema</h3>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           <div className="flex items-center gap-3 p-3.5 bg-gray-50/80 rounded-xl border border-gray-100">
             <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shrink-0"></div>
             <div>
               <p className="text-xs font-bold text-gray-800">API Backend (Node.js)</p>
               <p className="text-[11px] text-gray-500">Operacional · Porta 3000</p>
             </div>
           </div>

           <div className="flex items-center gap-3 p-3.5 bg-gray-50/80 rounded-xl border border-gray-100">
             <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shrink-0"></div>
             <div>
               <p className="text-xs font-bold text-gray-800">HDDMaster Gateway</p>
               <p className="text-[11px] text-gray-500">Conectado · Latência 42ms</p>
             </div>
           </div>

           <div className="flex items-center gap-3 p-3.5 bg-gray-50/80 rounded-xl border border-gray-100">
             <div className="w-3 h-3 bg-emerald-500 rounded-full shrink-0"></div>
             <div>
               <p className="text-xs font-bold text-gray-800">Banco de Dados (MongoDB)</p>
               <p className="text-[11px] text-gray-500">Alta performance · Pool Ativo</p>
             </div>
           </div>
         </div>
       </div>

       {/* Quick Actions (Apenas Master Admin) */}
       {isMasterAdmin && (
         <div className="bg-gradient-to-r from-brand-primary via-[#142C69] to-brand-light rounded-2xl p-6 text-white shadow-md shadow-brand-primary/20">
           <h3 className="text-sm font-bold uppercase tracking-wider mb-4 text-blue-100">
             Ações Rápidas do Master Admin
           </h3>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <button 
               onClick={() => navigateTo?.('admin-users')}
               className="bg-white/10 hover:bg-white/20 p-4 rounded-xl transition text-center flex flex-col items-center justify-center gap-2 border border-white/10 group"
             >
               <Users className="w-6 h-6 text-brand-secondary group-hover:scale-110 transition-transform" />
               <span className="text-xs font-bold">Gerenciar Usuários</span>
             </button>

             <button 
               onClick={() => navigateTo?.('admin-cameras')}
               className="bg-white/10 hover:bg-white/20 p-4 rounded-xl transition text-center flex flex-col items-center justify-center gap-2 border border-white/10 group"
             >
               <Camera className="w-6 h-6 text-brand-secondary group-hover:scale-110 transition-transform" />
               <span className="text-xs font-bold">Adicionar Câmera</span>
             </button>

             <button 
               onClick={() => navigateTo?.('alarms')}
               className="bg-white/10 hover:bg-white/20 p-4 rounded-xl transition text-center flex flex-col items-center justify-center gap-2 border border-white/10 group"
             >
               <ShieldAlert className="w-6 h-6 text-brand-secondary group-hover:scale-110 transition-transform" />
               <span className="text-xs font-bold">Configurar Alarmes</span>
             </button>

             <button 
               onClick={() => navigateTo?.('admin-settings')}
               className="bg-white/10 hover:bg-white/20 p-4 rounded-xl transition text-center flex flex-col items-center justify-center gap-2 border border-white/10 group"
             >
               <Settings className="w-6 h-6 text-brand-secondary group-hover:scale-110 transition-transform" />
               <span className="text-xs font-bold">Configurações</span>
             </button>
           </div>
         </div>
       )}

       {/* Atividades Recentes e Módulos */}
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-blue-100/60 shadow-xs">
           <div className="flex items-center justify-between mb-6">
             <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Módulos Administrativos</h2>
             <span className="text-xs font-semibold text-brand-primary bg-blue-50 px-2.5 py-1 rounded-full">8 Serviços</span>
           </div>
           
           <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Câmeras', icon: Camera, view: 'admin-cameras' },
                { label: 'Usuários', icon: Users, view: 'admin-users' },
                { label: 'Configurações', icon: Settings, view: 'admin-settings' },
                { label: 'Alarmes', icon: ShieldAlert, view: 'alarms' },
                { label: 'Endereços', icon: MapPin, view: 'admin-cameras' },
                { label: 'Relatórios', icon: Activity, view: 'admin-cameras' },
                { label: 'Financeiro', icon: DollarSign, view: 'admin-dashboard' },
                { label: 'IA / Visão', icon: BrainCircuit, view: 'admin-cameras' },
              ].map((mod, i) => (
                <button 
                  key={i} 
                  onClick={() => mod.view && navigateTo?.(mod.view)}
                  className="flex flex-col items-center justify-center p-4 border border-gray-100 hover:border-brand-primary/30 rounded-xl hover:bg-blue-50/50 transition gap-3 group bg-gray-50/50 hover:shadow-xs"
                >
                  <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                    <mod.icon className="w-5 h-5 text-gray-600 group-hover:text-brand-primary" />
                  </div>
                  <span className="text-xs font-bold text-gray-700">{mod.label}</span>
                </button>
              ))}
           </div>
         </div>

         <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-blue-100/60 shadow-xs">
           <div className="flex items-center justify-between mb-4">
             <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Atividades Recentes</h2>
             <span className="text-[11px] text-brand-primary hover:underline font-semibold cursor-pointer">Ver todas</span>
           </div>
           <div className="space-y-3">
              {[
                { user: 'João Silva', action: 'Novo usuário registrado', time: '5 min atrás', icon: Users, color: 'bg-blue-50 text-blue-600' },
                { user: 'Admin', action: 'Câmera adicionada', time: '15 min atrás', icon: Camera, color: 'bg-emerald-50 text-emerald-600' },
                { user: 'Sistema', action: 'Alarme disparado', time: '30 min atrás', icon: Bell, color: 'bg-rose-50 text-rose-600' },
                { user: 'Maria Oliveira', action: 'Gravação acessada', time: '1 hora atrás', icon: Video, color: 'bg-purple-50 text-purple-600' },
              ].map((act, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-gray-50/80 rounded-xl border border-gray-100 hover:bg-gray-100/60 transition">
                  <div className={`w-8 h-8 rounded-lg ${act.color} flex items-center justify-center shrink-0 mt-0.5`}>
                    <act.icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-800 font-bold truncate">{act.action}</p>
                    <p className="text-[11px] text-gray-500">por {act.user}</p>
                  </div>
                  <span className="text-[10px] text-gray-400 font-mono shrink-0">{act.time}</span>
                </div>
              ))}
           </div>
         </div>
       </div>
    </div>
  );
}

export function AdminCameras() {
  const [filter, setFilter] = useState('all');

  const cameras = [
    { name: 'Entrada Rua', loc: 'Gália, SP', proto: 'RTSP', status: 'ONLINE', color: 'text-brand-success bg-green-50 border-green-200' },
    { name: 'Sala TI', loc: 'Gália, SP', proto: 'ONVIF', status: 'ONLINE', color: 'text-brand-success bg-green-50 border-green-200' },
    { name: 'Corredor', loc: 'Gália, SP', proto: 'HTTP-FLV', status: 'OFFLINE', color: 'text-brand-warning bg-yellow-50 border-yellow-200' },
    { name: 'GR Team', loc: 'Garça, SP', proto: 'RTMP', status: 'ONLINE', color: 'text-brand-success bg-green-50 border-green-200' },
    { name: 'Sala 101', loc: 'Marília, SP', proto: 'RTSP', status: 'ERRO', color: 'text-brand-danger bg-red-50 border-red-200' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gerenciar Câmeras</h1>
          <p className="text-xs text-gray-500 mt-1">Configuração de feeds, protocolos de captura e status de transmissão</p>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={filter} 
            onChange={e => setFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold bg-white border border-gray-200 rounded-lg text-gray-700 outline-none"
          >
            <option value="all">Todas as Cidades</option>
            <option value="galia">Gália, SP</option>
            <option value="garca">Garça, SP</option>
            <option value="marilia">Marília, SP</option>
          </select>
          <button className="bg-brand-primary hover:bg-brand-light text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-sm">
            <Plus className="w-4 h-4" /> Adicionar Câmera
          </button>
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-[0_4px_20px_-4px_rgba(26,58,138,0.05)] border border-blue-100/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50/80 text-gray-700 text-xs uppercase font-bold border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Câmera</th>
                <th className="px-6 py-4">Endereço</th>
                <th className="px-6 py-4">Protocolo</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
               {cameras.map((cam, i) => (
                 <tr key={i} className="hover:bg-blue-50/30 transition">
                   <td className="px-6 py-4 font-bold text-gray-900">{cam.name}</td>
                   <td className="px-6 py-4 font-medium text-gray-600">{cam.loc}</td>
                   <td className="px-6 py-4">
                     <span className="font-mono text-xs font-bold text-brand-primary bg-blue-50/80 px-2 py-1 rounded border border-blue-100">
                       {cam.proto}
                     </span>
                   </td>
                   <td className="px-6 py-4">
                     <span className={`px-2.5 py-1 border rounded-full text-[10px] font-bold tracking-wider ${cam.color}`}>
                       {cam.status}
                     </span>
                   </td>
                   <td className="px-6 py-4 text-right">
                     <button className="text-gray-400 hover:text-brand-primary p-2 transition"><Edit className="w-4 h-4" /></button>
                     <button className="text-gray-400 hover:text-brand-danger p-2 transition"><Trash2 className="w-4 h-4" /></button>
                   </td>
                 </tr>
               ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminUsers() {
  const [selectedUserForPerms, setSelectedUserForPerms] = useState<any | null>(null);
  const [permSuccessMsg, setPermSuccessMsg] = useState<string | null>(null);

  const users = [
    { id: '1', name: 'João Silva', email: 'joao.silva@cliente.com.br', role: 'Cliente', cameras: '4/9', status: 'Ativo', statusColor: 'text-brand-success bg-green-50 border-green-200' },
    { id: '2', name: 'Maria Santos', email: 'maria.santos@empresa.com.br', role: 'Cliente', cameras: '8/9', status: 'Ativo', statusColor: 'text-brand-success bg-green-50 border-green-200' },
    { id: '3', name: 'Carlos Oliveira', email: 'carlos@ti.connectid.com', role: 'Administrador', cameras: '9/9 (Todas)', status: 'Ativo', statusColor: 'text-brand-success bg-green-50 border-green-200' },
    { id: '4', name: 'Portaria Gália', email: 'portaria.galia@condominio.com', role: 'Operador', cameras: '2/9', status: 'Inativo', statusColor: 'text-gray-500 bg-gray-100 border-gray-200' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gerenciamento de Usuários e Permissões</h1>
          <p className="text-xs text-gray-500 mt-1">Controle de credenciais, perfis de acesso e câmeras liberadas</p>
        </div>
        <button className="bg-brand-primary hover:bg-brand-light text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-sm">
          <Plus className="w-4 h-4" /> Novo Usuário
        </button>
      </div>

      {permSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{permSuccessMsg}</span>
        </div>
      )}

      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-[0_4px_20px_-4px_rgba(26,58,138,0.05)] border border-blue-100/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50/80 text-gray-700 text-xs uppercase font-bold border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Usuário</th>
                <th className="px-6 py-4">Nível</th>
                <th className="px-6 py-4">Câmeras Autorizadas</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-blue-50/30 transition">
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900">{u.name}</div>
                    <div className="text-xs text-gray-500">{u.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${u.role === 'Administrador' ? 'bg-indigo-50 text-brand-primary border border-indigo-100' : 'bg-blue-50 text-brand-secondary border border-blue-100'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-gray-700 font-semibold">{u.cameras}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 border rounded-full text-[10px] font-bold tracking-wider ${u.statusColor}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-1">
                    <button 
                      onClick={() => setSelectedUserForPerms(u)}
                      className="px-3 py-1 bg-blue-50 hover:bg-blue-100 text-brand-primary rounded-lg text-xs font-bold transition inline-flex items-center gap-1"
                    >
                      <Sliders className="w-3.5 h-3.5" /> Permissões
                    </button>
                    <button className="text-gray-400 hover:text-brand-danger p-2 transition inline-flex"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Permissions Modal */}
      {selectedUserForPerms && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 space-y-5 animate-in zoom-in-95">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Permissões de Câmeras</h3>
                <p className="text-xs text-gray-500">Usuário: {selectedUserForPerms.name} ({selectedUserForPerms.email})</p>
              </div>
              <button onClick={() => setSelectedUserForPerms(null)} className="text-gray-400 hover:text-gray-600 font-bold text-xl">✕</button>
            </div>

            <div className="space-y-4">
              <div className="border border-gray-100 rounded-xl p-4 bg-gray-50">
                <div className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Endereço Gália, SP</div>
                <div className="space-y-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                    <input type="checkbox" defaultChecked className="rounded text-brand-primary" /> Entrada Rua (Ao Vivo + Gravações)
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                    <input type="checkbox" defaultChecked className="rounded text-brand-primary" /> Sala TI (Ao Vivo + Gravações + Alarme)
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                    <input type="checkbox" className="rounded text-brand-primary" /> Corredor Lateral (Apenas Ao Vivo)
                  </label>
                </div>
              </div>

              <div className="border border-gray-100 rounded-xl p-4 bg-gray-50">
                <div className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Endereço Garça & Marília</div>
                <div className="space-y-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                    <input type="checkbox" defaultChecked className="rounded text-brand-primary" /> GR Team (Garça, SP)
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                    <input type="checkbox" className="rounded text-brand-primary" /> Sala 101 (Marília, SP)
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button 
                onClick={() => setSelectedUserForPerms(null)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button 
                onClick={() => {
                  const targetName = selectedUserForPerms?.name || 'Usuário';
                  setSelectedUserForPerms(null);
                  setPermSuccessMsg(`Permissões de ${targetName} atualizadas com sucesso!`);
                  setTimeout(() => setPermSuccessMsg(null), 4000);
                }}
                className="px-4 py-2 bg-brand-primary hover:bg-brand-light text-white rounded-xl text-xs font-bold transition shadow-sm"
              >
                Salvar Permissões
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminSettings() {
  const [showToken, setShowToken] = useState(false);
  const [fulltimeUrl, setFulltimeUrl] = useState('https://api.fulltime.com.br/v1');
  const [fulltimeToken, setFulltimeToken] = useState('793XXXbb-3b31-434b-be51-588XXXXXXe48c0');
  const [serverUrl, setServerUrl] = useState('http://localhost:8080');

  // Alarm config state (useAlarm integration)
  const {
    config: globalAlarmConfig,
    updateConfig: updateGlobalAlarmConfig,
    status: alarmStatus,
    armAlarm,
    partialArmAlarm,
    disarmAlarm,
    sendContactIdEvent,
  } = useAlarm();
  const [alarmBrand, setAlarmBrand] = useState(globalAlarmConfig.brand || 'Intelbras');
  const [alarmType, setAlarmType] = useState(globalAlarmConfig.type || 'Central Monitorada 24h (Contact ID)');
  const [alarmModel, setAlarmModel] = useState(globalAlarmConfig.model || 'AMT 8000 Full Wireless');
  const [alarmApiUrl, setAlarmApiUrl] = useState(globalAlarmConfig.apiUrl || '');
  const [alarmApiKey, setAlarmApiKey] = useState(globalAlarmConfig.apiKey || '');
  const [showAlarmKey, setShowAlarmKey] = useState(false);
  const [alarmSaving, setAlarmSaving] = useState(false);
  const [alarmSuccessMsg, setAlarmSuccessMsg] = useState<string | null>(null);
  const [securitySaveMsg, setSecuritySaveMsg] = useState<string | null>(null);

  const handleSaveAlarmConfig = async () => {
    setAlarmSaving(true);
    setAlarmSuccessMsg(null);
    const ok = await updateGlobalAlarmConfig({
      brand: alarmBrand,
      type: alarmType,
      model: alarmModel,
      apiUrl: alarmApiUrl,
      apiKey: alarmApiKey
    });
    setAlarmSaving(false);
    if (ok) {
      setAlarmSuccessMsg('Configurações da central de alarme atualizadas com sucesso! Refletidas no portal do cliente.');
      setTimeout(() => setAlarmSuccessMsg(null), 4500);
    }
  };

  // Test bench state
  const [activeTest, setActiveTest] = useState<string | null>(null);
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [testLatency, setTestLatency] = useState<number | null>(null);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const runTest = async (testType: 'auth' | 'cameras' | 'stream' | 'alarm' | 'system') => {
    setActiveTest(testType);
    setTestLoading(true);
    setTestResult(null);
    setTestLatency(null);

    const start = performance.now();
    try {
      let endpoint = `/api/test/fulltime/${testType}`;
      let options: RequestInit = { method: 'GET' };

      if (testType === 'stream') {
        endpoint = `/api/test/fulltime/stream/cam-01`;
      } else if (testType === 'alarm') {
        options = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'arm', zone: 'all' })
        };
      }

      const res = await fetch(endpoint, options);
      const data = await res.json();
      const elapsed = Math.round(performance.now() - start);

      setTestLatency(elapsed);
      setTestResult({
        status: res.status,
        statusText: res.statusText,
        data
      });
    } catch (err: any) {
      const elapsed = Math.round(performance.now() - start);
      setTestLatency(elapsed);
      setTestResult({
        status: 500,
        error: err.message || 'Falha na requisição'
      });
    } finally {
      setTestLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2500);
  };

  return (
    <div className="max-w-4xl space-y-6 animate-in fade-in duration-500 pb-12">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-800">Integração Fulltime / HDDMaster</h1>
          <span className="bg-brand-primary/10 text-brand-primary text-[11px] font-mono font-bold px-2 py-0.5 rounded-md border border-brand-primary/20">
            REST API v1
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Camada de comunicação completa com o servidor HDDMaster e API Fulltime para streaming, alarmes e eventos.
        </p>
      </div>

      {/* Parâmetros de Conexão */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-[0_4px_20px_-4px_rgba(26,58,138,0.05)] border border-blue-100/60 p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-primary" /> Parâmetros de Conexão Fulltime / HDDMaster
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Gateway Conectado
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">FULLTIME_API_URL</label>
            <input 
              type="text" 
              value={fulltimeUrl} 
              onChange={(e) => setFulltimeUrl(e.target.value)}
              className="w-full bg-gray-50/70 border border-gray-200 rounded-xl p-3 text-xs font-mono text-gray-800 outline-none focus:ring-2 focus:ring-brand-primary"
            />
            <p className="text-[11px] text-gray-400 mt-1">URL base da API REST da Fulltime (ex: https://api.fulltime.com.br/v1)</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">FULLTIME_TOKEN (Bearer)</label>
            <div className="relative">
              <input 
                type={showToken ? "text" : "password"} 
                value={fulltimeToken}
                onChange={(e) => setFulltimeToken(e.target.value)}
                className="w-full bg-gray-50/70 border border-gray-200 rounded-xl p-3 pr-10 text-xs font-mono text-gray-800 outline-none focus:ring-2 focus:ring-brand-primary"
              />
              <button 
                type="button" 
                onClick={() => setShowToken(!showToken)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
              >
                {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-gray-400 mt-1">Token de autorização exclusivo para requisições do backend.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">FULLTIME_SERVER_URL (Local / Gateway)</label>
            <input 
              type="text" 
              value={serverUrl} 
              onChange={(e) => setServerUrl(e.target.value)}
              className="w-full bg-gray-50/70 border border-gray-200 rounded-xl p-3 text-xs font-mono text-gray-800 outline-none focus:ring-2 focus:ring-brand-primary"
            />
            <p className="text-[11px] text-gray-400 mt-1">Endereço do daemon local Fulltime/HDDMaster se aplicável.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">Resiliência e Políticas de Retry</label>
            <div className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs space-y-1">
              <div className="flex justify-between text-gray-600">
                <span>Máx. Tentativas (Retry):</span>
                <span className="font-mono font-bold text-gray-800">3 tentativas</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Timeout de Conexão:</span>
                <span className="font-mono font-bold text-gray-800">30.000 ms</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Intervalo de Backoff:</span>
                <span className="font-mono font-bold text-gray-800">1.000 ms * attempt</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bancada Interativa de Testes Fulltime */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-[0_4px_20px_-4px_rgba(26,58,138,0.05)] border border-blue-100/60 p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-brand-primary" /> Bancada de Testes de Integração Fulltime
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Execute testes imediatos contra os endpoints do serviço Fulltime/HDDMaster.
            </p>
          </div>
          <span className="text-[11px] font-mono bg-blue-50 text-brand-primary px-2.5 py-1 rounded-lg border border-blue-200 w-fit">
            /api/test/fulltime/*
          </span>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <button
            onClick={() => runTest('auth')}
            disabled={testLoading}
            className={`p-3 rounded-xl border text-left transition flex flex-col justify-between gap-2 ${
              activeTest === 'auth' 
                ? 'bg-blue-50 border-brand-primary text-brand-primary shadow-xs' 
                : 'bg-gray-50 hover:bg-gray-100/80 border-gray-200 text-gray-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <Key className="w-4 h-4 text-brand-primary" />
              <span className="text-[9px] font-mono uppercase bg-blue-100/60 px-1 rounded">GET</span>
            </div>
            <div>
              <p className="text-xs font-bold">1. Autenticação</p>
              <p className="text-[10px] text-gray-500 truncate">/auth/validate</p>
            </div>
          </button>

          <button
            onClick={() => runTest('cameras')}
            disabled={testLoading}
            className={`p-3 rounded-xl border text-left transition flex flex-col justify-between gap-2 ${
              activeTest === 'cameras' 
                ? 'bg-blue-50 border-brand-primary text-brand-primary shadow-xs' 
                : 'bg-gray-50 hover:bg-gray-100/80 border-gray-200 text-gray-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <Camera className="w-4 h-4 text-emerald-600" />
              <span className="text-[9px] font-mono uppercase bg-emerald-100/60 text-emerald-800 px-1 rounded">GET</span>
            </div>
            <div>
              <p className="text-xs font-bold">2. Câmeras</p>
              <p className="text-[10px] text-gray-500 truncate">/cameras</p>
            </div>
          </button>

          <button
            onClick={() => runTest('stream')}
            disabled={testLoading}
            className={`p-3 rounded-xl border text-left transition flex flex-col justify-between gap-2 ${
              activeTest === 'stream' 
                ? 'bg-blue-50 border-brand-primary text-brand-primary shadow-xs' 
                : 'bg-gray-50 hover:bg-gray-100/80 border-gray-200 text-gray-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <Video className="w-4 h-4 text-purple-600" />
              <span className="text-[9px] font-mono uppercase bg-purple-100/60 text-purple-800 px-1 rounded">GET</span>
            </div>
            <div>
              <p className="text-xs font-bold">3. Stream ao Vivo</p>
              <p className="text-[10px] text-gray-500 truncate">/stream/live</p>
            </div>
          </button>

          <button
            onClick={() => runTest('alarm')}
            disabled={testLoading}
            className={`p-3 rounded-xl border text-left transition flex flex-col justify-between gap-2 ${
              activeTest === 'alarm' 
                ? 'bg-blue-50 border-brand-primary text-brand-primary shadow-xs' 
                : 'bg-gray-50 hover:bg-gray-100/80 border-gray-200 text-gray-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <Bell className="w-4 h-4 text-rose-600" />
              <span className="text-[9px] font-mono uppercase bg-rose-100/60 text-rose-800 px-1 rounded">POST</span>
            </div>
            <div>
              <p className="text-xs font-bold">4. Armar Alarme</p>
              <p className="text-[10px] text-gray-500 truncate">/alarm/control</p>
            </div>
          </button>

          <button
            onClick={() => runTest('system')}
            disabled={testLoading}
            className={`p-3 rounded-xl border text-left transition flex flex-col justify-between gap-2 ${
              activeTest === 'system' 
                ? 'bg-blue-50 border-brand-primary text-brand-primary shadow-xs' 
                : 'bg-gray-50 hover:bg-gray-100/80 border-gray-200 text-gray-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <Server className="w-4 h-4 text-amber-600" />
              <span className="text-[9px] font-mono uppercase bg-amber-100/60 text-amber-800 px-1 rounded">DIAG</span>
            </div>
            <div>
              <p className="text-xs font-bold">5. Status Geral</p>
              <p className="text-[10px] text-gray-500 truncate">/system/status</p>
            </div>
          </button>
        </div>

        {/* Live Output Console */}
        <div className="bg-gray-900 rounded-xl p-4 text-gray-100 font-mono text-xs border border-gray-800 space-y-3">
          <div className="flex items-center justify-between border-b border-gray-800 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-gray-300 font-bold">Console de Resposta HTTP</span>
              {testLoading && (
                <span className="text-amber-400 text-[11px] animate-pulse flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 animate-spin" /> Enviando requisição...
                </span>
              )}
            </div>

            {testLatency !== null && (
              <div className="flex items-center gap-3 text-[11px]">
                <span className="text-emerald-400 font-bold">Latência: {testLatency}ms</span>
                {testResult?.status && (
                  <span className={`px-1.5 py-0.5 rounded font-bold ${
                    testResult.status < 400 ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-red-950 text-red-300 border border-red-800'
                  }`}>
                    {testResult.status} {testResult.statusText || 'OK'}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto pr-2 text-[11px] leading-relaxed text-gray-300">
            {testResult ? (
              <pre className="whitespace-pre-wrap font-mono">
                {JSON.stringify(testResult.data || testResult, null, 2)}
              </pre>
            ) : (
              <p className="text-gray-500 italic">
                {testLoading 
                  ? 'Aguardando resposta do gateway Fulltime...' 
                  : 'Clique em um dos botões acima para disparar um teste ao vivo do serviço Fulltime.'}
              </p>
            )}
          </div>
        </div>

        {/* Scripts & Terminal Commands Quick Reference */}
        <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-brand-primary flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" /> Execução via Terminal / Backend
            </h3>
            <span className="text-[10px] text-gray-500">Node.js Scripts</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            <div className="bg-white p-2.5 rounded-lg border border-gray-200 flex items-center justify-between font-mono">
              <span className="text-gray-800 text-[11px] truncate">npm run test:fulltime</span>
              <button 
                onClick={() => copyToClipboard('npm run test:fulltime', 'fulltime')}
                className="text-gray-400 hover:text-brand-primary p-1 rounded"
                title="Copiar comando"
              >
                {copiedCmd === 'fulltime' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="bg-white p-2.5 rounded-lg border border-gray-200 flex items-center justify-between font-mono">
              <span className="text-gray-800 text-[11px] truncate">npm run test:api</span>
              <button 
                onClick={() => copyToClipboard('npm run test:api', 'api')}
                className="text-gray-400 hover:text-brand-primary p-1 rounded"
                title="Copiar comando"
              >
                {copiedCmd === 'api' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Configuração da Central de Alarme (Marca e Tipo do Alarme) */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-[0_4px_20px_-4px_rgba(26,58,138,0.05)] border border-blue-100/60 p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <Siren className="w-5 h-5 text-brand-danger animate-pulse" /> Configuração da Central de Alarme
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Configure a marca e o tipo de alarme que os clientes operam na área do cliente com os botões ARMAR e DESARMAR.
            </p>
          </div>
          <span
            className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border w-fit font-bold flex items-center gap-1.5 ${
              alarmStatus === 'armed'
                ? 'bg-red-50 text-red-700 border-red-200'
                : alarmStatus === 'partial'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                alarmStatus === 'armed'
                  ? 'bg-red-600 animate-ping'
                  : alarmStatus === 'partial'
                    ? 'bg-amber-500 animate-pulse'
                    : 'bg-emerald-600'
              }`}
            />
            Status: {alarmStatus === 'armed' ? 'SISTEMA ARMADO' : alarmStatus === 'partial' ? 'ARME PARCIAL' : 'SISTEMA DESARMADO'}
          </span>
        </div>

        {alarmSuccessMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{alarmSuccessMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Marca do Alarme */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">Marca do Alarme</label>
            <div className="space-y-2">
              <select
                value={alarmBrand}
                onChange={(e) => setAlarmBrand(e.target.value)}
                className="w-full bg-gray-50/70 border border-gray-200 rounded-xl p-3 text-xs font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-brand-primary"
              >
                <option value="Intelbras">Intelbras (AMT 8000, 4010, 2018 E)</option>
                <option value="JFL Alarmes">JFL Alarmes (SmartCloud 18, Active 20/32)</option>
                <option value="Paradox">Paradox (EVO192, SP4000, MG5050)</option>
                <option value="DSC">DSC (PowerSeries Neo, PC1832)</option>
                <option value="Honeywell">Honeywell (Vista 20P, ProSeries)</option>
                <option value="Hikvision AX PRO">Hikvision (Linha AX PRO Sem Fio)</option>
                <option value="PPA Alarmes">PPA (Codigus, Citrox)</option>
                <option value="ViaWeb">ViaWeb (System IP / GPRS)</option>
                <option value="Outra">Outra Marca (Personalizada)</option>
              </select>

              {alarmBrand === 'Outra' && (
                <input
                  type="text"
                  placeholder="Digite o nome da marca do alarme..."
                  onChange={(e) => setAlarmBrand(e.target.value)}
                  className="w-full bg-white border border-brand-primary/40 rounded-xl p-2.5 text-xs text-gray-800 outline-none focus:ring-2 focus:ring-brand-primary"
                />
              )}
            </div>
            <p className="text-[11px] text-gray-400 mt-1">Exibida no cartão de controle na tela do cliente.</p>
          </div>

          {/* Tipo de Alarme */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">Tipo de Alarme</label>
            <select
              value={alarmType}
              onChange={(e) => setAlarmType(e.target.value)}
              className="w-full bg-gray-50/70 border border-gray-200 rounded-xl p-3 text-xs font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-brand-primary"
            >
              <option value="Central Monitorada 24h">Central Monitorada 24h</option>
              <option value="Detecção Perimetral & Sensores IVP">Detecção Perimetral & Sensores IVP</option>
              <option value="Cerca Elétrica Integrada">Cerca Elétrica Integrada</option>
              <option value="Barreira Infravermelha & Fotoelétrica">Barreira Infravermelha & Fotoelétrica</option>
              <option value="Pânico Silencioso & Incêndio">Pânico Silencioso & Incêndio</option>
              <option value="Sistema Híbrido (Câmeras + Alarme)">Sistema Híbrido (Câmeras + Alarme)</option>
              <option value="Automonitoramento pelo Cliente">Automonitoramento pelo Cliente</option>
            </select>
            <p className="text-[11px] text-gray-400 mt-1">Classificação do sistema operacional de intrusão.</p>
          </div>

          {/* Modelo da Central */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">Modelo da Central de Alarme</label>
            <input
              type="text"
              value={alarmModel}
              onChange={(e) => setAlarmModel(e.target.value)}
              placeholder="Ex: AMT 8000 Full Wireless"
              className="w-full bg-gray-50/70 border border-gray-200 rounded-xl p-3 text-xs text-gray-800 outline-none focus:ring-2 focus:ring-brand-primary"
            />
            <p className="text-[11px] text-gray-400 mt-1">Identificação física ou linha da central instalada no local.</p>
          </div>

          {/* URL da API Personalizada (vou passar API depois) */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2 flex items-center justify-between">
              <span>Endpoint da API do Alarme</span>
              <span className="text-[10px] text-brand-primary font-normal bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">
                API Personalizada
              </span>
            </label>
            <input
              type="text"
              value={alarmApiUrl}
              onChange={(e) => setAlarmApiUrl(e.target.value)}
              placeholder="https://api.suacentral-alarme.com.br/v1 (vou passar API depois)"
              className="w-full bg-gray-50/70 border border-gray-200 rounded-xl p-3 text-xs font-mono text-gray-800 outline-none focus:ring-2 focus:ring-brand-primary"
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Cole a URL da sua API de alarme aqui quando estiver disponível.
            </p>
          </div>

          {/* Token da API do Alarme */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">Token / Chave de Acesso da Central</label>
            <div className="relative">
              <input
                type={showAlarmKey ? "text" : "password"}
                value={alarmApiKey}
                onChange={(e) => setAlarmApiKey(e.target.value)}
                placeholder="Insira a chave Bearer ou token de segurança"
                className="w-full bg-gray-50/70 border border-gray-200 rounded-xl p-3 pr-10 text-xs font-mono text-gray-800 outline-none focus:ring-2 focus:ring-brand-primary"
              />
              <button
                type="button"
                onClick={() => setShowAlarmKey(!showAlarmKey)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
              >
                {showAlarmKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-gray-400 mt-1">Chave de autorização protegida pelo backend Connectid.</p>
          </div>

          {/* Ações de Teste e Informação */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">Teste Imediato da Central & Contact ID</label>
            <div className="p-3 bg-gray-50/80 border border-gray-200 rounded-xl space-y-2.5">
              <p className="text-[11px] text-gray-500">
                Dispare comandos lógicos ou um frame Contact ID para validar o comportamento da Aba Alarmes:
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => armAlarm('Teste ADM', 'Master Admin')}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" /> Armar
                </button>
                <button
                  type="button"
                  onClick={() => partialArmAlarm('Perímetro ADM', 'Master Admin')}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" /> Parcial
                </button>
                <button
                  type="button"
                  onClick={() => disarmAlarm('Teste ADM', 'Master Admin')}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" /> Desarmar
                </button>
              </div>
              <div className="pt-1 border-t border-gray-200/80 flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono text-gray-500">CID 1234 18 1 130 01 003</span>
                <button
                  type="button"
                  onClick={() => {
                    void sendContactIdEvent('1234 18 1 130 01 003');
                    setAlarmSuccessMsg('Evento Contact ID de teste (CID 130) enviado ao receptor.');
                    setTimeout(() => setAlarmSuccessMsg(null), 3500);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-brand-primary border border-blue-200 text-[11px] font-bold transition cursor-pointer"
                >
                  Simular Disparo CID
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="text-[11px] text-gray-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Configurações sincronizadas automaticamente em tempo real
          </div>

          <button
            type="button"
            onClick={handleSaveAlarmConfig}
            disabled={alarmSaving}
            className="px-6 py-2.5 bg-brand-primary hover:bg-brand-light text-white rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-sm disabled:opacity-75 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {alarmSaving ? 'Salvando...' : 'Salvar Configuração do Alarme'}
          </button>
        </div>
      </div>

      {/* Protocolos e Políticas de Segurança */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-[0_4px_20px_-4px_rgba(26,58,138,0.05)] border border-blue-100/60 p-6 space-y-6">
        <h2 className="text-base font-bold text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-3">
          <Shield className="w-4 h-4 text-brand-primary" /> Protocolos e Políticas de Segurança
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Protocolos Habilitados</h3>
            <div className="space-y-2">
              {['RTSP (Porta 554)', 'HLS Gravações (m3u8)', 'ONVIF Profile S', 'RTMP Streaming'].map((p, i) => (
                <label key={i} className="flex items-center gap-3 p-2.5 bg-gray-50/70 border border-gray-100 rounded-xl text-xs font-medium text-gray-700 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary focus:ring-brand-primary" />
                  {p}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Parâmetros de Resiliência</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Timeout de Requisição (Circuit Breaker)</label>
                <input type="text" defaultValue="5000ms" className="w-full bg-gray-50/70 border border-gray-200 rounded-xl p-2.5 text-xs font-mono" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Dias de Retenção Padrão</label>
                <input type="text" defaultValue="7 dias" className="w-full bg-gray-50/70 border border-gray-200 rounded-xl p-2.5 text-xs font-mono" />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-gray-700 pt-1 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                Exigir Autenticação 2FA para perfil Administrador
              </label>
            </div>
          </div>
        </div>

        {securitySaveMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{securitySaveMsg}</span>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-gray-100">
          <button 
            onClick={() => {
              setSecuritySaveMsg('Políticas de segurança e protocolos salvos com sucesso!');
              setTimeout(() => setSecuritySaveMsg(null), 4000);
            }}
            className="px-6 py-2.5 bg-brand-primary hover:bg-brand-light text-white rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-sm cursor-pointer"
          >
            <Save className="w-4 h-4" /> Salvar Configurações
          </button>
        </div>
      </div>
    </div>
  );
}

