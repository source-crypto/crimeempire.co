import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowDown } from 'lucide-react';
import { MARKET_REACTION } from '@/lib/competitorEngine';

export default function MarketReactionFlow({ competitor }) {
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-white mb-1">Market Reaction Engine</h3>
        <p className="text-xs text-gray-500 mb-3">When <span className="text-purple-300">{competitor?.company_name || 'a new competitor'}</span> enters, the world changes:</p>
        <div className="space-y-1">
          {MARKET_REACTION.map((step, i) => (
            <React.Fragment key={step}>
              <div className="rounded-lg bg-slate-800/40 border border-purple-500/10 px-3 py-2 text-xs text-gray-200">{step}</div>
              {i < MARKET_REACTION.length - 1 && <div className="flex justify-center"><ArrowDown className="w-3 h-3 text-purple-500/50" /></div>}
            </React.Fragment>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}