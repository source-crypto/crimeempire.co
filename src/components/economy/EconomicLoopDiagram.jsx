import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { RefreshCw } from 'lucide-react';

const LOOP = [
  'Resources', 'Production', 'Businesses', 'Employment', 'Consumption',
  'Revenue', 'Investment', 'Innovation', 'New Economic Era',
];

export default function EconomicLoopDiagram() {
  return (
    <Card className="glass-panel border-purple-500/20 h-full">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><RefreshCw className="w-4 h-4 text-purple-400" /> Universal Economic Loop</h3>
        <div className="flex flex-wrap items-center gap-2">
          {LOOP.map((node, i) => (
            <React.Fragment key={node}>
              <span className="px-3 py-1.5 rounded-full bg-slate-800/60 border border-purple-500/20 text-xs font-medium text-purple-200">{node}</span>
              {i < LOOP.length - 1 && <span className="text-purple-500/60 text-xs">→</span>}
            </React.Fragment>
          ))}
          <span className="text-purple-500/60 text-xs">↻</span>
        </div>
        <p className="text-[10px] text-gray-500 mt-3">Resources flow into production, which builds businesses, employing people whose consumption drives revenue — funding the investment and innovation that opens a new economic era.</p>
      </CardContent>
    </Card>
  );
}