'use client';

import { useState, useEffect } from 'react';
import VideoPlayer from '@/components/VideoPlayer';
import { MosaicGrid } from '@/components/MosaicGrid';
import { RecordingCalendar } from '@/components/RecordingCalendar';
import { NotificationCenter } from '@/components/NotificationCenter';

interface Camera {
  id: string;
  name: string;
}

export default function UserView() {
  const [layout, setLayout] = useState<'1x1' | '2x2' | '3x3'>('1x1');
  const [selectedCamera, setSelectedCamera] = useState<string>('');
  const [isLive, setIsLive] = useState<boolean>(true);
  const [playbackTime, setPlaybackTime] = useState<string | undefined>(undefined);
  
  // Estado para armazenar a lista real de câmeras vinda do backend
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState(true);

  // Busca as câmeras ao carregar a tela
  useEffect(() => {
    const fetchCameras = async () => {
      try {
        const res = await fetch('/api/cameras');
        const data = await res.json();
        setCameras(data.cameras || []);
        if (data.cameras && data.cameras.length > 0) {
          setSelectedCamera(data.cameras[0].id);
        }
      } catch (error) {
        console.error("Erro ao buscar câmeras", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCameras();
  }, []);

  const handleSelectRecording = (time: string) => {
    setPlaybackTime(time);
    setIsLive(false);
  };

  const handleViewEvent = (cameraId: string, time: string) => {
    setSelectedCamera(cameraId);
    setPlaybackTime(time);
    setIsLive(false);
    setLayout('1x1');
  };

  const handleGoLive = () => {
    setIsLive(true);
    setPlaybackTime(undefined);
  };

  if (loading) {
    return <div className="p-12 text-center text-gray-500 font-medium">Carregando câmeras do servidor...</div>;
  }

  if (cameras.length === 0) {
    return <div className="p-12 text-center text-red-500 font-medium">Nenhuma câmera associada a este perfil.</div>;
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header Simples */}
      <div className="flex flex-wrap justify-between items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-black text-gray-800 tracking-tight">Monitoramento em Tempo Real</h1>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleGoLive} 
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${isLive ? 'bg-emerald-600 text-white shadow-emerald-500/25' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            AO VIVO
          </button>
          <div className="w-px h-6 bg-gray-200 mx-1"></div>
          <button onClick={() => setLayout('1x1')} className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${layout === '1x1' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>1x1</button>
          <button onClick={() => setLayout('2x2')} className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${layout === '2x2' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>2x2</button>
          <button onClick={() => setLayout('3x3')} className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${layout === '3x3' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>3x3</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Área Principal de Vídeo */}
        <div className="lg:col-span-2 space-y-4">
          <div className="w-full h-[55vh] bg-black rounded-2xl overflow-hidden shadow-xl relative border border-gray-900">
            {layout === '1x1' ? (
              <>
                <VideoPlayer 
                  cameraId={selectedCamera} 
                  isLive={isLive} 
                  startTime={playbackTime} 
                  className="w-full h-full" 
                />
                {!isLive && (
                  <div className="absolute top-4 left-4 z-20 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold tracking-wider animate-pulse shadow-md">
                    REPRODUÇÃO
                  </div>
                )}
              </>
            ) : (
              <MosaicGrid cameras={cameras} layout={layout} />
            )}
          </div>
          
          {/* Seleção Rápida de Câmera (Dinâmica) */}
          {layout === '1x1' && (
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
              {cameras.map(cam => (
                <button 
                  key={cam.id} 
                  onClick={() => { setSelectedCamera(cam.id); setIsLive(true); setPlaybackTime(undefined); }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shadow-sm ${selectedCamera === cam.id ? 'bg-blue-600 text-white shadow-blue-500/25' : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'}`}
                >
                  {cam.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Painel Lateral: Notificações e Gravações */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-base font-bold mb-3 text-gray-800">Gravações</h2>
            <RecordingCalendar cameraId={selectedCamera} onSelectRecording={handleSelectRecording} />
          </div>
          
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <NotificationCenter onViewEvent={handleViewEvent} />
          </div>
        </div>
      </div>
    </div>
  );
}
