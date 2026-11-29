import React from 'react';

export default function ReadinessRing({ score = 0, size = 120, strokeWidth = 10, label = 'Readiness' }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, score));
  const offset = circumference - (clamped / 100) * circumference;

  let color = '#ef4444';
  if (clamped >= 80) color = '#10b981';
  else if (clamped >= 60) color = '#2563eb';
  else if (clamped >= 40) color = '#f59e0b';

  return (
    <div className="flex flex-col items-center justify-center relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          style={{ transition: 'stroke-dashoffset 0.7s ease-in-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className={`${size < 80 ? 'text-base' : 'text-3xl'} font-extrabold text-slate-900 tracking-tight`}>
          {clamped}%
        </span>
        {label && <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{label}</span>}
      </div>
    </div>
  );
}
