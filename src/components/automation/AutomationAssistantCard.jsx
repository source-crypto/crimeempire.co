import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';

const LEVEL_LABELS = { 1: 'Manual', 2: 'Assisted', 3: 'Automated', 4: 'Autonomous' };

export default function AutomationAssistantCard({ assistant, onChange }) {
  const update = (patch) => onChange({ ...assistant, ...patch });
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">{assistant.icon}</span>
            <h3 className="text-sm font-semibold text-gray-200">{assistant.name}</h3>
          </div>
          <Switch checked={assistant.enabled} onCheckedChange={(v) => update({ enabled: v })} />
        </div>
        <p className="text-xs text-gray-500 mb-3 min-h-[2.5rem]">{assistant.description}</p>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-400">Automation Level</label>
            <div className="flex gap-1 mt-1">
              {[1, 2, 3, 4].map((lvl) => (
                <button key={lvl} onClick={() => update({ level: lvl })}
                  className={`flex-1 text-[11px] py-1 rounded ${assistant.level === lvl ? 'bg-purple-600 text-white' : 'bg-slate-800 text-gray-400'}`}>
                  {LEVEL_LABELS[lvl]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400">Budget Limit</label>
            <input type="number" min="0" value={assistant.budget_limit}
              onChange={(e) => update({ budget_limit: Number(e.target.value) })}
              className="w-full bg-slate-900/60 border border-purple-500/20 rounded px-2 py-1 text-sm text-white mt-1" />
          </div>
          <div>
            <label className="text-xs text-gray-400">Permission Scope</label>
            <select value={assistant.permission_scope}
              onChange={(e) => update({ permission_scope: e.target.value })}
              className="w-full bg-slate-900/60 border border-purple-500/20 rounded px-2 py-1 text-sm text-white mt-1">
              <option value="read_only">Read Only</option>
              <option value="advisory">Advisory</option>
              <option value="execute_approved">Execute (Approved)</option>
              <option value="full_execute">Full Execute</option>
            </select>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Notifications</span>
            <Switch checked={assistant.notify} onCheckedChange={(v) => update({ notify: v })} />
          </div>
          <div>
            <div className="flex justify-between text-xs text-gray-400">
              <span>Performance</span><span>{assistant.performance_score}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1">
              <div className="bg-cyan-500 h-1.5 rounded-full" style={{ width: `${assistant.performance_score}%` }} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}