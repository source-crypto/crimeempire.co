import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { commandCenters } from '@/lib/commandCenters';
import { ArrowRight } from 'lucide-react';

export default function CommandCenter() {
  return (
    <div className="space-y-6">
      <div className="text-center py-6">
        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
          Civilization Command Center
        </h1>
        <p className="text-gray-400 mt-2 max-w-2xl mx-auto">
          The operating system of your entire empire. Every feature is organized into layered command centers —
          gradually unlock complexity as your civilization grows.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {commandCenters.map((center) => {
          const Icon = center.icon;
          return (
            <div key={center.id} className="glass-panel border border-purple-500/20 rounded-xl p-5 flex flex-col hover:border-purple-500/40 transition-colors">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-lg bg-slate-800/60 border border-purple-500/20 flex items-center justify-center">
                  <Icon className={`w-5 h-5 ${center.color}`} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{center.name}</h3>
                  <p className="text-[11px] text-gray-500">{center.items.length} modules</p>
                </div>
              </div>
              <p className="text-xs text-gray-400 mb-3">{center.blurb}</p>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {center.features.slice(0, 5).map((f) => (
                  <span key={f} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800/50 border border-purple-500/10 text-gray-400">{f}</span>
                ))}
                {center.features.length > 5 && <span className="text-[10px] px-2 py-0.5 text-gray-600">+{center.features.length - 5}</span>}
              </div>
              <div className="mt-auto grid grid-cols-2 gap-1.5">
                {center.items.slice(0, 4).map((item) => (
                  <Link key={item.page} to={createPageUrl(item.page)} className="text-[11px] text-gray-400 hover:text-purple-300 truncate">
                    {item.name}
                  </Link>
                ))}
              </div>
              <Link
                to={createPageUrl(center.page)}
                className="mt-4 flex items-center justify-center gap-1.5 text-xs font-medium text-purple-300 hover:text-purple-200 border border-purple-500/30 rounded-lg py-2 transition-colors hover:bg-purple-900/20"
              >
                Open {center.name} <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}