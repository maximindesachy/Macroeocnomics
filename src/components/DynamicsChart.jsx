import React from 'react';
import {
  ResponsiveContainer, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';

export default function DynamicsChart({ path, model, regime }) {
  if (!path || path.length < 2) return null;

  const isISLM = model === 'islm';
  const data = path.map((p) => ({
    step: `t${p.step}`,
    Y: Math.round(p.Y),
    second: isISLM ? +p.r.toFixed(2) : +p.P.toFixed(3),
  }));

  const secondName = isISLM ? 'Taux r (%)' : 'Prix P';
  const secondColor = isISLM ? '#fbbf24' : '#f87171';

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
          <XAxis dataKey="step" tick={{ fill: '#64748b', fontSize: 10 }} stroke="#334155" />
          <YAxis yAxisId="y" tick={{ fill: '#38bdf8', fontSize: 10 }} stroke="#334155" domain={['dataMin - 40', 'dataMax + 40']} />
          <YAxis yAxisId="s" orientation="right" tick={{ fill: secondColor, fontSize: 10 }} stroke="#334155" domain={['dataMin - 0.4', 'dataMax + 0.4']} />
          <Tooltip
            contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#94a3b8' }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line yAxisId="y" type="monotone" dataKey="Y" name="Revenu Y" stroke="#38bdf8" strokeWidth={2} dot={false} isAnimationActive={false} />
          <Line yAxisId="s" type="monotone" dataKey="second" name={secondName} stroke={secondColor} strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
      <p className="mt-1 text-center text-[11px] text-slate-500">
        Trajectoire d'ajustement par tâtonnement — {isISLM
          ? (regime === 'flottant' ? 'ajustement du change (l\u2019IS glisse) jusqu\u2019au retour de r \u00e0 r*' : 'ajustement de la masse mon\u00e9taire par la banque centrale jusqu\u2019au retour de r \u00e0 r*')
          : 'r\u00e9vision progressive des anticipations de prix Pe du court terme vers le moyen terme'}
      </p>
    </div>
  );
}
