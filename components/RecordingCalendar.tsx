'use client';

import React, { useState, useEffect } from 'react';

interface Recording {
  id: string;
  startTime: string;
  endTime: string;
}

interface RecordingCalendarProps {
  cameraId?: string;
  onSelectRecording?: (startTime: string) => void;
}

export const RecordingCalendar: React.FC<RecordingCalendarProps> = ({ cameraId = 'cam-001', onSelectRecording }) => {
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRecordings = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/recordings?cameraId=${cameraId}&date=${date}`);
        const data = await res.json();
        setRecordings(data.recordings || []);
      } catch (error) {
        console.error("Erro ao buscar gravações", error);
      } finally {
        setLoading(false);
      }
    };
    if (cameraId) {
      fetchRecordings();
    }
  }, [cameraId, date]);

  return (
    <div className="flex flex-col gap-4">
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="border border-gray-200 p-2.5 rounded-xl text-sm w-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
      />
      <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
        {loading ? (
          <p className="text-sm text-gray-500 text-center py-4">Carregando gravações...</p>
        ) : recordings.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">Nenhuma gravação encontrada para esta data.</p>
        ) : (
          recordings.map((rec) => (
            <button
              key={rec.id}
              onClick={() => onSelectRecording && onSelectRecording(rec.startTime)}
              className="text-left px-3.5 py-2.5 bg-gray-50 hover:bg-blue-50 hover:text-blue-700 rounded-xl text-sm transition-all border border-gray-100 hover:border-blue-200 flex items-center justify-between"
            >
              <span className="font-semibold text-gray-800">
                {new Date(rec.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span> 
              <span className="text-xs text-gray-400">até</span>
              <span className="font-semibold text-gray-600">
                {new Date(rec.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default RecordingCalendar;
