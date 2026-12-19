'use client';

import React, { useEffect, useState } from 'react';

interface AlarmEvent {
  id: string;
  cameraId: string;
  timestamp: string;
  thumbnailUrl: string;
  type: string;
}

interface NotificationCenterProps {
  onViewEvent: (cameraId: string, timestamp: string) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ onViewEvent }) => {
  const [events, setEvents] = useState<AlarmEvent[]>([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch('/api/meusalarmes');
        const data = await res.json();
        setEvents(data.data || []);
      } catch (error) {
        console.error("Erro ao buscar alarmes", error);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-semibold text-lg text-gray-800">Notificações Recentes</h3>
      {events.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-4">Nenhum evento recente.</p>
      ) : (
        <ul className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {events.map((event) => (
            <li key={event.id} className="flex gap-3 items-center bg-gray-50 p-2.5 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors">
              <img 
                src={event.thumbnailUrl || 'https://picsum.photos/seed/placeholder/200/150'} 
                alt="Thumbnail" 
                className="w-16 h-12 object-cover rounded-lg bg-gray-200 shrink-0 shadow-sm"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{event.type}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {new Date(event.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                </p>
              </div>
              <button 
                onClick={() => onViewEvent(event.cameraId, event.timestamp)}
                className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap font-medium shadow-sm"
              >
                Ver
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default NotificationCenter;
