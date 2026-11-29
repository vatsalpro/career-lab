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
    <div className="space-y-3.5">
      {items.map(item => {
        const score = item.data?.score ?? 0;
        const weightPct = Math.round((item.data?.weight ?? 0.25) * 100);

        return (
          <div key={item.key} className="space-y-1.5">
            <div className="flex justify-between items-center text-xs sm:text-sm">
              <span className="font-semibold text-slate-700">
                {item.label} <span className="text-slate-400 font-normal text-xs">({weightPct}%)</span>
              </span>
              <span className="font-bold text-slate-900">{score}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/60">
              <div
                className={`${item.color} h-full rounded-full transition-all duration-700`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
