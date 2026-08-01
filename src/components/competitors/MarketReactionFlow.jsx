import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowDown, Zap } from 'lucide-react';
import { MARKET_REACTION } from '@/lib/competitorEngine';

export default function MarketReactionFlow() {
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-white mb-1 flex items-center gap-2"><Zap className="w-4 h-4 text-purple-400" /> Market Reaction Engine</h3>
        <p className="text-xs text-gray-500 mb-3">When a competitor enters, the world changes — a cascade of consequences ripples through the economy.</p>
        <div className="space-y-1.5">
          {MARKET_REACTION.map((step, i) => (
            <React.Fragment key={step}>
              <div className="flex items-center gap-2 rounded-lg bg-slate-800/40 border border-purple-500/10 px-3 py-2">
                <span className="text-[10px] text-purple-400 font-mono w-5">{i + 1}</span>
                <span className="text-xs text-gray-200">{step}</span>
              </div>
              {i < MARKET_REACTION.length - 1 && <div className="flex justify-center"><ArrowDown className="w-3 h-3 text-purple-500/40" /></div>}
            </React.Fragment>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}