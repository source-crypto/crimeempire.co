import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

function getWeekKey(dateStr) {
  const d = new Date(dateStr);
  const onejan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d - onejan) / 86400000 + onejan.getDay() + 1) / 7);
  return `W${String(week).padStart(2, '0')}`;
}

export default function TreasuryTrendsChart() {
  const { data: history = [] } = useQuery({
    queryKey: ['taxHistoryChart'],
    queryFn: () => base44.entities.TaxHistory.list('-created_date', 200),
  });

  const chartData = useMemo(() => {
    const buckets = {};
    history.forEach((h) => {
      const wk = getWeekKey(h.created_date);
      if (!buckets[wk]) buckets[wk] = { week: wk, revenue: 0 };
      buckets[wk].revenue += h.tax_amount || 0;
    });
    const weeks = Object.values(buckets).sort((a, b) => a.week.localeCompare(b.week));
    let cumulative = 0;
    return weeks.map((w) => {
      cumulative += w.revenue;
      return { week: w.week, revenue: Math.round(w.revenue), balance: Math.round(cumulative) };
    });
  }, [history]);

  const recent = chartData.slice(-12);

  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Treasury Financial Health — Week over Week</h3>
        {recent.length === 0 ? (
          <p className="text-xs text-gray-500 py-8 text-center">No tax records yet. Run payroll to populate the trend.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={recent}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="week" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #9333ea', borderRadius: 8 }} />
              <Legend />
              <Line type="monotone" dataKey="revenue" name="Weekly Tax Revenue" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="balance" name="Treasury Balance" stroke="#22d3ee" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}