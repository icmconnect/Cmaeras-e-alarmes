import React from 'react';
import { CameraCard } from '../CameraCard';
import { Activity, Bell, HardDrive, MapPin, Video, PlayCircle } from 'lucide-react';
import RecordingCalendar from '../RecordingCalendar';

const MOCK_CAMERAS = [
  { id: '1', name: 'Entrada Rua', address: 'Gália, SP', protocol: 'RTSP', status: 'online' as const },
  { id: '2', name: 'Corredor Lateral', address: 'Gália, SP', protocol: 'ONVIF', status: 'offline' as const },
  { id: '3', name: 'Sala TI', address: 'Garça, SP', protocol: 'HLS', status: 'online' as const },
  { id: '4', name: 'Recepção', address: 'Marília, SP', protocol: 'RTSP', status: 'error' as const },
];

export function UserDashboard({ navigateTo }: { navigateTo: (view: any) => void }) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-brand-primary rounded-full flex items-center justify-center">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">8</div>
            <div className="text-sm text-gray-500">Câmeras Online</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-red-50 text-brand-danger rounded-full flex items-center justify-center">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">1</div>
            <div className="text-sm text-gray-500">Alarme Ativo</div>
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

      {/* Featured Cameras */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Câmeras em Destaque</h2>
          <button onClick={() => navigateTo('cameras')} className="text-brand-primary hover:underline text-sm font-medium">Ver todas</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {MOCK_CAMERAS.slice(0,3).map(cam => (
            <CameraCard key={cam.id} camera={cam} onClick={() => navigateTo('cameras')} />
          ))}
        </div>
      </div>

      {/* Recent Recordings & Addresses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
           <div className="flex items-center justify-between mb-4">
             <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><PlayCircle className="w-5 h-5 text-brand-secondary" /> Últimas Gravações</h2>
           </div>
           <div className="space-y-3">
              {[
                { cam: 'Sala TI', time: '14:30', date: '16/09/2026' },
                { cam: 'Corredor', time: '03:00', date: '16/09/2026' },
                { cam: 'Entrada Rua', time: '10:00', date: '16/09/2026' },
              ].map((rec, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition" onClick={() => navigateTo('recordings')}>
                  <div className="flex items-center gap-3">
                    <Video className="w-5 h-5 text-gray-400" />
                    <span className="font-medium text-gray-700">{rec.cam}</span>
                  </div>
                  <div className="text-sm text-gray-500">{rec.time} - {rec.date}</div>
                </div>
              ))}
           </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
           <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4"><MapPin className="w-5 h-5 text-brand-accent" /> Endereços</h2>
           <ul className="space-y-4">
             {['Gália, SP', 'Garça, SP', 'Marília, SP'].map((loc, i) => (
               <li key={i} className="flex items-center gap-3 text-gray-700 font-medium bg-gray-50 p-3 rounded-lg border border-gray-100">
                 <div className="w-2.5 h-2.5 rounded-full bg-brand-secondary shadow-sm"></div>
                 {loc}
               </li>
             ))}
           </ul>
        </div>
      </div>
    </div>
  );
}

export function CameraGrid({ navigateTo }: { navigateTo?: (view: any) => void }) {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Visualização de Câmeras</h1>
          <p className="text-gray-500 text-sm">{MOCK_CAMERAS.length} câmeras disponíveis</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <input 
            type="text" 
            placeholder="Buscar câmera..." 
            className="px-4 py-2 border border-gray-200 rounded-lg w-full md:w-64 focus:ring-2 focus:ring-brand-primary outline-none"
          />
          <select className="px-4 py-2 border border-gray-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-brand-primary">
             <option>Todos Status</option>
             <option>Online</option>
             <option>Offline</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {MOCK_CAMERAS.map(cam => (
          <CameraCard key={cam.id} camera={cam} onClick={() => navigateTo && navigateTo('recordings')} />
        ))}
      </div>
    </div>
  );
}

export function AlarmsView() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2"><Bell className="text-brand-accent" /> Central de Alarmes</h1>
      
      <div className="bg-brand-danger/10 border border-brand-danger/20 p-6 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-brand-danger flex items-center gap-2"><Activity /> SISTEMA ARMADO</h2>
          <p className="text-brand-danger/80 mt-1 font-medium">Todas as zonas monitoradas estão ativas.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button className="px-6 py-2 bg-white text-brand-danger font-bold rounded-lg border border-brand-danger/20 hover:bg-red-50 transition shadow-sm">DESARMAR</button>
          <button className="px-6 py-2 bg-brand-danger text-white font-bold rounded-lg hover:bg-red-700 transition shadow-sm">ARMAR PARCIAL</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-800 mb-4">Zonas Monitoradas</h3>
          <div className="space-y-4">
             {[
               { name: 'Entrada Rua', status: 'OK', color: 'text-brand-success', bg: 'bg-green-50' },
               { name: 'Portão Lateral', status: 'OK', color: 'text-brand-success', bg: 'bg-green-50' },
               { name: 'Garagem', status: 'ATENÇÃO', color: 'text-brand-warning', bg: 'bg-yellow-50' },
               { name: 'Sala TI', status: 'DISPARADO', color: 'text-brand-danger', bg: 'bg-red-50' },
             ].map((zone, i) => (
               <div key={i} className="flex justify-between items-center p-3 rounded-lg border border-gray-50 bg-gray-50">
                 <span className="font-medium text-gray-700 flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400"/> {zone.name}</span>
                 <span className={`text-[10px] font-bold px-3 py-1 rounded-full tracking-wider ${zone.bg} ${zone.color}`}>{zone.status}</span>
               </div>
             ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-800 mb-4">Histórico de Eventos</h3>
          <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
             {[
               { time: '14:30', date: '16/09', event: 'Alarme disparado', loc: 'Sala TI', dot: 'bg-brand-danger' },
               { time: '12:15', date: '16/09', event: 'Arme Total', loc: 'Sistema', dot: 'bg-brand-primary' },
               { time: '08:00', date: '16/09', event: 'Desarme', loc: 'Sistema', dot: 'bg-brand-success' },
             ].map((log, i) => (
               <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                 <div className={`flex items-center justify-center w-4 h-4 rounded-full border-2 border-white ${log.dot} shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10`}></div>
                 <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-3 rounded-lg border border-gray-100 bg-gray-50 shadow-sm">
                   <div className="flex justify-between items-center mb-1">
                     <span className="font-bold text-gray-800 text-sm">{log.event}</span>
                     <span className="text-xs text-gray-500 font-mono">{log.date} {log.time}</span>
                   </div>
                   <div className="text-xs text-gray-500">{log.loc}</div>
                 </div>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}
