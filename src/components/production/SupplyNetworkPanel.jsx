import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Truck, MapPin, Plus, Send } from 'lucide-react';

export default function SupplyNetworkPanel({ chains, enterprises, busy, onCreateRoute, onShip }) {
  const withStock = enterprises.filter((e) => (e.current_stock || 0) > 0);
  const [sourceId, setSourceId] = useState('');
  const source = withStock.find((e) => e.id === sourceId) || withStock[0];

  return (
    <Card className="glass-panel border-cyan-500/20">
      <CardHeader className="border-b border-cyan-500/20 flex flex-row items-center justify-between gap-3">
        <CardTitle className="text-white text-base flex items-center gap-2">
          <Truck className="w-4 h-4 text-cyan-400" />
          Distribution Routes
        </CardTitle>
        <Button size="sm" onClick={onCreateRoute} className="bg-cyan-600 hover:bg-cyan-500">
          <Plus className="w-4 h-4 mr-1" />New Route
        </Button>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        {withStock.length > 0 && (
          <div>
            <label className="text-xs text-gray-400 block mb-1">Load goods from</label>
            <select
              value={source?.id || ''}
              onChange={(e) => setSourceId(e.target.value)}
              className="w-full bg-slate-900 border border-cyan-500/30 rounded-md px-3 py-2 text-sm text-white"
            >
              {withStock.map((e) => (
                <option key={e.id} value={e.id}>{e.name} · {e.current_stock} units</option>
              ))}
            </select>
          </div>
        )}

        {chains.length === 0 ? (
          <div className="text-center py-8">
            <Truck className="w-14 h-14 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No distribution routes yet</p>
            <p className="text-sm text-gray-500 mt-1">Create a route to ship stock for profit</p>
          </div>
        ) : (
          <div className="space-y-3">
            {chains.map((chain) => (
              <div key={chain.id} className="p-3 rounded-lg bg-slate-900/30 border border-cyan-500/20">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <h4 className="text-white font-semibold text-sm truncate">{chain.chain_name}</h4>
                    <p className="text-xs text-cyan-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{chain.source_territory} → {chain.destination_territory}</span>
                    </p>
                  </div>
                  <Badge className={
                    chain.disruption_status === 'operational' ? 'bg-green-600' :
                    chain.disruption_status === 'disrupted' ? 'bg-yellow-600' : 'bg-red-600'
                  }>
                    {chain.disruption_status}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                  <div>
                    <p className="text-gray-400">Volume</p>
                    <p className="text-white font-semibold">{chain.weekly_volume}/wk</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Profit</p>
                    <p className="text-green-400 font-semibold">${chain.profit_per_unit}/u</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Efficiency</p>
                    <p className="text-purple-400 font-semibold">{chain.efficiency}%</p>
                  </div>
                </div>

                <Button
                  size="sm"
                  className="w-full bg-cyan-600 hover:bg-cyan-500"
                  disabled={!source || busy}
                  onClick={() => onShip(chain, source)}
                >
                  <Send className="w-3.5 h-3.5 mr-1" />
                  Ship Stock
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}