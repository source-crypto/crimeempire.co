import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Wallet } from 'lucide-react';
import CreatorCard from '@/components/creator/CreatorCard';
import { toast } from 'sonner';

export default function CreatorStockExchange() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('top');

  const { data: user } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: players = [] } = useQuery({
    queryKey: ['player', user?.email], enabled: !!user,
    queryFn: () => base44.entities.Player.filter({ created_by: user.email }),
  });
  const player = players[0];

  const { data: creators = [] } = useQuery({
    queryKey: ['creators', filter],
    queryFn: () => base44.entities.Creator.list('-market_value', 50),
  });

  const { data: holdings = [] } = useQuery({
    queryKey: ['creatorHoldings', player?.id], enabled: !!player,
    queryFn: () => base44.entities.CreatorShare.filter({ investor_id: player.id }),
  });

  const buyMutation = useMutation({
    mutationFn: async ({ creator, quantity }) => {
      const cost = creator.share_price * quantity;
      if (cost > (player.crypto_balance || 0)) throw new Error('Insufficient crypto balance');
      await base44.entities.Player.update(player.id, { crypto_balance: (player.crypto_balance || 0) - cost });
      await base44.entities.Creator.update(creator.id, {
        public_float: Math.max(0, creator.public_float - quantity),
        trading_volume: (creator.trading_volume || 0) + quantity,
        investor_count: (creator.investor_count || 0) + 1,
      });
      const existing = await base44.entities.CreatorShare.filter({ creator_id: creator.id, investor_id: player.id });
      if (existing[0]) {
        await base44.entities.CreatorShare.update(existing[0].id, {
          shares: existing[0].shares + quantity,
          total_invested: existing[0].total_invested + cost,
        });
      } else {
        await base44.entities.CreatorShare.create({
          creator_id: creator.id, channel_name: creator.channel_name,
          investor_id: player.id, investor_name: player.username,
          shares: quantity, purchase_price: creator.share_price,
          total_invested: cost, total_dividends_earned: 0,
        });
      }
    },
    onSuccess: () => { qc.invalidateQueries(); toast.success('Shares purchased'); },
    onError: (e) => toast.error(e.message),
  });

  const sellMutation = useMutation({
    mutationFn: async ({ holding, creator }) => {
      const proceeds = creator.share_price * holding.shares;
      await base44.entities.Player.update(player.id, { crypto_balance: (player.crypto_balance || 0) + proceeds });
      await base44.entities.Creator.update(creator.id, {
        public_float: creator.public_float + holding.shares,
        trading_volume: creator.trading_volume + holding.shares,
      });
      await base44.entities.CreatorShare.delete(holding.id);
    },
    onSuccess: () => { qc.invalidateQueries(); toast.success('Shares sold'); },
    onError: (e) => toast.error(e.message),
  });

  if (!player) return <div className="text-gray-400 p-8 text-center">Loading player profile…</div>;

  const creatorMap = {};
  creators.forEach((c) => { creatorMap[c.id] = c; });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Creator Stock Exchange</h1>
          <p className="text-sm text-gray-500">Invest fictional shares in top creator channels.</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Wallet className="w-4 h-4 text-cyan-400" />
          <span className="text-gray-400">Crypto:</span>
          <span className="text-cyan-300 font-semibold">${Math.round(player.crypto_balance || 0).toLocaleString()}</span>
        </div>
      </div>

      {holdings.length > 0 && (
        <Card className="glass-panel border-green-500/20"><CardContent className="p-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Your Portfolio</h3>
          <div className="space-y-2">
            {holdings.map((h) => {
              const creator = creatorMap[h.creator_id];
              const currentPrice = creator ? creator.share_price : h.purchase_price;
              const value = currentPrice * h.shares;
              const gain = value - h.total_invested;
              return (
                <div key={h.id} className="flex items-center justify-between bg-slate-900/40 rounded-lg px-3 py-2">
                  <div>
                    <div className="text-sm text-gray-200">{h.channel_name}</div>
                    <div className="text-xs text-gray-500">{h.shares} shares · invested ${Math.round(h.total_invested).toLocaleString()}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-sm text-cyan-300">${Math.round(value).toLocaleString()}</div>
                      <div className={`text-xs ${gain >= 0 ? 'text-green-400' : 'text-red-400'}`}>{gain >= 0 ? '+' : ''}{Math.round(gain).toLocaleString()}</div>
                    </div>
                    {creator && (
                      <Button size="sm" variant="outline" onClick={() => sellMutation.mutate({ holding: h, creator })}
                        disabled={sellMutation.isPending} className="border-red-500/30 text-red-300">
                        Sell
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent></Card>
      )}

      <div>
        <h3 className="text-sm font-semibold text-gray-300 uppercase mb-2">Top Creators by Market Value</h3>
        {creators.length === 0 ? (
          <p className="text-gray-500 text-sm py-8 text-center">No creator channels yet. Launch one from the Creator Studio.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {creators.map((c) => (
              <CreatorCard key={c.id} creator={c} cryptoBalance={player.crypto_balance} onBuy={(creator, qty) => buyMutation.mutate({ creator, qty })} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}