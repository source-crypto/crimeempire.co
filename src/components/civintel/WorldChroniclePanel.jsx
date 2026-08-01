import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen } from 'lucide-react';

const IMPACT_TONE = {
  minor: 'text-gray-400',
  significant: 'text-amber-300',
  transformative: 'text-purple-300',
};

export default function WorldChroniclePanel({ chronicle }) {
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4 text-purple-400" /> World Chronicle</h3>
        {(!chronicle || chronicle.length === 0) && <p className="text-xs text-gray-500 py-4 text-center">No history recorded yet. Advance the simulation to begin writing civilization's chronicle.</p>}
        <div className="space-y-1.5 max-h-72 overflow-y-auto">
          {chronicle?.map((c) => (
            <div key={c.id} className="flex items-start gap-2 rounded-lg bg-slate-800/30 border border-purple-500/10 px-3 py-2">
              <span className="text-[10px] text-gray-500 font-mono mt-0.5 flex-shrink-0">T{c.tick}</span>
              <div>
                <p className={`text-xs ${IMPACT_TONE[c.impact] || 'text-gray-300'}`}>{c.headline}</p>
                <p className="text-[10px] text-gray-600 uppercase">{c.era} · {c.type}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}