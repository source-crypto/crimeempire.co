import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

const RESOURCE_TYPES = ['materials', 'drugs', 'weapons', 'contraband', 'cash'];

export default function CreateSupplyChainDialog({ open, onOpenChange, enterprises, onSubmit, busy }) {
  const [form, setForm] = useState({
    chain_name: '',
    source_territory: '',
    destination_territory: '',
    resource_type: 'materials',
    weekly_volume: 50,
    profit_per_unit: 25,
  });
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const enterpriseId = form.enterprise_id || enterprises[0]?.id || '';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-cyan-500/30 text-white">
        <DialogHeader>
          <DialogTitle>New Distribution Route</DialogTitle>
          <DialogDescription className="text-gray-400">
            Link a facility to a market. Stock shipped along the route earns profit per unit.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label className="text-xs text-gray-400">Supplying facility</Label>
            <select
              value={enterpriseId}
              onChange={(e) => set('enterprise_id', e.target.value)}
              className="w-full bg-slate-950 border border-cyan-500/30 rounded-md px-3 py-2 text-sm text-white"
            >
              {enterprises.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div>
            <Label className="text-xs text-gray-400">Route name</Label>
            <Input value={form.chain_name} onChange={(e) => set('chain_name', e.target.value)} placeholder="Eastside Run" className="bg-slate-950 border-cyan-500/30" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-gray-400">Source</Label>
              <Input value={form.source_territory} onChange={(e) => set('source_territory', e.target.value)} placeholder="Docks" className="bg-slate-950 border-cyan-500/30" />
            </div>
            <div>
              <Label className="text-xs text-gray-400">Destination</Label>
              <Input value={form.destination_territory} onChange={(e) => set('destination_territory', e.target.value)} placeholder="Downtown" className="bg-slate-950 border-cyan-500/30" />
            </div>
          </div>
          <div>
            <Label className="text-xs text-gray-400">Resource type</Label>
            <select
              value={form.resource_type}
              onChange={(e) => set('resource_type', e.target.value)}
              className="w-full bg-slate-950 border border-cyan-500/30 rounded-md px-3 py-2 text-sm text-white capitalize"
            >
              {RESOURCE_TYPES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-gray-400">Weekly volume</Label>
              <Input type="number" value={form.weekly_volume} onChange={(e) => set('weekly_volume', e.target.value)} className="bg-slate-950 border-cyan-500/30" />
            </div>
            <div>
              <Label className="text-xs text-gray-400">Profit per unit ($)</Label>
              <Input type="number" value={form.profit_per_unit} onChange={(e) => set('profit_per_unit', e.target.value)} className="bg-slate-950 border-cyan-500/30" />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="text-gray-400">Cancel</Button>
          <Button
            disabled={busy || !enterpriseId}
            onClick={() => onSubmit({ ...form, enterprise_id: enterpriseId })}
            className="bg-cyan-600 hover:bg-cyan-500"
          >
            Establish Route
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}