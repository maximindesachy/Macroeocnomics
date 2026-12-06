import React from 'react';
import {
  ResponsiveContainer, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';

export default function DynamicsChart({ data, config }) {
  if (!data || data.length < 2) return null;
  const hasB = Boolean(config.bName);

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
          <XAxis dataKey="step" tick={{ fill: '#64748b', fontSize: 10 }} stroke="#334155" />
          <YAxis yAxisId="y" tick={{ fill: config.aColor, fontSize: 10 }} stroke="#334155"
            domain={[`dataMin - ${config.aPad}`, `dataMax + ${config.aPad}`]} />
          {hasB && (
            <YAxis yAxisId="s" orientation="right" tick={{ fill: config.bColor, fontSize: 10 }} stroke="#334155"
              domain={[`dataMin - ${config.bPad}`, `dataMax + ${config.bPad}`]} />
          )}
          <Tooltip
            contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#94a3b8' }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line yAxisId="y" type="monotone" dataKey="a" name={config.aName} stroke={config.aColor} strokeWidth={2} dot={false} isAnimationActive={false} />
          {hasB && (
            <Line yAxisId="s" type="monotone" dataKey="b" name={config.bName} stroke={config.bColor} strokeWidth={2} dot={false} isAnimationActive={false} />
          )}
        </LineChart>
      </ResponsiveContainer>
      <p className="mt-1 text-center text-[11px] text-slate-500">{config.caption}</p>
    </div>
  );
}
