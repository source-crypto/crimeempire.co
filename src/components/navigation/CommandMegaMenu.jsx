import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { commandCenters } from '@/lib/commandCenters';
import { X, LayoutGrid } from 'lucide-react';

export default function CommandMegaMenu({ open, onClose, currentPageName }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div ref={ref} className="fixed inset-x-0 top-16 z-50 px-4">
      <div className="max-w-7xl mx-auto glass-panel border border-purple-500/30 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-purple-500/20">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-semibold text-white">Civilization Command Centers</span>
            <span className="text-xs text-gray-500">— the operating system of your empire</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to={createPageUrl('CommandCenter')} onClick={onClose} className="text-xs text-purple-300 hover:text-purple-200 underline">Open Hub</Link>
            <button onClick={onClose} className="text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-4 p-5 max-h-[70vh] overflow-y-auto">
          {commandCenters.map((center) => {
            const Icon = center.icon;
            const active = center.items.some((i) => i.page === currentPageName);
            return (
              <div key={center.id}>
                <div className={`flex items-center gap-2 mb-1.5 ${active ? 'text-purple-300' : 'text-gray-300'}`}>
                  <Icon className={`w-3.5 h-3.5 ${center.color}`} />
                  <span className="text-xs font-semibold uppercase tracking-wide">{center.name}</span>
                </div>
                <div className="space-y-0.5">
                  {center.items.map((item) => (
                    <Link
                      key={item.page}
                      to={createPageUrl(item.page)}
                      onClick={onClose}
                      className={`block text-xs px-2 py-1 rounded transition-colors ${
                        currentPageName === item.page
                          ? 'bg-purple-600/30 text-purple-200'
                          : 'text-gray-400 hover:text-purple-300 hover:bg-purple-900/20'
                      }`}
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}