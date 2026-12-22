import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Factory, Truck } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import ProductionStats from '@/components/production/ProductionStats';
import ProductionFacilityCard from '@/components/production/ProductionFacilityCard';
import ProductionActivityLog from '@/components/production/ProductionActivityLog';
import SupplyNetworkPanel from '@/components/production/SupplyNetworkPanel';
import CreateSupplyChainDialog from '@/components/production/CreateSupplyChainDialog';
import {
  runProduction, sellStock, resupplyFacility, coolDownFacility, toggleFacility,
  shipViaSupplyChain, createSupplyChain, materialsFor,
} from '@/lib/productionEngine';

export default function ProductionManagement() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [tab, setTab] = useState('facilities');
  const [busy, setBusy] = useState(null);
  const [routeOpen, setRouteOpen] = useState(false);

  const { data: user } = useQuery({ queryKey: ['user'], queryFn: () => base44.auth.me() });

  const { data: player } = useQuery({
    queryKey: ['player', user?.email],
    queryFn: async () => {
      const players = await base44.entities.Player.filter({ created_by: user.email });
      return players[0];
    },
    enabled: !!user,
  });

  const { data: enterprises = [] } = useQuery({
    queryKey: ['enterprises', player?.id],
    queryFn: () => base44.entities.CriminalEnterprise.filter({ owner_id: player.id }),
    enabled: !!player,
  });

  const enterpriseIds = enterprises.map((e) => e.id);

  const { data: resources = [] } = useQuery({
    queryKey: ['enterpriseResources', player?.id, enterpriseIds.join(',')],
    queryFn: () => base44.entities.EnterpriseResource.filter({ enterprise_id: { $in: enterpriseIds } }),
    enabled: enterpriseIds.length > 0,
  });

  const { data: supplyChains = [] } = useQuery({
    queryKey: ['supplyChains', player?.id, enterpriseIds.join(',')],
    queryFn: () => base44.entities.AdvancedSupplyChain.filter({ enterprise_id: { $in: enterpriseIds } }),
    enabled: enterpriseIds.length > 0,
  });

  const { data: recipes = [] } = useQuery({
    queryKey: ['productionChains', player?.id, enterpriseIds.join(',')],
    queryFn: () => base44.entities.ProductionChain.filter({ enterprise_id: { $in: enterpriseIds } }),
    enabled: enterpriseIds.length > 0,
  });

  const { data: logs = [] } = useQuery({
    queryKey: ['productionLog', player?.id],
    queryFn: async () => {
      const page = await base44.entities.TransactionLog.filter(
        { player_id: player.id, transaction_type: { $in: ['sale', 'purchase', 'trade'] } },
        { sort: '-created_date', limit: 6 },
      );
      return page.items || [];
    },
    enabled: !!player,
  });

  const materialsByEnterprise = resources.reduce((acc, r) => {
    if (r.resource_type === 'materials') acc[r.enterprise_id] = r;
    return acc;
  }, {});

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['enterprises'] });
    qc.invalidateQueries({ queryKey: ['enterpriseResources'] });
    qc.invalidateQueries({ queryKey: ['supplyChains'] });
    qc.invalidateQueries({ queryKey: ['productionLog'] });
    qc.invalidateQueries({ queryKey: ['player'] });
  };

  const act = async (key, fn) => {
    setBusy(key);
    try {
      const message = await fn();
      refresh();
      if (message) toast({ title: message });
    } catch (err) {
      toast({ title: 'Action failed', description: err?.message || 'Something went wrong.', variant: 'destructive' });
    } finally {
      setBusy(null);
    }
  };

  const handleProduce = (enterprise) => act(`produce-${enterprise.id}`, async () => {
    const r = await runProduction({ enterprise, materials: materialsByEnterprise[enterprise.id] });
    return `Produced ${r.units} ${r.output}.`;
  });

  const handleSell = (enterprise) => act(`sell-${enterprise.id}`, async () => {
    const r = await sellStock({ enterprise, player });
    return `Sold ${r.units} units for $${r.revenue.toLocaleString()}.`;
  });

  const handleResupply = (enterprise) => act(`resupply-${enterprise.id}`, async () => {
    const amount = Math.max(50, materialsFor(enterprise) * 5);
    const r = await resupplyFacility({ enterprise, materials: materialsByEnterprise[enterprise.id], player, amount });
    return `Bought ${r.amount} materials for $${r.cost.toLocaleString()}.`;
  });

  const handleCoolDown = (enterprise) => act(`cool-${enterprise.id}`, async () => {
    const r = await coolDownFacility({ enterprise, player });
    return `Paid $${r.cost} to clear heat.`;
  });

  const handleToggle = (enterprise) => act(`toggle-${enterprise.id}`, async () => {
    await toggleFacility({ enterprise });
    return enterprise.is_active ? 'Facility taken offline.' : 'Facility brought online.';
  });

  const handleShip = (chain, enterprise) => act(`ship-${chain.id}`, async () => {
    const r = await shipViaSupplyChain({ chain, enterprise, player });
    return r.intercepted
      ? `Shipment intercepted — recovered $${r.revenue.toLocaleString()}.`
      : `Shipped ${r.units} units for $${r.revenue.toLocaleString()}.`;
  });

  const handleCreateRoute = async (form) => {
    const enterprise = enterprises.find((e) => e.id === form.enterprise_id);
    if (!enterprise) return;
    setBusy('route');
    try {
      await createSupplyChain({ enterprise, ...form });
      refresh();
      setRouteOpen(false);
      toast({ title: 'Route established.' });
    } catch (err) {
      toast({ title: 'Route failed', description: err?.message || 'Something went wrong.', variant: 'destructive' });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="glass-panel border-orange-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Factory className="w-6 h-6 text-orange-400" />
            Production Management
          </CardTitle>
          <p className="text-sm text-gray-400 mt-1">
            Run your facilities, build stock, and move it through your routes
          </p>
        </CardHeader>
      </Card>

      <ProductionStats enterprises={enterprises} />

      <div className="flex gap-2">
        <Button
          size="sm"
          variant={tab === 'facilities' ? 'default' : 'outline'}
          onClick={() => setTab('facilities')}
          className={tab === 'facilities' ? 'bg-orange-600 hover:bg-orange-500' : 'border-orange-500/30 text-gray-300'}
        >
          <Factory className="w-4 h-4 mr-1" />Facilities
        </Button>
        <Button
          size="sm"
          variant={tab === 'routes' ? 'default' : 'outline'}
          onClick={() => setTab('routes')}
          className={tab === 'routes' ? 'bg-cyan-600 hover:bg-cyan-500' : 'border-cyan-500/30 text-gray-300'}
        >
          <Truck className="w-4 h-4 mr-1" />Supply Network
        </Button>
      </div>

      {tab === 'facilities' && (
        <>
          {enterprises.length === 0 ? (
            <Card className="glass-panel border-orange-500/20">
              <CardContent className="p-8 text-center">
                <Factory className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No production facilities</p>
                <p className="text-sm text-gray-500 mt-2 mb-4">Create an enterprise to start producing</p>
                <Link to="/Enterprises">
                  <Button size="sm" className="bg-orange-600 hover:bg-orange-500">Go to Enterprises</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enterprises.map((enterprise) => (
                <ProductionFacilityCard
                  key={enterprise.id}
                  enterprise={enterprise}
                  materials={materialsByEnterprise[enterprise.id]}
                  busy={busy === `produce-${enterprise.id}` || busy === `sell-${enterprise.id}` ||
                    busy === `resupply-${enterprise.id}` || busy === `cool-${enterprise.id}` ||
                    busy === `toggle-${enterprise.id}`}
                  onProduce={() => handleProduce(enterprise)}
                  onSell={() => handleSell(enterprise)}
                  onResupply={() => handleResupply(enterprise)}
                  onCoolDown={() => handleCoolDown(enterprise)}
                  onToggle={() => handleToggle(enterprise)}
                />
              ))}
            </div>
          )}

          {recipes.length > 0 && (
            <Card className="glass-panel border-cyan-500/20">
              <CardHeader className="border-b border-cyan-500/20 py-3">
                <CardTitle className="text-white text-base">Production Recipes</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-2">
                {recipes.map((chain) => (
                  <div key={chain.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-white truncate">{chain.chain_name}</span>
                    <span className="text-purple-400 text-xs whitespace-nowrap">{chain.efficiency_rating ?? 100}% efficient</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </>
      )}

      {tab === 'routes' && (
        <SupplyNetworkPanel
          chains={supplyChains}
          enterprises={enterprises}
          busy={busy === 'route' || busy?.startsWith('ship-')}
          onCreateRoute={() => setRouteOpen(true)}
          onShip={handleShip}
        />
      )}

      {logs.length > 0 && <ProductionActivityLog logs={logs} />}

      <CreateSupplyChainDialog
        open={routeOpen}
        onOpenChange={setRouteOpen}
        enterprises={enterprises}
        onSubmit={handleCreateRoute}
        busy={busy === 'route'}
      />
    </div>
  );
}