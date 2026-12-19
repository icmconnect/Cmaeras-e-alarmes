import React, { useState } from 'react';
import { Video, Play, Circle, AlertTriangle } from 'lucide-react';

interface Camera {
  id: string;
  name: string;
  address: string;
  protocol: string;
  status: 'online' | 'offline' | 'error';
  thumbnailUrl?: string;
  streamUrl?: string;
  city?: string;
}

export function CameraCard({ camera, onClick }: { camera: Camera, onClick?: () => void }) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'online': return 'text-brand-success';
      case 'offline': return 'text-brand-warning';
      case 'error': return 'text-brand-danger';
      default: return 'text-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch(status) {
      case 'online': return 'Online';
      case 'offline': return 'Offline';
      case 'error': return 'Erro';
      default: return 'Pendente';
    }
  };

  const thumbUrl = camera.thumbnailUrl || `https://connect-363.servicestream.io:8060/${camera.id}/last.jpg`;

  return (
    <div 
      className="group bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer border border-gray-100"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      <div className="relative aspect-video bg-gray-950 overflow-hidden">
        {/* Real Thumbnail from ConnectID with fallback */}
        {!imageError ? (
          <img 
            src={thumbUrl}
            alt={camera.name}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 text-gray-500">
            {camera.status === 'error' ? (
              <AlertTriangle className="w-10 h-10 text-brand-danger mb-1" />
            ) : (
              <Video className="w-10 h-10 text-gray-600 mb-1" />
            )}
            <span className="text-[11px] font-mono text-gray-500">Feed Offline</span>
          </div>
        )}
        
        {/* Status Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/70 px-3 py-1.5 rounded-full backdrop-blur-sm">
          <Circle className={`w-2.5 h-2.5 fill-current ${getStatusColor(camera.status)}`} />
          <span className="text-white text-xs font-medium">{getStatusText(camera.status)}</span>
        </div>

        {/* Live Badge */}
        {camera.status === 'online' && (
          <div className="absolute top-3 right-3 bg-brand-danger text-white text-[10px] px-2.5 py-1 rounded-full font-bold tracking-wider animate-pulse shadow-sm">
            AO VIVO
          </div>
        )}

        {/* Play Button on Hover */}
        {isHovered && camera.status === 'online' && (
          <div className="absolute inset-0 bg-black/45 flex items-center justify-center transition-all backdrop-blur-[1px]">
            <div className="w-14 h-14 bg-white/25 rounded-full flex items-center justify-center hover:bg-brand-primary/80 transition-colors backdrop-blur-md shadow-lg border border-white/30">
              <Play className="text-white w-6 h-6 ml-0.5 fill-current" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-gray-800 truncate text-sm">{camera.name}</h3>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-gray-500 truncate flex-1 pr-2">
            {camera.city ? `${camera.name} · ${camera.city}` : camera.address}
          </span>
          <span className="text-[10px] font-mono font-bold text-brand-primary bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
            {camera.protocol}
          </span>
        </div>
      </div>
    </div>
  );
}
