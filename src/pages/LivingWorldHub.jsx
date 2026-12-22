import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Moon, Utensils, Briefcase, Users, Heart, Clock, Calendar, Play, Pause, FastForward, Crown } from 'lucide-react';
import {
  ACTIONS, applyAction, ensureLifeSim, tick, toPersist,
  buildLegacy, createHeirLife, deathChanceFor,
} from '@/lib/lifeSimEngine';
import NeedBar from '@/components/lifesim/NeedBar';
import ActionCard from '@/components/lifesim/ActionCard';
import DeathScreen from '@/components/lifesim/DeathScreen';
import LegacyTimeline from '@/components/lifesim/LegacyTimeline';

const STAGE_LABEL = { youth: 'Youth', young_adult: 'Young Adult', adult: 'Adult', middle_aged: 'Middle-Aged', senior: 'Senior' };
const RELATIONSHIP_LABEL = { single: 'Single', dating: 'Dating', married: 'Married', divorced: 'Divorced', widowed: 'Widowed' };

export default function LivingWorldHub() {
  const qc = useQueryClient();
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });

  const { data: players = [], isLoading: playersLoading } = useQuery({
    queryKey: ['player', user?.email],
    enabled: !!user,
    queryFn: () => base44.entities.Player.filter({ created_by: user.email }),
  });
  const player = players[0];

  const { data: lifeSim, isLoading: simLoading, error: simError } = useQuery({
    queryKey: ['lifeSim', player?.id],
    enabled: !!player,
    queryFn: () => ensureLifeSim(player),
  });

  const { data: employments = [] } = useQuery({
    queryKey: ['lifeEmployment', player?.id],
    enabled: !!player,
    queryFn: () => base44.entities.Employment.filter({ player_id: player.id }),
  });
  const employment = employments[0];

  const { data: legacyData = [] } = useQuery({
    queryKey: ['legacies', player?.id],
    enabled: !!player,
    queryFn: () => base44.entities.PlayerLegacy.filter({ player_id: player.id }),
  });

  const [sim, setSim] = useState(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const simRef = useRef(null);
  const wealthRef = useRef(0);
  const deathHandledRef = useRef(null);

  useEffect(() => { if (lifeSim) setSim(lifeSim); }, [lifeSim]);
  useEffect(() => { if (player) wealthRef.current = player.crypto_balance || 0; }, [player?.crypto_balance, player?.id]);
  simRef.current = sim;

  const commit = async (nextState, { playerDelta = 0, transaction = null } = {}) => {
    setSim(nextState);
    await base44.entities.LifeSim.update(nextState.id, toPersist(nextState));
    if (playerDelta && player) {
      const balance = Math.max(0, wealthRef.current + playerDelta);
      await base44.entities.Player.update(player.id, { crypto_balance: balance });
      wealthRef.current = balance;
      qc.setQueryData(['player', user?.email], (old) =>
        Array.isArray(old) ? old.map((p) => (p.id === player.id ? { ...p, crypto_balance: balance } : p)) : old
      );
    }
    if (transaction && player) {
      await base44.entities.TransactionLog.create({
        ...transaction,
        player_id: player.id,
        player_username: player.username,
        status: 'completed',
      });
    }
    qc.invalidateQueries({ queryKey: ['lifeSim', player?.id] });
    qc.invalidateQueries({ queryKey: ['player', user?.email] });
  };

  const handleDeath = async (deceased) => {
    if (!player || !deceased) return;
    const generation = deceased.generation || 1;
    if (deathHandledRef.current === generation) return;
    deathHandledRef.current = generation;
    try {
      const payload = buildLegacy(deceased, wealthRef.current);
      const existing = await base44.entities.PlayerLegacy.filter({ player_id: player.id, generation });
      if (existing.length === 0) {
        await base44.entities.PlayerLegacy.create({ ...payload, player_id: player.id });
      }
      qc.invalidateQueries({ queryKey: ['legacies', player.id] });
    } catch (err) {
      deathHandledRef.current = null;
      toast.error(err.message || 'Could not record your legacy');
    }
  };

  const runAction = async (actionKey) => {
    const current = simRef.current;
    if (busyRef.current || !current || !player) return;
    const action = ACTIONS[actionKey];
    if (!action) return;
    const cost = action.cost || 0;
    if (cost > wealthRef.current) {
      toast.error(`You need $${cost} to ${action.label.toLowerCase()}.`);
      return;
    }
    busyRef.current = true;
    setBusy(true);
    try {
      const res = applyAction(current, actionKey, { employment, wealth: wealthRef.current });
      if (!res || res.blocked) {
        toast.error(res?.message || 'Action unavailable');
        return;
      }
      await commit(res.state, { playerDelta: res.playerDelta, transaction: res.transaction });
      if (res.events?.length) res.events.forEach((e) => toast(e.title));
      else toast.success(res.message);
      if (res.state.status === 'deceased') await handleDeath(res.state);
    } catch (err) {
      toast.error(err.message || 'Action failed');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const runTicks = async (hours) => {
    const current = simRef.current;
    if (busyRef.current || !current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      let state = current;
      const events = [];
      for (let i = 0; i < hours; i++) {
        const r = tick(state);
        state = r.state;
        events.push(...r.events);
        if (state.status === 'deceased') break;
      }
      const medical = events.reduce((sum, e) => sum + (e.cost || 0), 0);
      await commit(state, { playerDelta: -medical });
      if (events.length) events.forEach((e) => toast(e.title));
      if (state.status === 'deceased') await handleDeath(state);
    } catch (err) {
      toast.error(err.message || 'Time advance failed');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const startHeir = async () => {
    const deceased = simRef.current;
    if (!player || !deceased || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const existingLegacy = (legacyData || []).find((l) => (l.generation || 1) === (deceased.generation || 1));
      const legacy = existingLegacy || buildLegacy(deceased, wealthRef.current);
      const inheritance = Math.max(0, Math.round(legacy.inherited_wealth || 0));
      const heir = createHeirLife(player, deceased, inheritance);
      const created = await base44.entities.LifeSim.create(heir);
      await base44.entities.Player.update(player.id, { crypto_balance: inheritance });
      wealthRef.current = inheritance;
      qc.setQueryData(['player', user?.email], (old) =>
        Array.isArray(old) ? old.map((p) => (p.id === player.id ? { ...p, crypto_balance: inheritance } : p)) : old
      );
      setSim(created);
      deathHandledRef.current = null;
      qc.invalidateQueries({ queryKey: ['lifeSim', player.id] });
      qc.invalidateQueries({ queryKey: ['player', user?.email] });
      toast.success(`Generation ${heir.generation} begins.`);
    } catch (err) {
      toast.error(err.message || 'Could not begin the next generation');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const advanceRef = useRef(null);
  advanceRef.current = () => runTicks(1);

  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => advanceRef.current?.(), 4000);
    return () => clearInterval(id);
  }, [autoPlay]);

  useEffect(() => {
    if (sim?.status === 'deceased') setAutoPlay(false);
  }, [sim?.status]);

  useEffect(() => {
    if (sim?.status === 'deceased' && player) handleDeath(sim);
  }, [sim?.status, player?.id]);

  if (playersLoading || (player && simLoading)) {
    return <div className="text-gray-400 p-8 text-center">Loading your life…</div>;
  }
  if (!player) {
    return (
      <div className="text-gray-400 p-8 text-center space-y-3">
        <p>No player profile found. Create your character to start living.</p>
        <Link to="/Dashboard">
          <Button variant="outline" className="border-purple-500/30 text-purple-300">Go to Dashboard</Button>
        </Link>
      </div>
    );
  }
  if (simError) {
    return (
      <div className="text-gray-400 p-8 text-center space-y-3">
        <p>Your life simulation could not be loaded.</p>
        <Button variant="outline" className="border-purple-500/30 text-purple-300" onClick={() => qc.invalidateQueries({ queryKey: ['lifeSim', player?.id] })}>
          Retry
        </Button>
      </div>
    );
  }
  if (!sim) return <div className="text-gray-400 p-8 text-center">Initializing life simulation…</div>;

  const legacies = legacyData || [];
  const currentLegacy = legacies.find((l) => (l.generation || 1) === (sim.generation || 1))
    || (sim.status === 'deceased' ? buildLegacy(sim, wealthRef.current) : null);

  if (sim.status === 'deceased') {
    return (
      <div className="space-y-4">
        <DeathScreen sim={sim} legacy={currentLegacy} onBeginHeir={startHeir} busy={busy} />
        <LegacyTimeline legacies={legacies} />
      </div>
    );
  }

  const wealth = player.crypto_balance || 0;
  const career = employment?.job_title || sim.career || 'Unemployed';
  const timeLabel = `${String(sim.time_of_day).padStart(2, '0')}:00`;
  const lowNeeds = ['energy', 'hunger', 'health', 'happiness', 'social'].filter((k) => (sim[k] ?? 100) < 25);
  const mortality = sim.age >= 60 ? Math.round(deathChanceFor(sim.age, sim.health) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Living World Hub</h1>
            <Badge variant="outline" className="border-purple-500/30 text-purple-300">
              <Crown className="w-3 h-3 mr-1" /> Gen {sim.generation || 1}
            </Badge>
          </div>
          <p className="text-sm text-gray-500">Live your life — age, work, socialize, and build a legacy.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="border-purple-500/30 text-purple-300" onClick={() => runTicks(1)} disabled={busy}>
            <Clock className="w-4 h-4 mr-1" /> +1h
          </Button>
          <Button variant="outline" size="sm" className="border-purple-500/30 text-purple-300" onClick={() => runTicks(24)} disabled={busy}>
            <FastForward className="w-4 h-4 mr-1" /> +1 Day
          </Button>
          <Button size="sm" className={autoPlay ? 'bg-red-600 hover:bg-red-500' : 'bg-green-600 hover:bg-green-500'} onClick={() => setAutoPlay(!autoPlay)}>
            {autoPlay ? <><Pause className="w-4 h-4 mr-1" /> Pause</> : <><Play className="w-4 h-4 mr-1" /> Live</>}
          </Button>
        </div>
      </div>

      {lowNeeds.length > 0 && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-950/30 p-2 text-xs text-amber-300">
          ⚠ Watch your {lowNeeds.join(', ')} — low needs drain your health over time.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center text-white text-xl font-bold">
              {(player.username || 'P')[0].toUpperCase()}
            </div>
            <div>
              <div className="font-bold text-gray-100">{player.username || 'Citizen'}</div>
              <div className="text-xs text-gray-500">Age {sim.age} · {STAGE_LABEL[sim.life_stage]}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1 text-gray-400"><Calendar className="w-3 h-3" /> Day {sim.day_count}</div>
            <div className="flex items-center gap-1 text-gray-400"><Clock className="w-3 h-3" /> {timeLabel}</div>
            <div className="flex items-center gap-1 text-gray-400"><Briefcase className="w-3 h-3" /> {career}</div>
            <div className="flex items-center gap-1 text-gray-400"><Heart className="w-3 h-3" /> {RELATIONSHIP_LABEL[sim.relationship_status] || 'Single'}</div>
            {sim.partner_name && <div className="text-gray-500">Partner: {sim.partner_name}</div>}
            <div className="text-green-300 font-semibold">💰 ${Math.round(wealth).toLocaleString()}</div>
          </div>
          {sim.children > 0 && <div className="text-xs text-gray-500">👨‍👩‍👧 {sim.children} child(ren)</div>}
          {(sim.inheritance_received || 0) > 0 && (
            <div className="text-xs text-amber-300">Inherited: ${sim.inheritance_received.toLocaleString()}</div>
          )}
          {mortality > 0 && (
            <div className="rounded-md border border-red-500/30 bg-red-950/30 p-2 text-[11px] text-red-300">
              Mortality risk: {mortality}% per year
            </div>
          )}
          <Link to="/CareerPaths"><Button variant="outline" size="sm" className="w-full border-purple-500/30 text-purple-300">Find a Career</Button></Link>
        </CardContent></Card>

        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4 space-y-3">
          <h3 className="text-sm font-semibold text-gray-300 uppercase">Vitals</h3>
          <NeedBar label="energy" value={sim.energy} icon={Moon} />
          <NeedBar label="hunger" value={sim.hunger} icon={Utensils} />
          <NeedBar label="health" value={sim.health} icon={Heart} />
          <NeedBar label="happiness" value={sim.happiness} icon={Users} />
          <NeedBar label="social" value={sim.social} icon={Users} />
        </CardContent></Card>

        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Live Your Life</h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(ACTIONS).map(([key, a]) => (
              <ActionCard key={key} actionKey={key} action={a} disabled={busy}
                onClick={() => runAction(key)} />
            ))}
          </div>
        </CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Life Events</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {(sim.life_events || []).length === 0 && <p className="text-xs text-gray-600">Your story begins now. Live, and events will unfold.</p>}
            {(sim.life_events || []).slice().reverse().map((e, i) => (
              <div key={i} className="flex items-start gap-2 text-xs border-b border-slate-800 pb-1">
                <Badge variant="outline" className="text-[9px] border-purple-500/30 text-purple-300">Day {e.day}</Badge>
                <span className="text-gray-300">{e.title}</span>
              </div>
            ))}
          </div>
        </CardContent></Card>

        <LegacyTimeline legacies={legacies} />

        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Manage Your Empire</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link to="/Dashboard" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">🏛 Dashboard</Link>
            <Link to="/Enterprises" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">🏢 Enterprises</Link>
            <Link to="/BlackMarketBanking" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">🏦 Bank</Link>
            <Link to="/CreatorStudio" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">📺 Creator</Link>
            <Link to="/PropertyMarket" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">🏠 Properties</Link>
            <Link to="/UniversalEconomy" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">💹 Economy</Link>
            <Link to="/Elections" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">🗳 Elections</Link>
            <Link to="/TaxDashboard" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">💰 Treasury</Link>
          </div>
        </CardContent></Card>
      </div>
    </div>
  );
}