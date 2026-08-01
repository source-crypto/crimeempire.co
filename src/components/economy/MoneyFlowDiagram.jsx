import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowDown, Coins } from 'lucide-react';

// Visualizes how money moves through the living system, using live estimates.
export default function MoneyFlowDiagram({ accounts, cashFlow, properties }) {
  const investment = accounts.filter((a) => a.account_type === 'investment').reduce((s, a) => s + (a.balance || 0), 0);
  const wages = cashFlow.salary;
  const spending = Math.round(wages * 0.7);
  const businessGrowth = Math.round(spending * 0.6);
  const taxRevenue = Math.round((wages + cashFlow.propertyIncomeMonthly) * 0.12);
  const infrastructure = Math.round(taxRevenue * 0.6);

  const nodes = [
    { label: 'Player Investment', value: investment, tone: 'text-cyan-400' },
    { label: 'Company Expansion', value: Math.round(investment * 0.9), tone: 'text-purple-300' },
    { label: 'New Employees (Wages)', value: wages, tone: 'text-emerald-400' },
    { label: 'Higher Spending', value: spending, tone: 'text-amber-300' },
    { label: 'Local Business Growth', value: businessGrowth, tone: 'text-purple-300' },
    { label: 'Tax Revenue', value: taxRevenue, tone: 'text-cyan-400' },
    { label: 'Infrastructure Growth', value: infrastructure, tone: 'text-emerald-400' },
  ];

  return (
    <Card className="glass-panel border-purple-500/20 h-full">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-white mb-3">Money Flow Visualization</h3>
        <div className="space-y-1.5">
          {nodes.map((n, i) => (
            <React.Fragment key={n.label}>
              <div className="flex items-center justify-between rounded-lg bg-slate-800/50 border border-purple-500/10 px-3 py-2">
                <span className="text-xs text-gray-300">{n.label}</span>
                <span className={`text-xs font-bold flex items-center gap-1 ${n.tone}`}><Coins className="w-3 h-3" />{n.value.toLocaleString()}</span>
              </div>
              {i < nodes.length - 1 && <div className="flex justify-center"><ArrowDown className="w-3.5 h-3.5 text-purple-500/50" /></div>}
            </React.Fragment>
          ))}
        </div>
        <p className="text-[10px] text-gray-500 mt-2">Live estimates derived from your accounts, wages &amp; property income.</p>
      </CardContent>
    </Card>
  );
}