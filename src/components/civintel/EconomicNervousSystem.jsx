import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

const METRICS = [
  { key: 'economy_health', label: 'Economy Health', bar: 'bg-emerald-500', text: 'text-emerald-400' },
  { key: 'employment_rate', label: 'Employment', bar: 'bg-cyan-500', text: 'text-cyan-400' },
  { key: 'consumer_confidence', label: 'Consumer Confidence', bar: 'bg-amber-500', text: 'text-amber-400' },
  { key: 'investment_activity', label: 'Investment Activity', bar: 'bg-purple-500', text: 'text-purple-400' },
  { key: 'industry_health', label: 'Industry Health', bar: 'bg-emerald-500', text: 'text-emerald-400' },
  { key: 'market_sentiment', label: 'Market Sentiment', bar: 'bg-cyan-500', text: 'text-cyan-400' },
  { key: 'world_trust', label: 'World Trust', bar: 'bg-amber-500', text: 'text-amber-400' },
  { key: 'stability', label: 'Stability', bar: 'bg-purple-500', text: 'text-purple-400' },
  { key: 'innovation_rate', label: 'Innovation Rate', bar: 'bg-emerald-500', text: 'text-emerald-400' },
];

export default function EconomicNervousSystem({ state }) {
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-white mb-1">Real-Time Economic Nervous System</h3>
        <p className="text-xs text-gray-500 mb-3">A global monitoring layer — money flow, employment, consumer behavior, industry health &amp; investment activity.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {METRICS.map((m) => {
            const v = Math.round(state?.[m.key] || 0);
            return (
              <div key={m.key} className="rounded-lg bg-slate-800/40 border border-purple-500/10 p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-gray-400">{m.label}</span>
                  <span className={`text-xs font-bold ${m.text}`}>{v}</span>
                </div>
                <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div className={`h-full ${m.bar} rounded-full`} style={{ width: `${v}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}