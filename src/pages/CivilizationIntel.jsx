import React, { useMemo, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Loader2, Brain, FastForward, Users, Cpu } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import EconomicNervousSystem from '@/components/civintel/EconomicNervousSystem';
import CivilizationDevTree from '@/components/civintel/CivilizationDevTree';
import EconomicAgesTimeline from '@/components/civintel/EconomicAgesTimeline';
import DecisionEngine from '@/components/civintel/DecisionEngine';
import EventCascadeFeed from '@/components/civintel/EventCascadeFeed';
import WorldChroniclePanel from '@/components/civintel/WorldChroniclePanel';
import { advanceSimulation, defaultWorldState, eraForTech, computeIntelligenceScore, intelligenceTier } from '@/lib/civilizationEngine';

export default function CivilizationIntel() {
  const qc = useQueryClient();
  const [advancing, setAdvancing] = useState(false);

  const { data: user } = useQuery({ queryKey: ['user'], queryFn: () => base44.auth.me() });
  const { data: player } = useQuery({
    queryKey: ['player', user?.email],
    queryFn: async () => { const ps = await base44.entities.Player.filter({ created_by: user.email }); return ps[0] || null; },
    enabled: !!user?.email,
  });
  const { data: properties = [] } = useQuery({
    queryKey: ['civProperties', player?.id],
    queryFn: () => base44.entities.Property.filter({ owner_id: player.id }),
    enabled: !!player?.id,
  });
  const { data: employment = null } = useQuery({
    queryKey: ['civEmployment', player?.id],
    queryFn: async () => { const e = await base44.entities.Employment.filter({ player_id: player.id }); return e[0] || null; },
    enabled: !!player?.id,
  });

  const { data: worldState, isLoading: loadingState } = useQuery({
    queryKey: ['worldState'],
    queryFn: async () => { const r = await base44.entities.WorldState.filter({ state_key: 'global' }); return r[0] || null; },
    refetchInterval: 20000,
  });

  const { data: chronicle = [] } = useQuery({
    queryKey: ['worldChronicle'],
    queryFn: () => base44.entities.WorldChronicle.list('-tick_count', 30),
  });

  // Seed the singleton world state if none exists yet.
  useEffect(() => {
    if (!loadingState && worldState === null) {
      (async () => { await base44.entities.WorldState.create(defaultWorldState()); qc.invalidateQueries(['worldState']); })();
    }
  }, [loadingState, worldState, qc]);

  const intelScore = useMemo(() => computeIntelligenceScore(player, properties, employment), [player, properties, employment]);
  const tier = intelligenceTier(intelScore);
  const era = eraForTech(worldState?.tech_progress || 0);

  const advance = async () => {
    if (!worldState) return;
    setAdvancing(true);
    try {
      const { state: next, chronicleEntries } = advanceSimulation(worldState);
      await base44.entities.WorldState.update(worldState.id, next);
      if (chronicleEntries.length) await base44.entities.WorldChronicle.bulkCreate(chronicleEntries);
      qc.invalidateQueries(['worldState']);
      qc.invalidateQueries(['worldChronicle']);
    } finally { setAdvancing(false); }
  };

  if (loadingState || !worldState) {
    return <div className="text-center py-20"><Loader2 className="w-6 h-6 animate-spin text-purple-400 mx-auto" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-cyan-500 rounded-lg flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Civilization Intelligence Center</h1>
            <p className="text-sm text-gray-400">A living world that generates possibilities through its own internal systems.</p>
          </div>
        </div>
        <button onClick={advance} disabled={advancing} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium disabled:opacity-50">
          {advancing ? <Loader2 className="w-4 h-4 animate-spin" /> : <FastForward className="w-4 h-4" />} Advance Simulation
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs text-gray-400 mb-1"><Cpu className="w-3.5 h-3.5" /> Tech Progress</div><p className="text-xl font-bold text-purple-300">{Math.round(worldState.tech_progress)}%</p><p className="text-xs text-gray-500">{era.label}</p></CardContent></Card>
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4"><div className="flex items-center gap-2 text-xs text-gray-400 mb-1"><Users className="w-3.5 h-3.5" /> Population</div><p className="text-xl font-bold text-cyan-300">{(worldState.population || 0).toLocaleString()}</p><p className="text-xs text-gray-500">Tick {worldState.tick_count}</p></CardContent></Card>
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4"><div className="text-xs text-gray-400 mb-1">Player Intelligence Score</div><p className={`text-xl font-bold ${tier.color}`}>{intelScore}</p><p className="text-xs text-gray-500">{tier.label}</p></CardContent></Card>
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4"><div className="text-xs text-gray-400 mb-1">Active Cascades</div><p className="text-xl font-bold text-amber-300">{worldState.active_events?.length || 0}</p><p className="text-xs text-gray-500">Emergent events</p></CardContent></Card>
      </div>

      <EconomicAgesTimeline techProgress={worldState.tech_progress} />

      <EconomicNervousSystem state={worldState} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DecisionEngine state={worldState} />
        <EventCascadeFeed events={worldState.active_events} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CivilizationDevTree techProgress={worldState.tech_progress} />
        <WorldChroniclePanel chronicle={chronicle} />
      </div>
    </div>
  );
}