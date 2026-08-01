import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Zap } from 'lucide-react';

const TYPE_TONE = {
  economic: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300',
  social: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
  technology: 'bg-purple-500/10 border-purple-500/30 text-purple-300',
  market: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
};

export default function EventCascadeFeed({ events }) {
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-white mb-1 flex items-center gap-2"><Zap className="w-4 h-4 text-purple-400" /> Emergent Event Cascades</h3>
        <p className="text-xs text-gray-500 mb-3">Events generated from live world conditions — each creates a chain of consequences.</p>
        {(!events || events.length === 0) && <p className="text-xs text-gray-500 py-4 text-center">The world is stable — no cascading events detected.</p>}
        <div className="space-y-2">
          {events?.map((e, i) => (
            <div key={i} className="rounded-lg bg-slate-800/40 border border-purple-500/10 p-3">
              <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full border mb-2 ${TYPE_TONE[e.type] || TYPE_TONE.economic}`}>{e.title}</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {e.chain.map((step, j) => (
                  <React.Fragment key={j}>
                    <span className="text-xs text-gray-300 bg-slate-900/50 px-2 py-0.5 rounded">{step}</span>
                    {j < e.chain.length - 1 && <ArrowRight className="w-3 h-3 text-purple-500/50" />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}