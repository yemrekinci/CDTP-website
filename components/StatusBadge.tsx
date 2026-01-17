
import React from 'react';
import { SafetyStatus } from '../types';

interface Props {
  status: string;
}

const StatusBadge: React.FC<Props> = ({ status }) => {
  const getColors = () => {
    switch (status) {
      case SafetyStatus.SAFE:
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case SafetyStatus.FALL:
        return 'bg-amber-100 text-amber-700 border-amber-200 animate-pulse';
      case SafetyStatus.EMERGENCY:
        return 'bg-rose-100 text-rose-700 border-rose-200 animate-bounce';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className={`px-4 py-2 rounded-full border font-bold text-center transition-all ${getColors()}`}>
      {status}
    </div>
  );
};

export default StatusBadge;
