'use client';

import React, { useState } from 'react';
import { 
  Camera, Calendar, Bell, Users, LayoutDashboard, Shield, Settings, 
  Menu, X, LogOut, Video, ChevronLeft, ChevronRight, User as UserIcon, 
  Circle, Lock, ShieldAlert, Sparkles, LogIn, Siren, Bot
} from 'lucide-react';
import { UserDashboard, CameraGrid, AlarmsView } from '@/components/views/UserViews';
import { AdminDashboard, AdminCameras, AdminUsers, AdminSettings } from '@/components/views/AdminViews';
import RecordingCalendar from '@/components/RecordingCalendar';
import AutomationView from '@/components/views/AutomationView';
import AlarmCardModal from '@/components/AlarmCardModal';
import { AuthProvider, useAuth, MASTER_ADMIN_EMAIL } from '@/context/AuthContext';
import { AlarmProvider, useAlarm } from '@/context/AlarmContext';
import LoginView from '@/components/auth/LoginView';

type View = 'dashboard' | 'cameras' | 'recordings' | 'alarms' | 'automation' | 'admin-dashboard' | 'admin-cameras' | 'admin-users' | 'admin-settings';

function MainAppContent() {
  const { user, isMasterAdmin, switchProfile, logout } = useAuth();
  const { status: alarmStatus, openCard: openAlarmCard } = useAlarm();
  const [view, setView] = useState<View>('admin-dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const navigateTo = (v: View) => {
    setView(v);
    setMobileMenuOpen(false);
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' as View },
    { icon: Camera, label: 'Câmeras', id: 'cameras' as View },
    { icon: Calendar, label: 'Gravações', id: 'recordings' as View },
    { icon: Bell, label: 'Alarmes', id: 'alarms' as View },
    { icon: Bot, label: 'Automações IoT', id: 'automation' as View },
  ];

  const adminItems = [
    { icon: LayoutDashboard, label: 'Dashboard', id: 'admin-dashboard' as View },
    { icon: Camera, label: 'Câmeras', id: 'admin-cameras' as View },
    { icon: Users, label: 'Usuários', id: 'admin-users' as View },
    { icon: Settings, label: 'Configurações', id: 'admin-settings' as View },
  ];

  const isAdminView = view.startsWith('admin-');

  const renderView = () => {
    // Verificação estrita de Master Admin para todas as rotas administrativas
    if (isAdminView && !isMasterAdmin) {
      return (
        <div className="animate-in fade-in zoom-in-95 duration-300 flex items-center justify-center min-h-[60vh] p-4">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 max-w-lg w-full text-center border border-red-100 shadow-2xl relative overflow-hidden">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl shadow-xs">
              <ShieldAlert className="w-8 h-8 text-brand-danger" />
            </div>
            
            <h2 className="text-2xl font-black text-gray-800 tracking-tight mb-2">Acesso Negado</h2>
            
            <p className="text-xs text-gray-600 leading-relaxed mb-4">
              Você está conectado como <span className="font-bold text-gray-800">{user?.email || 'Visitante'}</span>.
              O painel de administração é de acesso <strong className="text-red-600">exclusivo</strong> para o e-mail:
            </p>

            <div className="p-3 bg-red-50/80 border border-red-200/80 rounded-xl text-xs font-mono text-red-700 mb-6 font-bold break-all">
              {MASTER_ADMIN_EMAIL}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                onClick={() => navigateTo('dashboard')}
                className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition"
              >
                Ir para Dashboard do Cliente
              </button>

              <button
                onClick={() => switchProfile('master')}
                className="px-4 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-light text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
              >
                <Shield className="w-3.5 h-3.5 text-brand-secondary" />
                Alternar para Master Admin
              </button>
            </div>
          </div>
        </div>
      );
    }

    switch (view) {
      case 'dashboard': return <UserDashboard navigateTo={navigateTo} />;
      case 'cameras': return <CameraGrid navigateTo={navigateTo} />;
      case 'recordings': return (
        <div className="animate-in fade-in duration-500 max-w-6xl mx-auto space-y-6">
           <div>
             <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
               <Calendar className="text-brand-primary w-6 h-6" /> Busca e Reprodução de Gravações
             </h1>
             <p className="text-xs text-gray-500 mt-1">Busca de gravações de 1 a 7 dias com transmissão segura em HLS via proxy VPS.</p>
           </div>
           <RecordingCalendar />
        </div>
      );
      case 'alarms': return <AlarmsView />;
      case 'automation': return <AutomationView />;
      case 'admin-dashboard': return <AdminDashboard navigateTo={navigateTo} />;
      case 'admin-cameras': return <AdminCameras />;
      case 'admin-users': return <AdminUsers />;
      case 'admin-settings': return <AdminSettings />;
      default: return <UserDashboard navigateTo={navigateTo} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F0F4FA] via-[#F8FAFD] to-[#EDF3FB] font-sans text-gray-900 flex flex-col md:flex-row overflow-hidden relative selection:bg-brand-secondary/20 selection:text-brand-primary">
      
      {/* Soft Ambient Brand Glows in the background */}
      <div className="pointer-events-none absolute -top-40 -right-40 w-96 h-96 rounded-full bg-[#1A3A8A]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-[#00B4D8]/5 blur-3xl" />

      {/* Mobile Header */}
      <div className="md:hidden bg-brand-primary text-white p-4 flex items-center justify-between shadow-md z-30 relative">
        <div className="flex items-center gap-2 font-bold text-lg">
           <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
             <Shield className="w-5 h-5 text-brand-secondary" />
           </div>
           <span>Connectid Cam</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 rounded-lg hover:bg-white/10 text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Collapsible Sidebar (5.3 Componente Layout) */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-30
        ${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0B1528] text-gray-300 flex flex-col transition-all duration-300 ease-in-out shrink-0
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        border-r border-gray-800/80 shadow-xl
      `}>
        {/* Brand Header */}
        <div className="p-4 border-b border-gray-800/80 flex items-center justify-between h-16">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white shrink-0 shadow-sm shadow-brand-primary/40">
              <Shield className="w-5 h-5 text-white" />
            </div>
            {sidebarOpen && (
              <div className="leading-tight transition-opacity duration-200">
                <span className="text-base font-black tracking-tight text-white block">Connectid</span>
                <span className="text-[10px] font-bold text-brand-secondary tracking-widest uppercase">Cam Nuvem</span>
              </div>
            )}
          </div>
          
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden md:flex text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-gray-800/60 transition"
            title={sidebarOpen ? "Recolher menu" : "Expandir menu"}
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
          {/* Client Section */}
          <div>
            {sidebarOpen && (
              <div className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Portal Cliente
              </div>
            )}
            <div className="space-y-1 mt-1">
              {menuItems.map((item) => (
                <SidebarItem 
                  key={item.id}
                  icon={item.icon} 
                  label={item.label} 
                  active={view === item.id} 
                  collapsed={!sidebarOpen}
                  onClick={() => navigateTo(item.id)} 
                />
              ))}
            </div>
          </div>

          {/* Admin Section (Com destaque Master Admin) */}
          <div className="pt-2 border-t border-gray-800/60">
            {sidebarOpen && (
              <div className="px-3 py-1 text-[10px] font-bold text-brand-secondary uppercase tracking-wider flex items-center justify-between">
                <span>Administração</span>
                {isMasterAdmin && (
                  <span className="text-[9px] bg-brand-primary/80 text-white px-1.5 py-0.5 rounded font-mono">
                    Master
                  </span>
                )}
              </div>
            )}
            <div className="space-y-1 mt-1">
              {adminItems.map((item) => (
                <SidebarItem 
                  key={item.id}
                  icon={item.icon} 
                  label={item.label} 
                  active={view === item.id} 
                  collapsed={!sidebarOpen}
                  onClick={() => navigateTo(item.id)} 
                />
              ))}
            </div>
          </div>
        </nav>

        {/* User Info & Switch Profile Section */}
        <div className="p-3 bg-[#080E1B] border-t border-gray-800/80">
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shrink-0 shadow-xs ${
              isMasterAdmin 
                ? 'bg-gradient-to-tr from-amber-500 to-brand-primary' 
                : 'bg-gradient-to-br from-brand-primary to-brand-light'
            }`}>
              {isMasterAdmin ? 'GM' : 'JS'}
            </div>
            {sidebarOpen && (
              <div className="flex-1 overflow-hidden">
                <div className="flex items-center gap-1">
                  <p className="text-xs font-bold text-white truncate">{user?.name || 'Visitante'}</p>
                  {isMasterAdmin && <Shield className="w-3 h-3 text-brand-secondary shrink-0" />}
                </div>
                <p className="text-[10px] text-gray-400 font-mono truncate" title={user?.email}>
                  {user?.email || 'Desconectado'}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <button 
              onClick={() => switchProfile(isMasterAdmin ? 'client' : 'master')}
              className={`w-full py-2 px-2.5 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 border ${
                sidebarOpen 
                  ? 'bg-gray-800/80 hover:bg-gray-700/80 text-gray-200 border-gray-700' 
                  : 'bg-transparent text-gray-400 hover:text-white border-transparent'
              }`}
              title={`Alternar para modo ${isMasterAdmin ? 'Cliente' : 'Master Admin'}`}
            >
              <LogOut className="w-3.5 h-3.5 shrink-0 text-brand-secondary" />
              {sidebarOpen && <span>{isMasterAdmin ? 'Ver como Cliente' : 'Ativar Master Admin'}</span>}
            </button>

            {sidebarOpen && (
              <button
                onClick={() => setLoginModalOpen(true)}
                className="w-full py-1.5 px-2 rounded-lg text-[11px] text-gray-400 hover:text-white hover:bg-white/5 transition flex items-center justify-center gap-1.5"
              >
                <LogIn className="w-3 h-3" />
                <span>Trocar Conta / Login</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Desktop Topbar Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-blue-100/60 h-16 flex items-center justify-between px-6 md:px-8 shrink-0 z-10 shadow-xs">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold text-gray-800 tracking-tight flex items-center gap-2">
              Connectid Cam Nuvem
              <span className="text-gray-300 font-normal">/</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full capitalize bg-blue-50 text-brand-primary border border-blue-100">
                {isAdminView ? 'Painel Administrativo' : 'Portal do Cliente'}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Botão ALARME com Modal Instantâneo */}
            <button 
              onClick={openAlarmCard}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-bold text-xs transition shadow-xs cursor-pointer border ${
                alarmStatus === 'armed'
                  ? 'bg-red-600 hover:bg-red-700 text-white border-red-500 shadow-red-500/20'
                  : alarmStatus === 'partial'
                    ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-400 shadow-amber-500/20'
                    : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-200'
              }`}
              title="Controle da Central de Alarme (Armar / Parcial / Desarmar)"
            >
              <Siren className={`w-3.5 h-3.5 ${alarmStatus === 'armed' ? 'animate-pulse text-white' : alarmStatus === 'partial' ? 'text-white' : 'text-emerald-600'}`} />
              <span>ALARME</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono font-bold ${
                alarmStatus === 'armed'
                  ? 'bg-red-800 text-white'
                  : alarmStatus === 'partial'
                    ? 'bg-amber-700 text-white'
                    : 'bg-emerald-100 text-emerald-800'
              }`}>
                {alarmStatus === 'armed' ? 'ARMADO' : alarmStatus === 'partial' ? 'PARCIAL' : 'DESARMADO'}
              </span>
            </button>

            {/* User Profile Badge */}
            <div className="hidden sm:flex items-center gap-2.5 bg-gray-50/80 border border-gray-200/80 px-3 py-1.5 rounded-xl">
              <div className={`w-2.5 h-2.5 rounded-full ${isMasterAdmin ? 'bg-amber-500' : 'bg-brand-success'} animate-pulse`} />
              <div className="text-xs">
                <span className="font-bold text-gray-800">{user?.name}</span>
                <span className="text-gray-400 mx-1.5">·</span>
                <span className="text-[11px] font-mono text-gray-500 font-semibold">{user?.email}</span>
              </div>
            </div>

            <button 
              onClick={() => navigateTo('alarms')}
              className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-gray-500 hover:bg-blue-50 hover:text-brand-primary transition relative border border-gray-200 shadow-2xs"
              title="Central de Notificações / Alarmes"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-danger ring-2 ring-white"></span>
            </button>
          </div>
        </header>

        {/* Page Content with soft brand canvas */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
           {renderView()}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-200 flex justify-around p-2 pb-safe z-20 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <BottomNavItem icon={Video} label="Câmeras" active={view === 'cameras'} onClick={() => navigateTo('cameras')} />
        <BottomNavItem icon={Calendar} label="Gravações" active={view === 'recordings'} onClick={() => navigateTo('recordings')} />
        <BottomNavItem icon={Bell} label="Alarmes" active={view === 'alarms'} onClick={() => navigateTo('alarms')} />
        <BottomNavItem icon={Shield} label="Admin" active={isAdminView} onClick={() => navigateTo('admin-dashboard')} />
      </div>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)}></div>
      )}

      {/* Card Modal de Alarme Armar/Desarmar */}
      <AlarmCardModal />

      {/* Login Modal */}
      {loginModalOpen && (
        <LoginView 
          onSuccess={() => setLoginModalOpen(false)} 
          onCancel={() => setLoginModalOpen(false)} 
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AlarmProvider>
        <MainAppContent />
      </AlarmProvider>
    </AuthProvider>
  );
}

function SidebarItem({ 
  icon: Icon, 
  label, 
  active, 
  collapsed, 
  onClick 
}: { 
  icon: any; 
  label: string; 
  active: boolean; 
  collapsed: boolean; 
  onClick: () => void 
}) {
  return (
    <button 
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={`w-full flex items-center ${collapsed ? 'justify-center px-0' : 'px-3.5'} py-2.5 rounded-xl transition-all text-xs font-semibold ${
        active 
          ? 'bg-gradient-to-r from-brand-primary to-brand-light text-white shadow-md shadow-brand-primary/20' 
          : 'hover:bg-white/5 text-gray-400 hover:text-gray-100'
      }`}
    >
      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-brand-secondary' : ''} ${collapsed ? '' : 'mr-3'}`} />
      {!collapsed && <span className="truncate">{label}</span>}
    </button>
  );
}

function BottomNavItem({ icon: Icon, label, active, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 p-2 w-16 transition ${
        active ? 'text-brand-primary' : 'text-gray-400 hover:text-gray-600'
      }`}
    >
      <Icon className={`w-5 h-5 ${active ? 'text-brand-primary fill-brand-primary/10' : ''}`} />
      <span className="text-[10px] font-bold">{label}</span>
    </button>
  );
}

