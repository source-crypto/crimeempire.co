import React from 'react';
import { Button } from '@/components/ui/button';
import { Moon, Utensils, Briefcase, Users, Dumbbell, Sofa, Circle } from 'lucide-react';

const ICONS = { Moon, Utensils, Briefcase, Users, Dumbbell, Sofa, Circle };

export default function ActionCard({ actionKey, action, disabled, onClick }) {
  const Icon = ICONS[action.icon] || Circle;
  return (
    <Button
      variant="outline"
      disabled={disabled}
      onClick={onClick}
      className="h-auto flex-col items-start gap-1 p-3 border-purple-500/20 bg-slate-900/40 hover:bg-purple-900/20 hover:border-purple-500/40 text-left"
    >
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-purple-300" />
        <span className="text-sm font-medium text-gray-100">{action.label}</span>
      </div>
      <span className="text-[10px] text-gray-500">{action.desc}</span>
    </Button>
  );
}