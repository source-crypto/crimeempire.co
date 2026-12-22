import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Factory, Package, Flame, DollarSign } from 'lucide-react';

export default function ProductionStats({ enterprises }) {
  const stock = enterprises.reduce((sum, e) => sum + (e.current_stock || 0), 0);
  const revenue = enterprises.reduce((sum, e) => sum + (e.total_revenue || 0), 0);
  const heat = enterprises.length
    ? Math.round(enterprises.reduce((sum, e) => sum + (e.heat_level || 0), 0) / enterprises.length)
    : 0;

  const cards = [
    { label: 'Facilities', value: enterprises.length, icon: Factory, color: 'text-orange-400' },
    { label: 'Units in Stock', value: stock.toLocaleString(), icon: Package, color: 'text-green-400' },
    { label: 'Avg Heat', value: `${heat}%`, icon: Flame, color: heat > 70 ? 'text-red-400' : heat > 40 ? 'text-yellow-400' : 'text-purple-400' },
    { label: 'Route Revenue', value: `$${revenue.toLocaleString()}`, icon: DollarSign, color: 'text-cyan-400' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map(({ label, value, icon: Icon, color }) => (
        <Card key={label} className="glass-panel border-orange-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-1.5 mb-1">
              <Icon className={`w-3.5 h-3.5 ${color}`} />
              <p className="text-xs text-gray-400">{label}</p>
            </div>
            <p className={`text-xl font-bold ${color}`}>{value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}