import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ERAS, eraForTech, nextEra } from '@/lib/civilizationEngine';

export default function EconomicAgesTimeline({ techProgress }) {
  const current = eraForTech(techProgress);
  const nxt = nextEra(techProgress);
  const progressInEra = nxt ? ((techProgress - current.threshold) / (nxt.threshold - current.threshold)) * 100 : 100;

  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-white mb-3">Economic Evolution Ages</h3>
        <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-1">
          {ERAS.map((e, i) => {
            const reached = techProgress >= e.threshold;
            const isCurrent = e.key === current.key;
            return (
              <React.Fragment key={e.key}>
                <div className={`flex-shrink-0 px-3 py-1.5 rounded-lg border text-xs font-medium ${isCurrent ? 'bg-purple-600/30 border-purple-500/50 text-purple-200' : reached ? 'bg-slate-800/50 border-purple-500/20 text-gray-300' : 'bg-slate-900/40 border-slate-700/30 text-gray-600'}`}>
                  {e.label}
                </div>
                {i < ERAS.length - 1 && <span className="text-purple-500/40 text-xs flex-shrink-0">→</span>}
              </React.Fragment>
            );
          })}
        </div>
        <p className="text-xs text-gray-400 mb-1">Current: <span className="text-purple-300 font-semibold">{current.label}</span> — {current.desc}</p>
        {nxt ? (
          <div>
            <div className="flex justify-between text-[10px] text-gray-500 mb-1"><span>Progress toward {nxt.label}</span><span>{Math.round(progressInEra)}%</span></div>
            <div className="h-2 bg-slate-900 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full" style={{ width: `${progressInEra}%` }} /></div>
          </div>
        ) : <p className="text-xs text-emerald-400">Peak civilization reached — the player-defined future.</p>}
      </CardContent>
    </Card>
  );
}