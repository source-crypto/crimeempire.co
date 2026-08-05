import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Moon, Utensils, Briefcase, Users, Dumbbell, Sofa, Clock, Calendar, Heart, Play, Pause } from 'lucide-react';
import { ACTIONS, applyAction, ensureLifeSim, tick } from '@/lib/lifeSimEngine';
import NeedBar from '@/components/lifesim/NeedBar';
import ActionCard from '@/components/lifesim/ActionCard';

const STAGE_LABEL = { youth: 'Youth', young_adult: 'Young Adult', adult: 'Adult', middle_aged: 'Middle-Aged', senior: 'Senior' };
const RELATIONSHIP_LABEL = { single: 'Single', dating: 'Dating', married: 'Married', divorced: 'Divorced', widowed: 'Widowed' };

export default function LivingWorldHub() {
  const qc = useQueryClient();
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: players = [] } = useQuery({
    queryKey: ['player', user?.email], enabled: !!user,
    queryFn: () => base44.entities.Player.filter({ created_by: user.email }),
  });
  const player = players[0];

  const { data: lifeSim, refetch } = useQuery({
    queryKey: ['lifeSim', player?.id], enabled: !!player,
    queryFn: async () => { if (!player) return null; const r = await ensureLifeSim(player); return r; },
  });

  const { data: employments = [] } = useQuery({
    queryKey: ['lifeEmployment', player?.id], enabled: !!player,
    queryFn: () => base44.entities.Employment.filter({ player_id: player.id }),
  });
  const employment = employments[0];

  const [autoPlay, setAutoPlay] = useState(false);
  const [busy, setBusy] = useState(false);
  const lifeRef = useRef(lifeSim);
  lifeRef.current = lifeSim;

  // Auto-tick: advance one hour every 6 seconds
  useEffect(() => {
    if (!autoPlay || !lifeSim) return;
    const id = setInterval(async () => {
      const current = lifeRef.current;
      if (!current || busy) return;
      const { state } = tick(current);
      await base44.entities.LifeSim.update(current.id, state);
      refetch();
    }, 6000);
    return () => clearInterval(id);
  }, [autoPlay, lifeSim, busy, refetch]);

  const actionMutation = useMutation({
    mutationFn: async ({ actionKey }) => {
      const ls = lifeRef.current;
      if (!ls) throw new Error('No life loaded');
      const res = applyAction(ls, actionKey, employment);
      if (!res) return;
      // persist life sim
      await base44.entities.LifeSim.update(ls.id, res.state);
      // persist player wealth
      if (res.playerDelta && player) {
        await base44.entities.Player.update(player.id, { crypto_balance: Math.max(0, (player.crypto_balance || 0) + res.playerDelta) });
      }
      // transaction log
      if (res.transaction) {
        await base44.entities.TransactionLog.create({ ...res.transaction, player_id: player.id, player_username: player.username, status: 'completed' });
      }
      return res;
    },
    onSuccess: (res) => {
      if (res?.events?.length) res.events.forEach((e) => toast(`🎉 ${e.title}`));
      else toast.success(res?.message || 'Done');
      qc.invalidateQueries(['lifeSim']);
      qc.invalidateQueries(['player']);
      qc.invalidateQueries(['lifeEmployment']);
    },
    onError: (e) => toast.error(e.message),
    onSettled: () => setBusy(false),
  });

  const advanceHour = useMutation({
    mutationFn: async () => {
      const ls = lifeRef.current;
      if (!ls) return;
      const { state } = tick(ls);
      await base44.entities.LifeSim.update(ls.id, state);
    },
    onSuccess: () => { qc.invalidateQueries(['lifeSim']); },
  });

  if (!player) return <div className="text-gray-400 p-8 text-center">Loading your life…</div>;
  if (!lifeSim) return <div className="text-gray-400 p-8 text-center">Initializing life simulation…</div>;

  const wealth = player.crypto_balance || 0;
  const career = employment?.job_title || lifeSim.career || 'Unemployed';
  const timeLabel = `${String(lifeSim.time_of_day).padStart(2,'0')}:00`;
  const lowNeeds = ['energy','hunger','health','happiness','social'].filter((k) => (lifeSim[k] ?? 100) < 25);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Living World Hub</h1>
          <p className="text-sm text-gray-500">Live your life — age, work, socialize, and build your empire in real time.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="border-purple-500/30 text-purple-300" onClick={() => advanceHour.mutate()} disabled={advanceHour.isPending}>
            <Clock className="w-4 h-4 mr-1" /> Advance 1h
          </Button>
          <Button size="sm" className={autoPlay ? 'bg-red-600 hover:bg-red-500' : 'bg-green-600 hover:bg-green-500'} onClick={() => setAutoPlay(!autoPlay)}>
            {autoPlay ? <><Pause className="w-4 h-4 mr-1" /> Pause Life</> : <><Play className="w-4 h-4 mr-1" /> Live</>}
          </Button>
        </div>
      </div>

      {lowNeeds.length > 0 && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-950/30 p-2 text-xs text-amber-300">
          ⚠ Watch your {lowNeeds.join(', ')} — low needs drain your health over time.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Character panel */}
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center text-white text-xl font-bold">
              {(player.username || 'P')[0].toUpperCase()}
            </div>
            <div>
              <div className="font-bold text-gray-100">{player.username || 'Citizen'}</div>
              <div className="text-xs text-gray-500">Age {lifeSim.age} · {STAGE_LABEL[lifeSim.life_stage]}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1 text-gray-400"><Calendar className="w-3 h-3" /> Day {lifeSim.day_count}</div>
            <div className="flex items-center gap-1 text-gray-400"><Clock className="w-3 h-3" /> {timeLabel}</div>
            <div className="flex items-center gap-1 text-gray-400"><Briefcase className="w-3 h-3" /> {career}</div>
            <div className="flex items-center gap-1 text-gray-400"><Heart className="w-3 h-3" /> {RELATIONSHIP_LABEL[lifeSim.relationship_status]}</div>
            {lifeSim.partner_name && <div className="text-gray-500">Partner: {lifeSim.partner_name}</div>}
            <div className="text-green-300 font-semibold">💰 ${Math.round(wealth).toLocaleString()}</div>
          </div>
          {lifeSim.children > 0 && <div className="text-xs text-gray-500">👨‍👩‍👧 {lifeSim.children} child(ren)</div>}
          <Link to="/CareerPaths"><Button variant="outline" size="sm" className="w-full border-purple-500/30 text-purple-300">Find a Career</Button></Link>
        </CardContent></Card>

        {/* Needs panel */}
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4 space-y-3">
          <h3 className="text-sm font-semibold text-gray-300 uppercase">Vitals</h3>
          <NeedBar label="energy" value={lifeSim.energy} icon={Moon} />
          <NeedBar label="hunger" value={lifeSim.hunger} icon={Utensils} />
          <NeedBar label="health" value={lifeSim.health} icon={Heart} />
          <NeedBar label="happiness" value={lifeSim.happiness} icon={Users} />
          <NeedBar label="social" value={lifeSim.social} icon={Users} />
        </CardContent></Card>

        {/* Actions */}
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Live Your Life</h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(ACTIONS).map(([key, a]) => (
              <ActionCard key={key} actionKey={key} action={a} disabled={busy || actionMutation.isPending}
                onClick={() => { setBusy(true); actionMutation.mutate({ actionKey: key }); }} />
            ))}
          </div>
        </CardContent></Card>
      </div>

      {/* Life events feed + empire links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Life Events</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {(lifeSim.life_events || []).length === 0 && <p className="text-xs text-gray-600">Your story begins now. Live, and events will unfold.</p>}
            {(lifeSim.life_events || []).slice().reverse().map((e, i) => (
              <div key={i} className="flex items-start gap-2 text-xs border-b border-slate-800 pb-1">
                <Badge variant="outline" className="text-[9px] border-purple-500/30 text-purple-300">Day {e.day}</Badge>
                <span className="text-gray-300">{e.title}</span>
              </div>
            ))}
          </div>
        </CardContent></Card>

        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Manage Your Empire</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link to="/Dashboard" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">🏛 Dashboard</Link>
            <Link to="/Enterprises" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">🏢 Enterprises</Link>
            <Link to="/BlackMarketBanking" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">🏦 Black Market Bank</Link>
            <Link to="/CreatorStudio" className="rounded-lg border border-purple-500/20 bg-slate-900/40 px-3 py-2 text-gray-300 hover:bg-purple-900/20">📺 Creator Studio</Link>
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