import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Crown } from 'lucide-react';

export default function LegacyTimeline({ legacies = [] }) {
  const sorted = [...legacies].sort((a, b) => (a.generation || 1) - (b.generation || 1));

  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Family Legacy</h3>
        {sorted.length === 0 ? (
          <p className="text-xs text-gray-600">No lives completed yet. Your first legacy is being written.</p>
        ) : (
          <div className="space-y-2">
            {sorted.map((l) => (
              <div key={l.id || l.generation} className="flex items-center gap-2 text-xs border-b border-slate-800 pb-2">
                <Badge variant="outline" className="text-[9px] border-purple-500/30 text-purple-300 shrink-0">
                  Gen {l.generation || 1}
                </Badge>
                <div className="flex-1 min-w-0">
                  <div className="text-gray-300 truncate">{l.legacy_title || 'A Life Lived'}</div>
                  <div className="text-[10px] text-gray-500">
                    Age {l.death_age ?? '—'} · ${(l.inherited_wealth || 0).toLocaleString()} inherited
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <Crown className="w-3 h-3 text-amber-400 inline" />
                  <span className="text-amber-300 ml-1">{l.legacy_score?.toLocaleString() || 0}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}