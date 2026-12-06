import React from 'react';
import { TAYLOR_DEFAULTS, taylorSolve } from '../lib/taylor.js';

const W = 580, H = 430, L = 60, R = 20, T = 20, B = 46;
const PI_MIN = -2, PI_MAX = 10, I_MIN = -5, I_MAX = 15;

export default function TaylorChart({ params, solve }) {
  const ghost = taylorSolve({ ...TAYLOR_DEFAULTS });
  const x = (pi) => L + ((pi - PI_MIN) / (PI_MAX - PI_MIN)) * (W - L - R);
  const y = (i) => T + ((I_MAX - i) / (I_MAX - I_MIN)) * (H - T - B);

  const rulePts = (fn) => {
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const pi = PI_MIN + (i / 60) * (PI_MAX - PI_MIN);
      const v = fn(pi);
      if (v > I_MIN && v < I_MAX) pts.push(`${x(pi).toFixed(1)},${y(v).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const piZ = Math.min(PI_MAX, Math.max(PI_MIN, solve.piZLB));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="taylor-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {[-2, 0, 2, 4, 6, 8, 10].map((pi) => (
        <g key={`x${pi}`}>
          <line x1={x(pi)} y1={T} x2={x(pi)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(pi)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{pi} %</text>
        </g>
      ))}
      {[-4, 0, 4, 8, 12].map((i) => (
        <g key={`y${i}`}>
          <line x1={L} y1={y(i)} x2={W - R} y2={y(i)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(i) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{i} %</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Inflation π</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Taux directeur i</text>

      <g clipPath="url(#taylor-clip)">
        <polygon points={`${x(PI_MIN)},${y(I_MIN)} ${x(piZ)},${y(I_MIN)} ${x(piZ)},${T} ${x(PI_MIN)},${T}`}
          fill="#f87171" opacity="0.08" />
        <text x={x(-1.2)} y={T + 16} fill="#f87171" fontSize="11" fontWeight="600">zone ZLB</text>

        <polyline points={rulePts(ghost.rule)} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />

        <polyline points={rulePts(solve.rule)} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
        <text x={x(6.5)} y={y(solve.rule(6.5)) - 8} fill="#38bdf8" fontSize="13" fontWeight="700">Règle de Taylor</text>

        <line x1={L} y1={y(0)} x2={W - R} y2={y(0)} stroke="#fbbf24" strokeWidth="2" strokeDasharray="6 4" />
        <text x={x(8.2)} y={y(0) - 7} fill="#fbbf24" fontSize="12" fontWeight="700">ZLB (i = 0)</text>

        <line x1={x(piZ)} y1={T} x2={x(piZ)} y2={H - B} stroke="#f87171" strokeWidth="1.5" strokeDasharray="4 4" />
        <text x={x(piZ) + 5} y={H - B - 10} fill="#f87171" fontSize="11" fontWeight="600">
          {`π_ZLB = ${solve.piZLB.toFixed(1)} %`}
        </text>

        <circle cx={x(params.pi)} cy={y(solve.iEff)} r="6" fill="#f8fafc" />
        <text x={x(params.pi) + 9} y={y(solve.iEff) - 8} fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {`i = ${solve.iEff.toFixed(1)} % · r = ${solve.r.toFixed(1)} %`}
        </text>
      </g>
    </svg>
  );
}
