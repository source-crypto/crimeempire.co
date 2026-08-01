import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Brain } from 'lucide-react';

export default function RivalMemoryPanel({ competitors }) {
  const notes = [];
  competitors.forEach((c) => {
    (c.memory || []).forEach((m) => notes.push({ ...m, company: c.company_name, rivalry: c.rivalry_score }));
  });
  notes.sort((a, b) => (b.tick || 0) - (a.tick || 0));
  const recent = notes.slice(0, 12);

  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><Brain className="w-4 h-4 text-purple-400" /> Rival Memory System</h3>
        {recent.length === 0 && <p className="text-xs text-gray-500 py-4 text-center">No rival memories yet. Generate competitors to begin recording history.</p>}
        <div className="space-y-1.5 max-h-72 overflow-y-auto">
          {recent.map((n, i) => (
            <div key={i} className="flex items-start gap-2 rounded-lg bg-slate-800/30 border border-purple-500/10 px-3 py-2">
              <span className="text-[10px] text-gray-500 font-mono mt-0.5 flex-shrink-0">T{n.tick}</span>
              <div>
                <p className="text-xs text-gray-300">{n.note}</p>
                <p className="text-[10px] text-gray-600">{n.company} · rivalry {n.rivalry}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}