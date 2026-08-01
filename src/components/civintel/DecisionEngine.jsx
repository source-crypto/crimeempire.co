import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowDown, AlertTriangle, ShieldCheck, Coins, Target, CheckCircle2, Globe, TrendingUp } from 'lucide-react';
import { detectSituation } from '@/lib/civilizationEngine';

const RISK_TONE = { low: 'text-emerald-400', medium: 'text-amber-400', high: 'text-red-400' };

export default function DecisionEngine({ state }) {
  const p = detectSituation(state);
  if (!p) return null;
  const steps = [
    { icon: AlertTriangle, label: 'Situation Detected', value: p.situation },
    { icon: Target, label: 'Available Choices', value: p.choices.join(' · ') },
    { icon: ShieldCheck, label: 'Risk Evaluation', value: p.risk, tone: RISK_TONE[p.risk] },
    { icon: Coins, label: 'Resource Calculation', value: p.resources },
    { icon: TrendingUp, label: 'Expected Outcome', value: p.expected },
    { icon: CheckCircle2, label: 'Decision', value: p.decision },
    { icon: Globe, label: 'World Reaction', value: p.reaction },
  ];
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-white mb-3">Simulation Decision Engine</h3>
        <div className="space-y-1">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <React.Fragment key={s.label}>
                <div className="flex items-start gap-2 rounded-lg bg-slate-800/40 border border-purple-500/10 px-3 py-2">
                  <Icon className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wide">{s.label}</p>
                    <p className={`text-xs ${s.tone || 'text-gray-200'}`}>{s.value}</p>
                  </div>
                </div>
                {i < steps.length - 1 && <div className="flex justify-center"><ArrowDown className="w-3 h-3 text-purple-500/40" /></div>}
              </React.Fragment>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}