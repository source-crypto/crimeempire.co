import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { devTreeProgress } from '@/lib/civilizationEngine';

export default function CivilizationDevTree({ techProgress }) {
  const tree = devTreeProgress(techProgress);
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-white mb-3">Civilization Development Tree</h3>
        <div className="space-y-3">
          {tree.map((c) => (
            <div key={c.key} className="rounded-lg bg-slate-800/40 border border-purple-500/10 p-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-purple-200">{c.label}</span>
                <span className="text-xs text-cyan-400 font-bold">{c.progress}%</span>
              </div>
              <div className="h-2 bg-slate-900 rounded-full overflow-hidden mb-2">
                <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full" style={{ width: `${c.progress}%` }} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {c.nodes.map((n) => (
                  <span key={n} className={`text-[10px] px-2 py-0.5 rounded-full border ${c.progress > 50 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-700/40 border-slate-600/30 text-gray-400'}`}>{n}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}