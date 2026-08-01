import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, Building2, Car, Cpu } from 'lucide-react';

const TYPE_ICON = { product: Package, building: Building2, vehicle: Car, technology: Cpu };
const TYPE_TONE = {
  product: 'border-cyan-500/30 text-cyan-300',
  building: 'border-amber-500/30 text-amber-300',
  vehicle: 'border-purple-500/30 text-purple-300',
  technology: 'border-emerald-500/30 text-emerald-300',
};

export default function ProceduralItemCard({ item }) {
  const Icon = TYPE_ICON[item.item_type] || Package;
  const margin = item.price > 0 ? Math.round(((item.price - item.cost) / item.price) * 100) : 0;
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-purple-400" />
            <div>
              <p className="text-sm font-semibold text-white">{item.name}</p>
              <p className="text-[10px] text-gray-500">{item.category} · by {item.manufacturer}</p>
            </div>
          </div>
          <Badge variant="outline" className={`text-[10px] uppercase ${TYPE_TONE[item.item_type]}`}>{item.item_type}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-gray-400">
          <span>Quality: <span className="text-emerald-400">{item.quality}</span></span>
          <span>Demand: <span className="text-cyan-400">{item.demand}</span></span>
          <span>Cost: <span className="text-red-400">{item.cost}</span></span>
          <span>Price: <span className="text-emerald-400">{item.price}</span></span>
          <span>Brand: <span className="text-purple-400">{item.brand_value}</span></span>
          <span>Margin: <span className="text-amber-400">{margin}%</span></span>
        </div>
        <div className="flex flex-wrap gap-1">
          {item.features?.map((f, i) => <span key={i} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800/60 border border-purple-500/10 text-gray-400">{f}</span>)}
        </div>
      </CardContent>
    </Card>
  );
}