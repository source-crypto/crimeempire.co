import React, { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Loader2, Globe } from 'lucide-react';
import CapitalDashboard from '@/components/economy/CapitalDashboard';
import MoneyFlowDiagram from '@/components/economy/MoneyFlowDiagram';
import EconomicLoopDiagram from '@/components/economy/EconomicLoopDiagram';
import BankingPanel from '@/components/economy/BankingPanel';
import { computeNetWorth, computeCashFlow, computeCreditScore, creditGrade } from '@/lib/economyEngine';

export default function UniversalEconomy() {
  const qc = useQueryClient();

  const { data: user } = useQuery({ queryKey: ['user'], queryFn: () => base44.auth.me() });
  const { data: player } = useQuery({
    queryKey: ['player', user?.email],
    queryFn: async () => { const ps = await base44.entities.Player.filter({ created_by: user.email }); return ps[0] || null; },
    enabled: !!user?.email,
  });
  const { data: accounts = [] } = useQuery({
    queryKey: ['bankAccounts', player?.id],
    queryFn: () => base44.entities.BankAccount.filter({ player_id: player.id }),
    enabled: !!player?.id,
  });
  const { data: properties = [] } = useQuery({
    queryKey: ['econProperties', player?.id],
    queryFn: () => base44.entities.Property.filter({ owner_id: player.id }),
    enabled: !!player?.id,
  });
  const { data: employment = null } = useQuery({
    queryKey: ['econEmployment', player?.id],
    queryFn: async () => { const e = await base44.entities.Employment.filter({ player_id: player.id }); return e[0] || null; },
    enabled: !!player?.id,
  });

  const refresh = () => {
    qc.invalidateQueries(['bankAccounts', player?.id]);
    qc.invalidateQueries(['player', user?.email]);
  };

  const capital = useMemo(() => computeNetWorth(player, accounts, properties), [player, accounts, properties]);
  const cashFlow = useMemo(() => computeCashFlow(player, accounts, employment, properties), [player, accounts, employment, properties]);
  const creditScore = useMemo(() => computeCreditScore(player, accounts, properties, employment), [player, accounts, properties, employment]);
  const grade = creditGrade(creditScore);
  const debtRatio = capital.assets > 0 ? (capital.debt / capital.assets) * 100 : 0;

  if (!player) {
    return <div className="text-center py-20"><Loader2 className="w-6 h-6 animate-spin text-purple-400 mx-auto" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-cyan-500 rounded-lg flex items-center justify-center">
          <Globe className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Universal Economy Engine</h1>
          <p className="text-sm text-gray-400">Money is a signal that moves through a living system — capital, banking, credit &amp; flow.</p>
        </div>
      </div>

      <CapitalDashboard capital={capital} cashFlow={cashFlow} creditScore={creditScore} grade={grade} debtRatio={debtRatio} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <MoneyFlowDiagram accounts={accounts} cashFlow={cashFlow} properties={properties} />
        <EconomicLoopDiagram />
      </div>

      <BankingPanel player={player} accounts={accounts} creditScore={creditScore} onRefresh={refresh} />
    </div>
  );
}