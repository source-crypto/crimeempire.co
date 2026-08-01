import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Landmark, Briefcase, TrendingUp, Plus, ArrowDownToLine, ArrowUpFromLine, Coins, CreditCard } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { creditLimit } from '@/lib/economyEngine';

const TABS = [
  { key: 'personal_savings', label: 'Personal', icon: Landmark },
  { key: 'business', label: 'Business', icon: Briefcase },
  { key: 'investment', label: 'Investment', icon: TrendingUp },
  { key: 'loan', label: 'Loans', icon: CreditCard },
];

export default function BankingPanel({ player, accounts, creditScore, onRefresh }) {
  const [tab, setTab] = useState('personal_savings');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const val = parseFloat(amount) || 0;

  const openAccount = async () => {
    if (tab === 'loan') return takeLoan();
    setBusy(true);
    try {
      const institution = tab === 'business' ? 'Commerce Capital' : tab === 'investment' ? 'Apex Investments' : 'First National';
      const rate = tab === 'investment' ? 6 : tab === 'personal_savings' ? 2.5 : 1;
      const acct = await base44.entities.BankAccount.create({
        player_id: player.id, username: player.username, account_type: tab, institution,
        balance: 0, interest_rate_pct: rate, loan_principal: 0, loan_interest_pct: 0,
        monthly_payment: 0, opened_at: new Date().toISOString(), status: 'active',
      });
      if (val > 0 && val <= (player.crypto_balance || 0)) {
        await base44.entities.Player.update(player.id, { crypto_balance: (player.crypto_balance || 0) - val });
        await base44.entities.BankAccount.update(acct.id, { balance: val });
      }
      setAmount(''); onRefresh();
    } finally { setBusy(false); }
  };

  const takeLoan = async () => {
    const limit = creditLimit(creditScore);
    const principal = Math.min(val, limit);
    if (principal <= 0) return;
    setBusy(true);
    try {
      await base44.entities.BankAccount.create({
        player_id: player.id, username: player.username, account_type: 'loan', institution: 'Commerce Capital',
        balance: 0, interest_rate_pct: 0, loan_principal: principal, loan_interest_pct: 8,
        monthly_payment: Math.round(principal * 0.05), opened_at: new Date().toISOString(), status: 'active',
      });
      await base44.entities.Player.update(player.id, { crypto_balance: (player.crypto_balance || 0) + principal });
      setAmount(''); onRefresh();
    } finally { setBusy(false); }
  };

  const deposit = async (acct) => {
    if (val <= 0 || val > (player.crypto_balance || 0)) return;
    setBusy(true);
    try {
      await base44.entities.Player.update(player.id, { crypto_balance: (player.crypto_balance || 0) - val });
      await base44.entities.BankAccount.update(acct.id, { balance: (acct.balance || 0) + val });
      setAmount(''); onRefresh();
    } finally { setBusy(false); }
  };

  const withdraw = async (acct) => {
    if (val <= 0 || val > (acct.balance || 0)) return;
    setBusy(true);
    try {
      await base44.entities.Player.update(player.id, { crypto_balance: (player.crypto_balance || 0) + val });
      await base44.entities.BankAccount.update(acct.id, { balance: (acct.balance || 0) - val });
      setAmount(''); onRefresh();
    } finally { setBusy(false); }
  };

  const repay = async (acct) => {
    if (val <= 0 || val > (player.crypto_balance || 0)) return;
    setBusy(true);
    try {
      const newPrincipal = Math.max(0, (acct.loan_principal || 0) - val);
      await base44.entities.Player.update(player.id, { crypto_balance: (player.crypto_balance || 0) - val });
      await base44.entities.BankAccount.update(acct.id, { loan_principal: newPrincipal, monthly_payment: Math.round(newPrincipal * 0.05) });
      setAmount(''); onRefresh();
    } finally { setBusy(false); }
  };

  const filtered = accounts.filter((a) => a.account_type === tab);

  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4 space-y-4">
        <h3 className="text-sm font-semibold text-white">Dynamic Banking System</h3>

        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${tab === t.key ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40' : 'bg-slate-800/50 text-gray-400 border border-transparent hover:text-purple-300'}`}>
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div className="flex-1 min-w-[140px]">
            <Label className="text-xs text-gray-400">{tab === 'loan' ? 'Borrow amount' : 'Amount'}</Label>
            <Input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
          </div>
          <Button onClick={openAccount} disabled={busy || val <= 0} className="bg-purple-600 hover:bg-purple-500">
            <Plus className="w-4 h-4" /> {tab === 'loan' ? 'Take Loan' : `Open ${TABS.find((t) => t.key === tab)?.label} Account`}
          </Button>
        </div>
        {tab === 'loan' && <p className="text-xs text-gray-500">Credit limit: {creditLimit(creditScore).toLocaleString()} crypto (based on your credit score {creditScore}).</p>}

        <div className="space-y-2">
          {filtered.length === 0 && <p className="text-xs text-gray-500 py-4 text-center">No {TABS.find((t) => t.key === tab)?.label.toLowerCase()} accounts yet.</p>}
          {filtered.map((acct) => (
            <div key={acct.id} className="rounded-lg bg-slate-800/40 border border-purple-500/10 p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-white">{acct.institution}</span>
                <span className="text-[10px] text-gray-500 uppercase">{acct.account_type.replace(/_/g, ' ')}</span>
              </div>
              {tab === 'loan' ? (
                <div className="text-xs text-gray-300 mb-2">
                  Principal: <span className="text-red-400 font-semibold">{(acct.loan_principal || 0).toLocaleString()}</span> ·
                  Rate {acct.loan_interest_pct}% · Monthly {(acct.monthly_payment || 0).toLocaleString()}
                </div>
              ) : (
                <div className="text-xs text-gray-300 mb-2">
                  Balance: <span className="text-cyan-400 font-semibold">{(acct.balance || 0).toLocaleString()}</span> ·
                  Yield {acct.interest_rate_pct}% APY
                </div>
              )}
              <div className="flex gap-2">
                {tab === 'loan' ? (
                  <Button size="sm" variant="outline" onClick={() => repay(acct)} disabled={busy || val <= 0 || val > (player.crypto_balance || 0)}><Coins className="w-3.5 h-3.5" /> Repay</Button>
                ) : (
                  <>
                    <Button size="sm" variant="outline" onClick={() => deposit(acct)} disabled={busy || val <= 0 || val > (player.crypto_balance || 0)}><ArrowDownToLine className="w-3.5 h-3.5" /> Deposit</Button>
                    <Button size="sm" variant="outline" onClick={() => withdraw(acct)} disabled={busy || val <= 0 || val > (acct.balance || 0)}><ArrowUpFromLine className="w-3.5 h-3.5" /> Withdraw</Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}