import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, DollarSign, Package, Flame, Power } from 'lucide-react';
import { recipeFor, materialsFor } from '@/lib/productionEngine';

function Bar({ value, max, color }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function ProductionFacilityCard({ enterprise, materials, busy, onProduce, onSell, onResupply, onCoolDown, onToggle }) {
  const recipe = recipeFor(enterprise.type);
  const need = materialsFor(enterprise);
  const have = materials?.current_amount || 0;
  const heat = enterprise.heat_level || 0;
  const stock = enterprise.current_stock || 0;
  const capacity = enterprise.storage_capacity || 1000;
  const canProduce = enterprise.is_active && have >= need && stock < capacity && heat < 95;

  return (
    <Card className="glass-panel border-orange-500/20">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-white font-semibold truncate">{enterprise.name}</h3>
            <p className="text-xs text-gray-400">{recipe.label} · Lv {enterprise.level || 1}</p>
          </div>
          <button
            onClick={onToggle}
            disabled={busy}
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${
              enterprise.is_active
                ? 'bg-green-600/20 border-green-500/40 text-green-300'
                : 'bg-slate-800 border-slate-600 text-gray-400'
            }`}
          >
            <Power className="w-3 h-3" />
            {enterprise.is_active ? 'Online' : 'Offline'}
          </button>
        </div>

        <div className="space-y-2 text-xs">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-gray-400">{recipe.materials}</span>
              <span className={have >= need ? 'text-cyan-300' : 'text-red-400'}>{have}/{need}</span>
            </div>
            <Bar value={Math.min(have, need)} max={need} color="bg-cyan-500" />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-gray-400">Stock</span>
              <span className="text-green-400">{stock}/{capacity}</span>
            </div>
            <Bar value={stock} max={capacity} color="bg-green-500" />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-gray-400">Heat</span>
              <span className={heat > 70 ? 'text-red-400' : heat > 40 ? 'text-yellow-400' : 'text-green-400'}>{heat}%</span>
            </div>
            <Bar value={heat} max={100} color={heat > 70 ? 'bg-red-500' : heat > 40 ? 'bg-yellow-500' : 'bg-purple-500'} />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400 truncate">{recipe.output}</span>
          <span className="text-green-400 font-semibold">${(enterprise.total_revenue || 0).toLocaleString()}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button size="sm" disabled={!canProduce || busy} onClick={onProduce} className="bg-orange-600 hover:bg-orange-500">
            <Play className="w-3.5 h-3.5 mr-1" />Produce
          </Button>
          <Button size="sm" variant="outline" disabled={stock <= 0 || busy} onClick={onSell} className="border-green-500/40 text-green-300 hover:text-green-200">
            <DollarSign className="w-3.5 h-3.5 mr-1" />Sell
          </Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={onResupply} className="border-cyan-500/40 text-cyan-300 hover:text-cyan-200">
            <Package className="w-3.5 h-3.5 mr-1" />Resupply
          </Button>
          <Button size="sm" variant="outline" disabled={busy || heat <= 0} onClick={onCoolDown} className="border-purple-500/40 text-purple-300 hover:text-purple-200">
            <Flame className="w-3.5 h-3.5 mr-1" />Cool Down
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}