import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Wallet, Home, Car, Coins, Banknote } from 'lucide-react';

export default function EmpireNetWorthTracker({ playerData }) {
  const { data: properties = [] } = useQuery({
    queryKey: ['empireProps', playerData?.id],
    queryFn: () => base44.entities.Property.filter({ owner_id: playerData.id }),
    enabled: !!playerData?.id,
    staleTime: 30000,
    gcTime: 60000,
    retry: 1,
  });
  const { data: vehicles = [] } = useQuery({
    queryKey: ['empireVeh', playerData?.id],
    queryFn: () => base44.entities.Vehicle.filter({ owner_id: playerData.id }),
    enabled: !!playerData?.id,
    staleTime: 30000,
    gcTime: 60000,
    retry: 1,
  });

  const propertyValue = properties.reduce((s, p) => s + (p.market_value || 0), 0);
  const vehicleValue = vehicles.reduce((s, v) => s + (v.value || 0), 0);
  const crypto = playerData?.crypto_balance || 0;
  const cash = playerData?.buy_power || 0;
  const total = propertyValue + vehicleValue + crypto + cash;

  const segments = [
    { label: 'Property', value: propertyValue, icon: Home, color: 'bg-purple-500' },
    { label: 'Vehicles', value: vehicleValue, icon: Car, color: 'bg-cyan-500' },
    { label: 'Crypto', value: crypto, icon: Coins, color: 'bg-amber-500' },
    { label: 'Cash', value: cash, icon: Banknote, color: 'bg-green-500' },
  ];

  const fmt = (n) => `$${Math.round(n).toLocaleString()}`;

  return (
    <Card className="glass-panel border-purple-500/30">
      <CardContent className="p-4 md:p-6">
        <div className="flex items-center gap-2 mb-1">
          <Wallet className="w-5 h-5 text-purple-400" />
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Empire Net Worth</h2>
        </div>
        <p className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
          {fmt(total)}
        </p>
        <div className="flex h-3 w-full rounded-full overflow-hidden mt-3 bg-slate-800">
          {total > 0 && segments.map((s) => (
            <div key={s.label} className={s.color} style={{ width: `${(s.value / total) * 100}%` }} />
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          {segments.map((s) => {
            const Icon = s.icon;
            const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
            return (
              <div key={s.label} className="p-3 rounded-lg bg-slate-900/50 border border-purple-500/10">
                <div className="flex items-center gap-1.5 mb-1">
                  <Icon className="w-4 h-4 text-gray-400" />
                  <span className="text-xs text-gray-400">{s.label}</span>
                </div>
                <p className="text-base font-semibold text-white">{fmt(s.value)}</p>
                <p className="text-xs text-gray-500">{pct}% of empire</p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}