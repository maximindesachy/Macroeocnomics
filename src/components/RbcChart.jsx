import React from 'react';
import { rbcSolve } from '../models/rbc.js';

const W = 580, H = 430, L = 60, R = 20, T = 30, B = 46;

const SERIES = [
  { key: 'y', name: 'PIB Y', color: '#38bdf8', width: 2.8 },
  { key: 'c', name: 'Consommation C', color: '#34d399', width: 2 },
  { key: 'i', name: 'Investissement I', color: '#fbbf24', width: 2 },
  { key: 'n', name: 'Heures N', color: '#f87171', width: 2 },
];

export default function RbcChart({ params, solve }) {
  const vals = solve.path.flatMap((d) => [d.y, d.c, d.i, d.n]).concat([0]);
  const lim = Math.max(1.2, ...vals.map((v) => Math.abs(v))) * 1.15;

  const x = (t) => L + (t / solve.T) * (W - L - R);
  const y = (v) => T + ((lim - v) / (2 * lim)) * (H - T - B);

  const line = (key) => solve.path.map((d) => `${x(d.step).toFixed(1)},${y(d[key]).toFixed(1)}`).join(' ');
  const last = solve.path[solve.T];
  const yTicks = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].filter((v) => v > -lim && v < lim);
  const xTicks = [0, 5, 10, 15, 20, 25].filter((t) => t <= solve.T);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="rbc-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {xTicks.map((t) => (
        <g key={`x${t}`}>
          <line x1={x(t)} y1={T} x2={x(t)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(t)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{t}</text>
        </g>
      ))}
      {yTicks.map((v) => (
        <g key={`y${v}`}>
          <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke={v === 0 ? '#475569' : '#1e293b'} strokeWidth={v === 0 ? 1.5 : 1} />
          <text x={L - 8} y={y(v) + 4} fill={v === 0 ? '#94a3b8' : '#64748b'} fontSize="10.5" textAnchor="end">{v}</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Trimestres</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Écart à l'état stationnaire (%)</text>

      <g clipPath="url(#rbc-clip)">
        {SERIES.map((s) => (
          <polyline key={s.key} points={line(s.key)} fill="none" stroke={s.color} strokeWidth={s.width} opacity={solve.monet ? 0.35 : 1} />
        ))}
        {SERIES.map((s) => {
          const v = last[s.key];
          return Math.abs(v) < 0.005 ? null : (
            <g key={`p${s.key}`}>
              <circle cx={x(solve.T)} cy={y(v)} r="3.5" fill={s.color} />
            </g>
          );
        })}
        {!solve.monet && (
          <text
            x={x(solve.peakT)} y={y(solve.yMax) - 8}
            fill="#38bdf8" fontSize="11.5" fontWeight="700"
            textAnchor={solve.peakT > solve.T * 0.7 ? 'end' : 'start'}
          >
            {`Y ${solve.yMax >= 0 ? '+' : '−'}${Math.abs(solve.yMax).toFixed(1).replace('.', ',')} %`}
          </text>
        )}
        {solve.monet && (
          <text x={W / 2} y={T + (H - T - B) / 2} fill="#94a3b8" fontSize="14" fontWeight="700" textAnchor="middle" fontStyle="italic">
            Super-neutralité : toutes les variables réelles restent à 0 %
          </text>
        )}
      </g>

      <g fontSize="10.5" transform={`translate(${L + 6} ${T - 12})`}>
        {SERIES.map((s, i) => (
          <g key={`l${s.key}`} transform={`translate(${i * 128} 0)`}>
            <line x1="0" y1="-4" x2="16" y2="-4" stroke={s.color} strokeWidth={s.width} />
            <text x="20" y="0" fill="#94a3b8">{s.name}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}
