import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

export default function RadarGapChart({ skills = [] }) {
  if (!skills || skills.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
        No skill evidence available for chart.
      </div>
    );
  }

  const data = skills.map(s => ({
    skill: s.name.length > 14 ? s.name.substring(0, 12) + '...' : s.name,
    fullName: s.name,
    target: 85,
    current: s.mastery || (s.status === 'matched' ? 80 : s.status === 'weak' ? 45 : 15)
  }));

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" />
          <PolarAngleAxis dataKey="skill" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 9 }} />
          <Radar
            name="Target Job Requirement"
            dataKey="target"
            stroke="#94a3b8"
            fill="#94a3b8"
            fillOpacity={0.15}
          />
          <Radar
            name="Your Verified Mastery"
            dataKey="current"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.45}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
            formatter={(value, name) => [`${value}%`, name]}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
