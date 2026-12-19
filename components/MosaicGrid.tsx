'use client';

import React from 'react';
import VideoPlayer from './VideoPlayer';

interface Camera {
  id: string;
  name: string;
}

interface MosaicGridProps {
  cameras: Camera[];
  layout: '2x2' | '3x3';
}

export const MosaicGrid: React.FC<MosaicGridProps> = ({ cameras, layout }) => {
  const maxCameras = layout === '2x2' ? 4 : 9;
  const displayCameras = cameras.slice(0, maxCameras);

  const gridCols = layout === '2x2' ? 'grid-cols-2' : 'grid-cols-3';

  return (
    <div className={`grid ${gridCols} gap-2 w-full h-full bg-black p-2 overflow-y-auto`}>
      {displayCameras.map((cam) => (
        <div key={cam.id} className="relative bg-gray-950 rounded-lg overflow-hidden flex flex-col aspect-video border border-gray-800">
          <div className="absolute top-2 left-2 z-10 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded backdrop-blur-sm font-medium">
            {cam.name}
          </div>
          <div className="w-full h-full">
            <VideoPlayer cameraId={cam.id} className="w-full h-full" />
          </div>
        </div>
      ))}
    </div>
  );
};
