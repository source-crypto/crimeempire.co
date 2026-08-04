import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import AutomationAssistantCard from '@/components/automation/AutomationAssistantCard';
import { toast } from 'sonner';

const ASSISTANTS_META = [
  { type: 'financial', name: 'Financial Assistant', icon: '💰', description: 'Forecasts cash flow, calculates payroll, flags unusual activity.' },
  { type: 'logistics', name: 'Logistics Assistant', icon: '🚚', description: 'Optimizes routes, predicts shortages, schedules deliveries.' },
  { type: 'research', name: 'Research Assistant', icon: '🔬', description: 'Surfaces market intel, competitor analysis, investment predictions.' },
  { type: 'construction', name: 'Construction Assistant', icon: '🏗️', description: 'Estimates build times, monitors infrastructure, suggests improvements.' },
  { type: 'business', name: 'Business Assistant', icon: '🏢', description: 'Forecasts demand, optimizes supply chains, monitors equipment.' },
  { type: 'creator', name: 'Creator Assistant', icon: '🎥', description: 'Recommends stream times, generates reports, moderates community.' },
  { type: 'city', name: 'City Assistant', icon: '🏙️', description: 'Balances utilities, predicts traffic, suggests development priorities.' },
  { type: 'trading', name: 'Trading Assistant', icon: '📊', description: 'Recommends pricing, matches buyers, detects fraud, forecasts demand.' },
  { type: 'analytics', name: 'Analytics Assistant', icon: '📈', description: 'Generates performance reports, tracks KPIs, surfaces insights.' },
];

function defaultAssistants() {
  return ASSISTANTS_META.map((a) => ({
    type: a.type, name: a.name, icon: a.icon, description: a.description,
    enabled: false, level: 2, budget_limit: 0, permission_scope: 'read_only',
    notify: true, performance_score: 50,
  }));
}

export default function PlayerAutomationCenter() {
  const qc = useQueryClient();
  const [assistants, setAssistants] = useState(defaultAssistants());
  const [recordId, setRecordId] = useState(null);

  const { data: user } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: players = [] } = useQuery({
    queryKey: ['player', user?.email],
    enabled: !!user,
    queryFn: () => base44.entities.Player.filter({ created_by: user.email }),
  });
  const player = players[0];

  const { data: automationRecords = [] } = useQuery({
    queryKey: ['automation', player?.id],
    enabled: !!player,
    queryFn: () => base44.entities.PlayerAutomation.filter({ player_id: player.id }),
  });

  useEffect(() => {
    if (automationRecords.length > 0) {
      const rec = automationRecords[0];
      setRecordId(rec.id);
      if (rec.assistants && rec.assistants.length) {
        setAssistants(ASSISTANTS_META.map((a) => {
          const saved = rec.assistants.find((s) => s.type === a.type);
          return { ...a, ...(saved || {}) };
        }));
      }
    }
  }, [automationRecords]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = { player_id: player.id, username: player.username, assistants };
      if (recordId) {
        await base44.entities.PlayerAutomation.update(recordId, { assistants });
      } else {
        const rec = await base44.entities.PlayerAutomation.create(payload);
        setRecordId(rec.id);
      }
    },
    onSuccess: () => { qc.invalidateQueries(['automation']); toast.success('Automation settings saved'); },
    onError: (e) => toast.error(e.message),
  });

  const updateAssistant = (idx, updated) => {
    setAssistants((prev) => prev.map((a, i) => (i === idx ? updated : a)));
  };

  const enabledCount = assistants.filter((a) => a.enabled).length;

  if (!player) return <div className="text-gray-400 p-8 text-center">Loading player profile…</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Player Automation Center</h1>
          <p className="text-sm text-gray-500">Configure AI assistants — preserve player agency while reducing repetitive work.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">{enabledCount}/9 active</span>
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="bg-purple-600 hover:bg-purple-500">
            Save Changes
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {assistants.map((a, idx) => (
          <AutomationAssistantCard key={a.type} assistant={a} onChange={(updated) => updateAssistant(idx, updated)} />
        ))}
      </div>
    </div>
  );
}