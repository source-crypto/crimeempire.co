import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Banknote, Loader2 } from 'lucide-react';
import { createBank, buyShares } from '@/lib/bankReserveEngine';
import AnonymousTransferPanel from '@/components/blackmarket/AnonymousTransferPanel';
import { toast } from 'sonner';

export default function BlackMarketBanking() {
  const qc = useQueryClient();
  const [newBankName, setNewBankName] = useState('');
  const [buyState, setBuyState] = useState({});

  const { data: user } = useQuery({ queryKey: ['user'], queryFn: () => base44.auth.me() });
  const { data: player } = useQuery({
    queryKey: ['player', user?.email],
    queryFn: async () => { const ps = await base44.entities.Player.filter({ created_by: user.email }); return ps[0] || null; },
    enabled: !!user?.email,
  });
  const { data: banks = [], isLoading } = useQuery({
    queryKey: ['bankReserves'],
    queryFn: () => base44.entities.BankReserve.filter({ status: 'active' }, '-total_reserves', 20),
  });
  const { data: myShares = [] } = useQuery({
    queryKey: ['myBankShares', player?.id],
    queryFn: () => base44.entities.BankShare.filter({ investor_id: player.id }),
    enabled: !!player?.id,
  });

  const createMutation = useMutation({
    mutationFn: () => createBank({ bankName: newBankName, ownerId: player.id, ownerName: player.username }),
    onSuccess: () => { setNewBankName(''); qc.invalidateQueries(['bankReserves']); toast.success('Bank charter created'); },
    onError: (e) => toast.error(e.message),
  });

  const buyMutation = useMutation({
    mutationFn: ({ reserve, shares }) => buyShares({ reserve, player, shares }),
    onSuccess: () => {
      qc.invalidateQueries(['bankReserves']);
      qc.invalidateQueries(['myBankShares']);
      qc.invalidateQueries({ queryKey: ['player'] });
      toast.success('Shares purchased');
    },
    onError: (e) => toast.error(e.message),
  });

  const fmt = (n) => `$${Math.round(n).toLocaleString()}`;

  if (!player) return <div className="flex items-center justify-center h-96"><Loader2 className="w-8 h-8 animate-spin text-purple-400" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
          <Banknote className="w-7 h-7 text-red-400" /> Black Market Banking
        </h1>
        <p className="text-gray-400 mt-1">Underground currency reserves generated from black market activity — invest in bank shares to earn dividends</p>
      </div>

      <AnonymousTransferPanel player={player} />

      <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
        <h3 className="text-sm font-semibold text-gray-300 uppercase mb-2">Charter a New Bank</h3>
        <div className="flex gap-2">
          <input
            value={newBankName}
            onChange={(e) => setNewBankName(e.target.value)}
            placeholder="Bank name..."
            className="flex-1 bg-slate-900/60 border border-purple-500/20 rounded-lg px-3 py-2 text-sm text-white"
          />
          <Button onClick={() => createMutation.mutate()} disabled={!newBankName || createMutation.isPending} className="bg-purple-600 hover:bg-purple-500">
            Charter
          </Button>
        </div>
      </CardContent></Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-300 uppercase">Active Reserve Banks</h3>
          {isLoading && <Loader2 className="w-5 h-5 animate-spin text-purple-400" />}
          {banks.map((b) => {
            const myShare = myShares.find((s) => s.reserve_id === b.id);
            const shares = buyState[b.id] || 1;
            const cost = shares * (b.share_price || 100);
            return (
              <Card key={b.id} className="glass-panel border-red-500/20"><CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-white">{b.bank_name}</p>
                    <p className="text-xs text-gray-500">{b.currency}</p>
                  </div>
                  <Badge className="bg-red-600/80 text-xs">{b.performance_score}/100</Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                  <div><p className="text-gray-500">Reserves</p><p className="text-white font-medium">{fmt(b.total_reserves)}</p></div>
                  <div><p className="text-gray-500">Share Price</p><p className="text-cyan-300 font-medium">{fmt(b.share_price)}</p></div>
                  <div><p className="text-gray-500">Dividend</p><p className="text-green-300 font-medium">{b.dividend_rate}%</p></div>
                </div>
                {myShare && (
                  <p className="text-xs text-green-400 mb-2">
                    You hold {myShare.shares} shares · earned {fmt(myShare.total_dividends_earned)} in dividends
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    value={shares}
                    onChange={(e) => setBuyState({ ...buyState, [b.id]: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="w-20 bg-slate-900/60 border border-purple-500/20 rounded px-2 py-1 text-sm text-white"
                  />
                  <Button
                    size="sm"
                    onClick={() => buyMutation.mutate({ reserve: b, shares })}
                    disabled={buyMutation.isPending || cost > (player.crypto_balance || 0)}
                    className="bg-green-600 hover:bg-green-500"
                  >
                    Buy {shares} · {fmt(cost)}
                  </Button>
                </div>
              </CardContent></Card>
            );
          })}
          {banks.length === 0 && !isLoading && <p className="text-xs text-gray-500">No active banks. Charter one above.</p>}
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-300 uppercase">Your Investment Portfolio</h3>
          {myShares.length === 0 && <p className="text-xs text-gray-500">You don't hold any bank shares yet.</p>}
          {myShares.map((s) => (
            <Card key={s.id} className="glass-panel border-green-500/20"><CardContent className="p-3 flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-white">{s.bank_name}</p>
                <p className="text-xs text-gray-500">{s.shares} shares @ {fmt(s.purchase_price)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-green-300 font-medium">{fmt(s.total_invested)}</p>
                <p className="text-xs text-gray-500">+{fmt(s.total_dividends_earned)} div</p>
              </div>
            </CardContent></Card>
          ))}
        </div>
      </div>
    </div>
  );
}