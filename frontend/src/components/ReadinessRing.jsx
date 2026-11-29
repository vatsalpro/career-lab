import React from 'react';

export default function ReadinessRing({ score = 0, size = 120, strokeWidth = 10, label = 'Readiness' }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  let color = '#ef4444'; // red
  if (score >= 80) color = '#10b981'; // emerald
  else if (score >= 60) color = '#3b82f6'; // blue
  else if (score >= 40) color = '#f59e0b'; // amber

  return (
    <div className="flex flex-col items-center justify-center relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-slate-800"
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
          style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{score}%</span>
        {label && <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">{label}</span>}
      </div>
    </div>
  );
}
