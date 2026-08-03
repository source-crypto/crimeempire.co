import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Landmark, TrendingUp, PiggyBank, Receipt, Building2 } from 'lucide-react';
import TreasuryTrendsChart from '@/components/treasury/TreasuryTrendsChart';

export default function TaxDashboard() {
  const { data: treasury } = useQuery({
    queryKey: ['cityTreasury'],
    queryFn: async () => {
      const t = await base44.entities.CityTreasury.list('-created_date', 1);
      return t[0] || null;
    },
  });
  const { data: taxHistory = [] } = useQuery({
    queryKey: ['taxHistory'],
    queryFn: () => base44.entities.TaxHistory.list('-created_date', 50),
  });

  const rev = treasury?.revenue_breakdown || {};
  const revenueItems = [
    { label: 'Payroll Tax', value: rev.payroll || 0 },
    { label: 'Property Tax', value: rev.property || 0 },
    { label: 'Business Tax', value: rev.business || 0 },
    { label: 'Sales Tax', value: rev.sales || 0 },
    { label: 'Fines', value: rev.fines || 0 },
  ];
  const totalRev = revenueItems.reduce((s, r) => s + r.value, 0);
  const budgetBalance = (treasury?.total_collected || 0) - (treasury?.total_spent || 0);
  const fmt = (n) => `$${Math.round(n).toLocaleString()}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-amber-400 bg-clip-text text-transparent flex items-center gap-2">
          <Landmark className="w-7 h-7 text-amber-400" /> City Treasury & Tax Dashboard
        </h1>
        <p className="text-gray-400 mt-1">Automated tax collection from lawful employees, city revenue, budget balance & reserve fund</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="glass-panel border-amber-500/20"><CardContent className="p-4">
          <div className="flex items-center gap-2 mb-1"><PiggyBank className="w-4 h-4 text-amber-400" /><span className="text-xs text-gray-400">Treasury Balance</span></div>
          <p className="text-2xl font-bold text-amber-300">{fmt(treasury?.balance || 0)}</p>
        </CardContent></Card>
        <Card className="glass-panel border-green-500/20"><CardContent className="p-4">
          <div className="flex items-center gap-2 mb-1"><TrendingUp className="w-4 h-4 text-green-400" /><span className="text-xs text-gray-400">Total Collected</span></div>
          <p className="text-2xl font-bold text-green-300">{fmt(treasury?.total_collected || 0)}</p>
        </CardContent></Card>
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
          <div className="flex items-center gap-2 mb-1"><Receipt className="w-4 h-4 text-purple-400" /><span className="text-xs text-gray-400">Current Tax Rate</span></div>
          <p className="text-2xl font-bold text-purple-300">{treasury?.current_tax_rate || 18}%</p>
        </CardContent></Card>
        <Card className="glass-panel border-cyan-500/20"><CardContent className="p-4">
          <div className="flex items-center gap-2 mb-1"><Building2 className="w-4 h-4 text-cyan-400" /><span className="text-xs text-gray-400">Budget Balance</span></div>
          <p className="text-2xl font-bold text-cyan-300">{fmt(budgetBalance)}</p>
        </CardContent></Card>
      </div>

      <TreasuryTrendsChart />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Revenue Breakdown</h3>
          <div className="space-y-3">
            {revenueItems.map((r) => {
              const pct = totalRev > 0 ? Math.round((r.value / totalRev) * 100) : 0;
              return (
                <div key={r.label}>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">{r.label}</span>
                    <span className="text-white font-medium">{fmt(r.value)} <span className="text-gray-500 text-xs">({pct}%)</span></span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 mt-1 overflow-hidden">
                    <div className="bg-amber-500 h-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent></Card>

        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Recent Tax History</h3>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {taxHistory.length === 0 && <p className="text-xs text-gray-500">No tax records yet. Run payroll to collect taxes.</p>}
            {taxHistory.map((t) => (
              <div key={t.id} className="p-2.5 rounded-lg bg-slate-900/50 border border-amber-500/10 flex justify-between items-center">
                <div>
                  <p className="text-sm text-white">{t.payer_name}</p>
                  <p className="text-xs text-gray-500 capitalize">{t.tax_type} · {t.cycle}</p>
                </div>
                <Badge className="bg-amber-600/80 text-xs">+{fmt(t.tax_amount)}</Badge>
              </div>
            ))}
          </div>
        </CardContent></Card>
      </div>
    </div>
  );
}