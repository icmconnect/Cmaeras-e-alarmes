'use client';

import React, { useState } from 'react';
import VideoPlayer from './VideoPlayer';
import { Camera, Calendar, Clock, Play } from 'lucide-react';

export default function RecordingCalendar() {
  const [camId, setCamId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [streamUrl, setStreamUrl] = useState('');
  
  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 7);
  
  const formatDateForInput = (d: Date) => {
    // Account for local timezone offset when getting ISO date
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().split('T')[0];
  };

  const handleSearch = () => {
    if (!camId || !date || !startTime || !endTime) {
      alert("Por favor, preencha todos os campos.");
      return;
    }
    
    const params = new URLSearchParams({
      date,
      startTime,
      endTime
    });
    
    // Dispara via proxy local que mascarará o Token para a HDDMaster
    // Usamos um placeholder HLS de teste em caso de ausência de câmera real, 
    // mas a estrutura de proxy está pronta.
    const url = `/api/stream/hls/${camId}/index.m3u8?${params.toString()}`;
    
    // Para fins de demonstração (se a API falhar no Preview), podemos usar um feed de teste
    // setStreamUrl("https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8");
    setStreamUrl(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl w-full mx-auto">
      <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
        <h2 className="text-xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-brand-primary" />
          Gravações
        </h2>
        <p className="text-sm text-gray-500 mb-8 font-medium">Selecione a câmera e o período para buscar gravações em nuvem (1-7 dias).</p>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-1.5"><Camera className="w-4 h-4"/> Câmera</label>
            <select 
              value={camId} 
              onChange={e => setCamId(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary p-3 outline-none transition-shadow font-medium"
            >
              <option value="">Selecione uma câmera...</option>
              <option value="cam-001">Recepção Frontal (cam-001)</option>
              <option value="cam-002">Corredor Principal (cam-002)</option>
              <option value="cam-003">Estacionamento Externo (cam-003)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Data</label>
            <input 
              type="date" 
              value={date}
              onChange={e => setDate(e.target.value)}
              min={formatDateForInput(sevenDaysAgo)}
              max={formatDateForInput(today)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary p-3 outline-none transition-shadow font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-1.5"><Clock className="w-4 h-4"/> Hora Inicial</label>
              <input 
                type="time" 
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary p-3 outline-none transition-shadow font-medium"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-1.5"><Clock className="w-4 h-4"/> Hora Final</label>
              <input 
                type="time" 
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary p-3 outline-none transition-shadow font-medium"
              />
            </div>
          </div>

          <button 
            onClick={handleSearch}
            className="w-full bg-brand-primary hover:bg-brand-light text-white font-bold py-3.5 px-4 rounded-lg shadow-sm transition-colors mt-4 flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" /> Buscar e Reproduzir
          </button>
        </div>
      </div>

      <div className="lg:col-span-2 flex flex-col justify-center">
        <VideoPlayer streamUrl={streamUrl} />
      </div>
    </div>
  );
}
