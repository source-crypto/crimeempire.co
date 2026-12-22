import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Coins } from 'lucide-react';

export default function ProductionActivityLog({ logs }) {
  return (
    <Card className="glass-panel border-orange-500/20">
      <CardHeader className="border-b border-orange-500/20 py-3">
        <CardTitle className="text-white text-base flex items-center gap-2">
          <Coins className="w-4 h-4 text-orange-400" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-2">
        {logs.map((log) => (
          <div key={log.id} className="flex items-start justify-between gap-3 text-sm">
            <p className="text-gray-300 min-w-0 truncate">{log.description}</p>
            <span className={`font-semibold whitespace-nowrap ${log.amount >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {log.amount >= 0 ? '+' : '-'}${Math.abs(log.amount || 0).toLocaleString()}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}