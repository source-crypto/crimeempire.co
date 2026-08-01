import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Loader2, Swords, Plus, FastForward, Building2, Percent, Trophy } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import CompetitorCard from '@/components/competitors/CompetitorCard';
import MarketReactionFlow from '@/components/competitors/MarketReactionFlow';
import ProductGenerator from '@/components/competitors/ProductGenerator';
import { generateCompetitor, evolveCompetitors } from '@/lib/competitorEngine';

export default function CompetitorIntel() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);

  const { data: worldState } = useQuery({
    queryKey: ['worldState'],
    queryFn: async () => { const r = await base44.entities.WorldState.filter({ state_key: 'global' }); return r[0] || null; },
  });

  const { data: competitors = [], isLoading } = useQuery({
    queryKey: ['competitors'],
    queryFn: () => base44.entities.Competitor.list('-market_share', 60),
    refetchInterval: 20000,
  });

  const active = competitors.filter((c) => c.active !== false && c.lifecycle_stage !== 'failed');
  const totalShare = active.reduce((s, c) => s + (c.market_share || 0), 0);
  const topRival = active[0] || null;

  const generateOne = async () => {
    setBusy(true);
    try {
      const c = generateCompetitor(worldState);
      await base44.entities.Competitor.create(c);
      await base44.entities.WorldChronicle.create({
        tick: (worldState?.tick_count || 0) + 1, era: worldState?.era || 'early',
        headline: `${c.name} entered the ${c.industry} market`, type: 'economic', impact: 'significant',
      });
      qc.invalidateQueries(['competitors']);
    } finally { setBusy(false); }
  };

  const evolve = async () => {
    setBusy(true);
    try {
      const res = evolveCompetitors(competitors, worldState);
      if (res.births.length) await base44.entities.Competitor.bulkCreate(res.births);
      if (res.evolved.length) {
        const updates = res.evolved.map((c) => ({
          id: c.id, market_share: c.market_share, revenue: c.revenue, cash: c.cash, growth_rate: c.growth_rate,
          reputation: c.reputation, tech_level: c.tech_level, lifecycle_stage: c.lifecycle_stage, active: c.active,
          rival_memory: c.rival_memory, last_evolved_tick: c.last_evolved_tick,
        }));
        await base44.entities.Competitor.bulkUpdate(updates);
      }
      if (res.chronicle.length) {
        const tick = (worldState?.tick_count || 0) + 1;
        const era = worldState?.era || 'early';
        await base44.entities.WorldChronicle.bulkCreate(res.chronicle.map((e) => ({ tick, era, headline: e.headline, type: e.type, impact: e.impact })));
      }
      qc.invalidateQueries(['competitors']);
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-purple-500 rounded-lg flex items-center justify-center">
            <Swords className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Competitor Intelligence Engine</h1>
            <p className="text-sm text-gray-400">Rivals are born, evolve, compete &amp; sometimes replace each other naturally.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={generateOne} disabled={busy || !worldState} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium disabled:opacity-50">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Generate Rival
          </button>
          <button onClick={evolve} disabled={busy || !worldState} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium disabled:opacity-50">
            <FastForward className="w-4 h-4" /> Evolve Market
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs text-gray-400 mb-1"><Building2 className="w-3.5 h-3.5" /> Active Rivals</div><p className="text-xl font-bold text-white">{active.length}</p></CardContent></Card>
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs text-gray-400 mb-1"><Percent className="w-3.5 h-3.5" /> Combined Market Share</div><p className="text-xl font-bold text-cyan-300">{totalShare.toFixed(1)}%</p></CardContent></Card>
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs text-gray-400 mb-1"><Trophy className="w-3.5 h-3.5" /> Top Rival</div><p className="text-sm font-bold text-purple-300 truncate">{topRival?.name || '—'}</p><p className="text-xs text-gray-500">{topRival ? `${(topRival.market_share || 0).toFixed(1)}% share` : 'No rivals yet'}</p></CardContent></Card>
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4"><div className="text-xs text-gray-400 mb-1">Fallen Rivals</div><p className="text-xl font-bold text-gray-400">{competitors.filter((c) => c.lifecycle_stage === 'failed').length}</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          {isLoading ? (
            <div className="text-center py-10"><Loader2 className="w-6 h-6 animate-spin text-purple-400 mx-auto" /></div>
          ) : active.length === 0 ? (
            <Card className="glass-panel border-purple-500/20"><CardContent className="p-8 text-center"><p className="text-gray-300 mb-4">No active rivals in the market. Generate one to spark competition.</p></CardContent></Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {competitors.filter((c) => c.active !== false && c.lifecycle_stage !== 'failed').map((c) => (
                <CompetitorCard key={c.id} competitor={c} />
              ))}
            </div>
          )}
        </div>
        <div className="space-y-4">
          <MarketReactionFlow />
          <ProductGenerator />
        </div>
      </div>
    </div>
  );
}