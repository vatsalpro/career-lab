import React from 'react';

export default function FitFactorBars({ factors }) {
  if (!factors) return null;

  const items = [
    { key: 'performance', label: 'Diagnostic Accuracy', data: factors.performance, color: 'bg-emerald-500' },
    { key: 'speed', label: 'Speed & Fluidity', data: factors.speed, color: 'bg-blue-500' },
    { key: 'hintIndependence', label: 'Hint Independence', data: factors.hintIndependence, color: 'bg-indigo-500' },
    { key: 'enjoyment', label: 'Intrinsic Enjoyment', data: factors.enjoyment, color: 'bg-amber-500' }
  ];

  return (
    <div className="space-y-3">
      {items.map(item => {
        const score = item.data?.score || 50;
        const weightPct = Math.round((item.data?.weight || 0.25) * 100);

        return (
          <div key={item.key} className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {item.label} <span className="text-slate-400 font-normal">({weightPct}% weight)</span>
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{score}%</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
              <div
                className={`${item.color} h-2.5 rounded-full transition-all duration-700`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
