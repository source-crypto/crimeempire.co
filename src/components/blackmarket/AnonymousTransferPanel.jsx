import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Wallet, Send, EyeOff } from 'lucide-react';
import { anonymousTransfer } from '@/lib/bankReserveEngine';
import { toast } from 'sonner';

export default function AnonymousTransferPanel({ player }) {
  const qc = useQueryClient();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');

  const transferMutation = useMutation({
    mutationFn: () => anonymousTransfer({ sender: player, recipientUsername: recipient.trim(), amount: Number(amount) }),
    onSuccess: () => {
      setRecipient('');
      setAmount('');
      qc.invalidateQueries({ queryKey: ['player'] });
      qc.invalidateQueries(['taxHistory']);
      toast.success('Anonymous transfer sent');
    },
    onError: (e) => toast.error(e.message),
  });

  const fmt = (n) => `$${Math.round(n).toLocaleString()}`;

  return (
    <Card className="glass-panel border-red-500/30">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <EyeOff className="w-4 h-4 text-red-400" />
          <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wide">Anonymous Transfer</h3>
          <Badge className="bg-red-600/80 text-xs ml-auto">Untraceable</Badge>
        </div>
        <div className="flex items-center gap-2 mb-3 text-sm">
          <Wallet className="w-4 h-4 text-cyan-400" />
          <span className="text-gray-400">Your crypto wallet:</span>
          <span className="text-cyan-300 font-semibold">{fmt(player?.crypto_balance || 0)}</span>
        </div>
        <div className="space-y-2">
          <input
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="Recipient username..."
            className="w-full bg-slate-900/60 border border-red-500/20 rounded-lg px-3 py-2 text-sm text-white"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount..."
              className="flex-1 bg-slate-900/60 border border-red-500/20 rounded-lg px-3 py-2 text-sm text-white"
            />
            <Button
              onClick={() => transferMutation.mutate()}
              disabled={!recipient || !amount || transferMutation.isPending}
              className="bg-red-600 hover:bg-red-500"
            >
              <Send className="w-4 h-4 mr-1" /> Send
            </Button>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-2">Sender identity is masked as "Anonymous Source" in all transaction logs.</p>
      </CardContent>
    </Card>
  );
}