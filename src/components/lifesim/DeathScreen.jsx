import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skull, Coins, Crown, ArrowRight, Receipt } from 'lucide-react';

export default function DeathScreen({ sim, legacy, onBeginHeir, busy }) {
  if (!legacy) return null;
  const nextGen = (sim.generation || 1) + 1;
  const tierColor = ['', 'text-gray-300', 'text-cyan-300', 'text-purple-300', 'text-amber-300', 'text-yellow-300'][legacy.legacy_tier] || 'text-gray-300';

  return (
    <div className="space-y-4">
      <Card className="glass-panel border-red-500/30">
        <CardContent className="p-6 text-center space-y-3">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-red-950/60 border border-red-500/40 flex items-center justify-center">
              <Skull className="w-8 h-8 text-red-400" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-100">Generation {legacy.generation} Has Ended</h1>
            <p className="text-sm text-gray-500">
              {sim.username || 'Your character'} passed away at age {legacy.death_age} ({legacy.death_cause}) after {legacy.lifespan_days} days.
            </p>
          </div>
          <div className="flex justify-center">
            <Badge variant="outline" className={`border-purple-500/40 text-sm px-3 py-1 ${tierColor}`}>
              <Crown className="w-3 h-3 mr-1" /> {legacy.legacy_title} · Tier {legacy.legacy_tier}
            </Badge>
          </div>
          <p className="text-xs text-gray-500 max-w-md mx-auto">{legacy.life_summary}</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4 text-center">
          <Coins className="w-5 h-5 text-amber-400 mx-auto mb-1" />
          <div className="text-xs text-gray-500 uppercase">Estate</div>
          <div className="text-xl font-bold text-gray-100">${(legacy.estate_value || 0).toLocaleString()}</div>
        </CardContent></Card>
        <Card className="glass-panel border-green-500/20"><CardContent className="p-4 text-center">
          <ArrowRight className="w-5 h-5 text-green-400 mx-auto mb-1" />
          <div className="text-xs text-gray-500 uppercase">Inherited</div>
          <div className="text-xl font-bold text-green-300">${(legacy.inherited_wealth || 0).toLocaleString()}</div>
        </CardContent></Card>
        <Card className="glass-panel border-red-500/20"><CardContent className="p-4 text-center">
          <Receipt className="w-5 h-5 text-red-400 mx-auto mb-1" />
          <div className="text-xs text-gray-500 uppercase">Estate Tax</div>
          <div className="text-xl font-bold text-red-300">${Math.max(0, (legacy.estate_value || 0) - (legacy.inherited_wealth || 0)).toLocaleString()}</div>
        </CardContent></Card>
      </div>

      <Card className="glass-panel border-purple-500/20"><CardContent className="p-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">Legacy Score</span>
          <span className="font-semibold text-purple-300">{legacy.legacy_score?.toLocaleString()}</span>
        </div>
        <Button
          className="w-full bg-purple-600 hover:bg-purple-500"
          disabled={busy}
          onClick={onBeginHeir}
        >
          Begin Generation {nextGen} <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
        <p className="text-[11px] text-gray-600 text-center">
          Your heir starts at 18 with ${(legacy.inherited_wealth || 0).toLocaleString()} inherited.
        </p>
      </CardContent></Card>
    </div>
  );
}