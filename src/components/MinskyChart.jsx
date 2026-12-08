import React from 'react';
import { MINSKY_DEFAULTS, minskySolve } from '../models/minsky.js';

const W = 580, H = 430, L = 60, R = 48, T = 26, B = 46;

export default function MinskyChart({ params, solve }) {
  const ghost = minskySolve({ ...MINSKY_DEFAULTS });

  const pVals = [...solve.path.map((d) => d.P), ...ghost.path.map((d) => d.P)];
  const lVals = [...solve.path.map((d) => d.L), ...ghost.path.map((d) => d.L)];
  const gVals = solve.path.map((d) => d.g);
  const pMin = Math.min(60, ...pVals), pMax = Math.max(130, ...pVals) * 1.05;
  const lMax = Math.max(120, ...lVals) * 1.08;
  const gMin = Math.min(-4, ...gVals), gMax = Math.max(4, ...gVals);

  const x = (t) => L + (t / solve.T) * (W - L - R);
  const yL = (v) => T + ((lMax - v) / (lMax - 40)) * (H - T - B);
  const yR = (v) => T + ((gMax - v) / (gMax - gMin)) * (H - T - B);

  const line = (path, key, yf) => path.map((d) => `${x(d.step).toFixed(1)},${yf(d[key]).toFixed(1)}`).join(' ');
  const firstPonzi = solve.path.findIndex((d) => d.regime === 'ponzi');
  const firstSpec = solve.path.findIndex((d) => d.regime === 'speculatif');
  const crashEnd = solve.crashT !== null ? solve.crashT : solve.T;

  const gridP = [60, 80, 100, 120, 140, 160, 180, 200].filter((v) => v > 40 && v < lMax);
  const gridG = [-4, -2, 0, 2, 4].filter((v) => v > gMin && v < gMax);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="minsky-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {gridP.map((v) => (
        <g key={`p${v}`}>
          <line x1={L} y1={yL(v)} x2={W - R} y2={yL(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={yL(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v}</text>
        </g>
      ))}
      {gridG.map((v) => (
        <g key={`g${v}`}>
          <line x1={L} y1={yR(v)} x2={W - R} y2={yR(v)} stroke={v === 0 ? '#334155' : '#1e293b'} strokeWidth="1" />
          <text x={W - R + 6} y={yR(v) + 4} fill="#475569" fontSize="10.5">{v}</text>
        </g>
      ))}
      {[0, 5, 10, 15, 20, 25, 30].map((t) => (
        <g key={`t${t}`}>
          <line x1={x(t)} y1={T} x2={x(t)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(t)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{t}</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Périodes</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">P (indice) · L (%)</text>
      <text x={W - R + 6} y={T + 10} fill="#34d399" fontSize="10.5" fontStyle="italic">g (%)</text>

      <g clipPath="url(#minsky-clip)">
        {(firstSpec !== -1) && (
          <>
            <rect x={x(firstSpec)} y={T} width={Math.max(0, x(crashEnd) - x(firstSpec))} height={H - T - B} fill="#f87171" opacity="0.06" />
            <text x={x(firstSpec) + 4} y={T + 12} fill="#f87171" fontSize="10" fontWeight="600">spéculatif → Ponzi</text>
          </>
        )}

        <polyline points={line(ghost.path, 'P', yL)} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />

        {solve.crashT !== null && (
          <>
            <line x1={x(solve.crashT)} y1={T} x2={x(solve.crashT)} y2={H - B} stroke="#f87171" strokeWidth="1.5" strokeDasharray="6 4" />
            <text x={x(solve.crashT) - 6} y={H - B - 8} fill="#f87171" fontSize="11" fontWeight="700" textAnchor="end">Moment Minsky</text>
          </>
        )}

        <polyline points={line(solve.path, 'L', yL)} fill="none" stroke="#fbbf24" strokeWidth="2" />
        <polyline points={line(solve.path, 'P', yL)} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
        <polyline points={line(solve.path, 'g', yR)} fill="none" stroke="#34d399" strokeWidth="1.8" />

        <circle cx={x(solve.T)} cy={yL(solve.P)} r="4.5" fill="#38bdf8" />
        <circle cx={x(solve.T)} cy={yL(solve.L)} r="4.5" fill="#fbbf24" />
        <circle cx={x(solve.T)} cy={yR(solve.g)} r="4" fill="#34d399" />

        <text x={x(solve.T) + 6} y={yL(solve.P) - 6} fill="#38bdf8" fontSize="11" fontWeight="700">P {Math.round(solve.P)}</text>
        <text x={x(solve.T) + 6} y={yL(solve.L) + 12} fill="#fbbf24" fontSize="11" fontWeight="700">L {Math.round(solve.L)} %</text>
      </g>

      <g fontSize="10.5">
        <line x1={L + 6} y1={T - 12} x2={L + 26} y2={T - 12} stroke="#38bdf8" strokeWidth="2.5" />
        <text x={L + 30} y={T - 8} fill="#94a3b8">Prix des actifs P</text>
        <line x1={L + 140} y1={T - 12} x2={L + 160} y2={T - 12} stroke="#fbbf24" strokeWidth="2.5" />
        <text x={L + 164} y={T - 8} fill="#94a3b8">Levier privé L</text>
        <line x1={L + 262} y1={T - 12} x2={L + 282} y2={T - 12} stroke="#34d399" strokeWidth="2.5" />
        <text x={L + 286} y={T - 8} fill="#94a3b8">Croissance g (axe droit)</text>
      </g>
    </svg>
  );
}
