import React from 'react';
import { DOMAR_DEFAULTS, domarSolve } from '../lib/domar.js';

const W = 580, H = 430, L = 60, R = 20, T = 20, B = 46;

export default function DomarChart({ params, solve }) {
  const ghost = domarSolve({ ...DOMAR_DEFAULTS });

  const yMax = Math.max(...solve.path.map((d) => Math.max(d.capacite, d.demande)), ...ghost.path.map((d) => d.capacite)) * 1.05;
  const yMin = 80;
  const x = (t) => L + (t / solve.T) * (W - L - R);
  const y = (v) => T + ((yMax - v) / (yMax - yMin)) * (H - T - B);

  const pts = (key, path) => path.map((d) => `${x(d.step).toFixed(1)},${y(d[key]).toFixed(1)}`).join(' ');
  const last = solve.path[solve.T];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="domar-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {[0, 5, 10, 15, 20].map((t) => (
        <g key={t}>
          <line x1={x(t)} y1={T} x2={x(t)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(t)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">t={t}</text>
        </g>
      ))}
      {[100, 125, 150, 175, 200].filter((v) => v < yMax).map((v) => (
        <g key={v}>
          <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v}</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Temps (périodes)</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">PIB (base 100)</text>

      <g clipPath="url(#domar-clip)">
        <polyline points={pts('capacite', ghost.path)} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />

        <polyline points={pts('capacite', solve.path)} fill="none" stroke="#34d399" strokeWidth="2.5" />
        <text x={x(solve.T) - 52} y={y(last.capacite) - 8} fill="#34d399" fontSize="12.5" fontWeight="700">
          {`Capacité (s·σ = ${(solve.gC * 100).toFixed(1)} %/an)`}
        </text>

        <polyline points={pts('demande', solve.path)} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
        <text x={x(solve.T) - 52} y={y(last.demande) + 16} fill="#38bdf8" fontSize="12.5" fontWeight="700">
          {`Demande (${(solve.gd * 100).toFixed(1)} %/an)`}
        </text>
      </g>
    </svg>
  );
}
