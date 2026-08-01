import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Loader2, Swords, Sparkles, FastForward, Users, Package } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import CompetitorCard from '@/components/competitors/CompetitorCard';
import ProceduralItemCard from '@/components/competitors/ProceduralItemCard';
import MarketReactionFlow from '@/components/competitors/MarketReactionFlow';
import RivalMemoryPanel from '@/components/competitors/RivalMemoryPanel';
import { generateCompetitor, generateProduct, evolveCompetitors } from '@/lib/competitorEngine';

export default function CompetitorEngine() {
  const qc = useQueryClient();
  const [tick, setTick] = useState(1);
  const [busy, setBusy] = useState(false);

  const { data: competitors = [], isLoading } = useQuery({
    queryKey: ['competitors'],
    queryFn: () => base44.entities.Competitor.list('-founded_tick', 50),
    refetchInterval: 20000,
  });
  const { data: products = [] } = useQuery({
    queryKey: ['simProducts'],
    queryFn: () => base44.entities.SimProduct.list('-created_tick', 50),
  });

  const generateNew = async () => {
    setBusy(true);
    try {
      await base44.entities.Competitor.create(generateCompetitor(tick));
      setTick((t) => t + 1);
      qc.invalidateQueries(['competitors']);
    } finally { setBusy(false); }
  };

  const evolve = async () => {
    setBusy(true);
    try {
      const active = competitors.filter((c) => c.status === 'active');
      const { updated } = evolveCompetitors(active, tick);
      if (updated.length) {
        await base44.entities.Competitor.bulkUpdate(updated.map(({ id, ...rest }) => ({ id, ...rest })));
      }
      const top = [...updated].sort((a, b) => b.market_share - a.market_share)[0];
      if (top) {
        const prods = [generateProduct(top.company_name, tick), generateProduct(top.company_name, tick)];
        await base44.entities.SimProduct.bulkCreate(prods);
      }
      setTick((t) => t + 1);
      qc.invalidateQueries(['competitors']);
      qc.invalidateQueries(['simProducts']);
    } finally { setBusy(false); }
  };

  const latest = [...competitors].sort((a, b) => (b.founded_tick || 0) - (a.founded_tick || 0))[0];
  const activeCount = competitors.filter((c) => c.status === 'active').length;
  const leaderCount = competitors.filter((c) => c.status === 'leader').length;
  const failedCount = competitors.filter((c) => c.status === 'failed').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-purple-500 rounded-lg flex items-center justify-center">
            <Swords className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Competitor Generation Engine</h1>
            <p className="text-sm text-gray-400">Procedural rivals are born, evolve, compete &amp; sometimes replace each other naturally.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={generateNew} disabled={busy} className="bg-purple-600 hover:bg-purple-500"><Sparkles className="w-4 h-4" /> Generate Rival</Button>
          <Button onClick={evolve} disabled={busy} variant="outline" className="border-purple-500/30 text-purple-300"><FastForward className="w-4 h-4" /> Evolve Market</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Rivals', value: competitors.length, icon: Users, tone: 'text-purple-300' },
          { label: 'Active', value: activeCount, icon: Swords, tone: 'text-emerald-300' },
          { label: 'Industry Leaders', value: leaderCount, icon: Sparkles, tone: 'text-amber-300' },
          { label: 'Failed', value: failedCount, icon: Package, tone: 'text-red-300' },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="glass-panel border border-purple-500/20 rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs text-gray-400 mb-1"><Icon className="w-3.5 h-3.5" /> {s.label}</div>
              <p className={`text-xl font-bold ${s.tone}`}>{s.value}</p>
            </div>
          );
        })}
      </div>

      {isLoading ? <div className="text-center py-10"><Loader2 className="w-6 h-6 animate-spin text-purple-400 mx-auto" /></div> : (
        <Tabs defaultValue="rivals">
          <TabsList className="glass-panel border border-purple-500/20">
            <TabsTrigger value="rivals"><Swords className="w-4 h-4 mr-1" /> Rivals</TabsTrigger>
            <TabsTrigger value="items"><Package className="w-4 h-4 mr-1" /> Procedural Items</TabsTrigger>
            <TabsTrigger value="activity"><Sparkles className="w-4 h-4 mr-1" /> Market Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="rivals" className="mt-4">
            {competitors.length === 0 ? (
              <div className="glass-panel border border-purple-500/20 rounded-xl p-8 text-center">
                <Swords className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                <p className="text-gray-300 mb-4">No competitors exist yet. Generate your first rival to start the market.</p>
                <Button onClick={generateNew} disabled={busy} className="bg-purple-600 hover:bg-purple-500"><Sparkles className="w-4 h-4" /> Generate Rival</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {competitors.map((c) => <CompetitorCard key={c.id} competitor={c} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="items" className="mt-4">
            {products.length === 0 ? (
              <div className="glass-panel border border-purple-500/20 rounded-xl p-8 text-center"><Package className="w-8 h-8 text-gray-500 mx-auto mb-2" /><p className="text-gray-300">No procedural items generated yet. Evolve the market to spawn products, buildings, vehicles &amp; technologies.</p></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {products.map((p) => <ProceduralItemCard key={p.id} item={p} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="activity" className="mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <MarketReactionFlow competitor={latest} />
              <RivalMemoryPanel competitors={competitors} />
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}