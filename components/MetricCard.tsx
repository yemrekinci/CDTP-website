
import React from 'react';

interface Props {
  label: string;
  value: string | number;
  unit?: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'stable';
}

const MetricCard: React.FC<Props> = ({ label, value, unit, icon }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center space-x-4">
      <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{label}</p>
        <div className="flex items-baseline space-x-1">
          <span className="text-3xl font-bold text-slate-800">{value}</span>
          {unit && <span className="text-slate-400 font-medium">{unit}</span>}
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
