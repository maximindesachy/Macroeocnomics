import React from 'react';
import { AK_DEFAULTS, akSolve } from '../lib/akromer.js';

const W = 580, H = 430, L = 60, R = 20, T = 20, B = 46;

export default function AkChart({ params, solve }) {
  const ghost = akSolve({ ...AK_DEFAULTS });

  const yMax = Math.max(...solve.path.map((d) => d.y), ...ghost.path.map((d) => d.y)) * 1.05;
  const x = (t) => L + (t / solve.T) * (W - L - R);
  const y = (v) => T + ((yMax - v) / (yMax - 95)) * (H - T - B);

  const pts = (key, path) => path.map((d) => `${x(d.step).toFixed(1)},${y(d[key]).toFixed(1)}`).join(' ');
  const last = solve.path[solve.T];
  const lastRef = solve.path[solve.T].yRef;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="ak-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {[0, 10, 20, 30, 40].map((t) => (
        <g key={t}>
          <line x1={x(t)} y1={T} x2={x(t)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(t)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">t={t}</text>
        </g>
      ))}
      {[100, 150, 200, 300, 400, 600].filter((v) => v < yMax).map((v) => (
        <g key={v}>
          <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v}</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Temps (périodes)</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">PIB (base 100)</text>

      <g clipPath="url(#ak-clip)">
        <polyline points={pts('yRef', ghost.path)} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />

        <polyline points={pts('yRef', solve.path)} fill="none" stroke="#fbbf24" strokeWidth="2" />
        <text x={x(solve.T) - 60} y={y(Math.min(lastRef, yMax - 8)) - 8} fill="#fbbf24" fontSize="12.5" fontWeight="700">
          {`Référence (g = ${(solve.gRef * 100).toFixed(1)} %)`}
        </text>

        <polyline points={pts('y', solve.path)} fill="none" stroke="#34d399" strokeWidth="2.5" />
        <text x={x(solve.T) - 60} y={y(last.y) - 8} fill="#34d399" fontSize="12.5" fontWeight="700">
          {`Économie (g = ${(solve.g * 100).toFixed(1)} %)`}
        </text>
        <circle cx={x(solve.T)} cy={y(last.y)} r="5" fill="#34d399" />
      </g>
    </svg>
  );
}
