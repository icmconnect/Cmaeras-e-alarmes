import React, { useState } from 'react';
import { Video, Play, Circle, AlertTriangle } from 'lucide-react';

interface Camera {
  id: string;
  name: string;
  address: string;
  protocol: string;
  status: 'online' | 'offline' | 'error';
}

export function CameraCard({ camera, onClick }: { camera: Camera, onClick?: () => void }) {
  const [isHovered, setIsHovered] = useState(false);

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

  return (
    <div 
      className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer border border-gray-100"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      <div className="relative aspect-video bg-gray-900 overflow-hidden">
        {/* Thumbnail/Placeholder */}
        <div className="w-full h-full flex items-center justify-center">
          {camera.status === 'error' ? (
             <AlertTriangle className="text-gray-600 w-12 h-12" />
          ) : (
             <Video className="text-gray-600 w-12 h-12" />
          )}
        </div>
        
        {/* Status Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/70 px-3 py-1.5 rounded-full backdrop-blur-sm">
          <Circle className={`w-3 h-3 fill-current ${getStatusColor(camera.status)}`} />
          <span className="text-white text-xs font-medium">{getStatusText(camera.status)}</span>
        </div>

        {/* Live Badge */}
        {camera.status === 'online' && (
          <div className="absolute top-3 right-3 bg-brand-danger text-white text-xs px-3 py-1.5 rounded-full font-bold tracking-wider animate-pulse">
            LIVE
          </div>
        )}

        {/* Play Button on Hover */}
        {isHovered && camera.status === 'online' && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center transition-all">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/40 transition-colors backdrop-blur-md">
              <Play className="text-white w-8 h-8 ml-1 fill-current" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-gray-800 truncate">{camera.name}</h3>
        <div className="flex items-center justify-between mt-2">
          <span className="text-sm text-gray-500 truncate flex-1 pr-2">
            {camera.address}
          </span>
          <span className="text-[10px] font-mono font-bold text-brand-primary bg-blue-50 px-2 py-1 rounded border border-blue-100">
            {camera.protocol}
          </span>
        </div>
      </div>
    </div>
  );
}
