import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Dices } from 'lucide-react';
import { generateProduct } from '@/lib/competitorEngine';

function toneFor(v) {
  if (v >= 75) return 'text-emerald-400';
  if (v >= 50) return 'text-cyan-400';
  if (v >= 30) return 'text-amber-400';
  return 'text-red-400';
}

export default function ProductGenerator() {
  const [products, setProducts] = useState([]);

  const generate = (n = 5) => setProducts(Array.from({ length: n }, () => generateProduct()));

  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2"><Sparkles className="w-4 h-4 text-purple-400" /> Procedural Item Generator</h3>
          <Button size="sm" onClick={() => generate(5)} className="bg-purple-600 hover:bg-purple-500"><Dices className="w-3.5 h-3.5" /> Generate</Button>
        </div>
        {products.length === 0 ? (
          <p className="text-xs text-gray-500 py-4 text-center">Generate procedurally-created products with quality, cost, demand &amp; brand value.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {products.map((p, i) => (
              <div key={i} className="rounded-lg bg-slate-800/40 border border-purple-500/10 p-2.5">
                <p className="text-sm font-semibold text-white">{p.name}</p>
                <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 mt-1 text-[10px]">
                  <span className="text-gray-500">Quality <span className={toneFor(p.quality)}>{p.quality}</span></span>
                  <span className="text-gray-500">Cost <span className="text-gray-300">${p.cost}</span></span>
                  <span className="text-gray-500">Demand <span className={toneFor(p.demand)}>{p.demand}</span></span>
                  <span className="text-gray-500">Brand <span className={toneFor(p.brand_value)}>{p.brand_value}</span></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}