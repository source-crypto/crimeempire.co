import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Wallet, Scale, Gauge, Coins } from 'lucide-react';

function Metric({ label, value, sub, icon: Icon, tone }) {
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-gray-400 uppercase tracking-wide">{label}</span>
          <Icon className="w-4 h-4 text-gray-500" />
        </div>
        <p className={`text-xl font-bold ${tone || 'text-white'}`}>{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}

export default function CapitalDashboard({ capital, cashFlow, creditScore, grade, debtRatio }) {
  const creditPct = ((creditScore - 300) / 550) * 100;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Metric label="Net Worth" value={`${capital.netWorth.toLocaleString()}`} sub={`Assets ${capital.assets.toLocaleString()} · Debt ${capital.debt.toLocaleString()}`} icon={Wallet} tone="text-cyan-400" />
        <Metric label="Monthly Cash Flow" value={`${cashFlow.net.toLocaleString()}`} sub={`In ${cashFlow.inflow.toLocaleString()} · Out ${cashFlow.outflow.toLocaleString()}`} icon={cashFlow.net >= 0 ? TrendingUp : TrendingDown} tone={cashFlow.net >= 0 ? 'text-emerald-400' : 'text-red-400'} />
        <Metric label="Debt Ratio" value={`${debtRatio.toFixed(1)}%`} sub={debtRatio < 40 ? 'Healthy leverage' : debtRatio < 70 ? 'Elevated' : 'High risk'} icon={Scale} tone={debtRatio < 40 ? 'text-emerald-400' : debtRatio < 70 ? 'text-amber-400' : 'text-red-400'} />
        <Metric label="Liquid Cash" value={`${capital.cash.toLocaleString()}`} sub={`Buy power ${capital.buyPower.toLocaleString()}`} icon={Coins} tone="text-white" />
      </div>

      <Card className="glass-panel border-purple-500/20">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-white flex items-center gap-2"><Gauge className="w-4 h-4 text-purple-400" /> Credit &amp; Trust Score</span>
            <span className={`text-sm font-bold ${grade.color}`}>{creditScore} · {grade.grade} ({grade.label})</span>
          </div>
          <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div className={`h-full ${grade.bar} rounded-full`} style={{ width: `${creditPct}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-gray-500 mt-1">
            <span>300</span><span>580</span><span>670</span><span>740</span><span>850</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}