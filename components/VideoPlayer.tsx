'use client';

import React, { useEffect, useRef } from 'react';
import Hls from 'hls.js';

interface VideoPlayerProps {
  streamUrl?: string;
  cameraId?: string;
  isLive?: boolean;
  startTime?: string;
  className?: string;
}

export default function VideoPlayer({ streamUrl, cameraId, isLive = true, startTime, className = "w-full h-full" }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const resolvedUrl = streamUrl || (cameraId ? `/api/stream/hls/${cameraId}/index.m3u8${startTime ? `?start=${encodeURIComponent(startTime)}` : ''}` : '');

  useEffect(() => {
    let hls: Hls;
    if (videoRef.current && Hls.isSupported() && resolvedUrl) {
      hls = new Hls({
        manifestLoadingMaxRetry: 3,
        manifestLoadingRetryDelay: 1000,
        levelLoadingMaxRetry: 4
      });

      hls.loadSource(resolvedUrl);
      hls.attachMedia(videoRef.current);

      hls.on(Hls.Events.ERROR, function (event, data) {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.log("Falha de rede na recuperação de streams/segmentos. Tentando recuperar...");
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.log("Erro de mídia. Tentando recuperar codecs...");
              hls.recoverMediaError();
              break;
            default:
              hls.destroy();
              break;
          }
        }
      });
    } else if (videoRef.current && videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
      videoRef.current.src = resolvedUrl;
    }

    return () => {
      if (hls) hls.destroy();
    };
  }, [resolvedUrl]);

  if (!resolvedUrl) {
    return (
      <div className={`bg-slate-900 w-full aspect-video rounded-xl shadow-inner flex items-center justify-center text-slate-400 ${className}`}>
        Nenhum vídeo selecionado
      </div>
    );
  }

  return (
    <div className={`bg-black w-full aspect-video rounded-xl overflow-hidden border border-slate-800 shadow-xl relative ${className}`}>
      <video ref={videoRef} autoPlay controls className="w-full h-full object-contain" />
    </div>
  );
}
