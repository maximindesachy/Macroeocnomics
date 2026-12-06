import React from 'react';
import { PHILLIPS_DEFAULTS, phillipsSolve } from '../models/phillips.js';

const W = 580, H = 430, L = 60, R = 20, T = 20, B = 46;
const U_MAX = 14;

export default function PhillipsChart({ params, solve }) {
  const ghost = phillipsSolve({ ...PHILLIPS_DEFAULTS });

  const histPi = solve.history.map((h) => h.pi);
  const piMin = Math.min(-2, ...histPi, ghost.cur.pi) - 3;
  const piMax = Math.max(8, ...histPi, ghost.cur.pi) + 3;

  const x = (u) => L + (u / U_MAX) * (W - L - R);
  const y = (pi) => T + ((piMax - pi) / (piMax - piMin)) * (H - T - B);

  const pcPts = (fn) => {
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const u = (i / 60) * U_MAX;
      const v = fn(u);
      if (Number.isFinite(v)) pts.push(`${x(u).toFixed(1)},${y(v).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const cur = solve.cur;
  const vertical = !!solve.pcVertical;
  const originelle = params.regime === 'originelle';
  const ticksU = [0, 2, 4, 6, 8, 10, 12, 14];
  const midVals = [Math.round((piMin + piMax) / 4), Math.round((piMin + piMax) / 2), Math.round(3 * (piMin + piMax) / 4)]
    .filter((v) => v > piMin && v < piMax);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="ph-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {ticksU.map((u) => (
        <g key={`x${u}`}>
          <line x1={x(u)} y1={T} x2={x(u)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(u)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{u} %</text>
        </g>
      ))}
      {midVals.map((v) => (
        <g key={`y${v}`}>
          <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v} %</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Chômage u</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Inflation π</text>

      <g clipPath="url(#ph-clip)">
        {!vertical && (
          <polyline points={pcPts(ghost.pcCurve)} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5" />
        )}

        <line x1={x(params.uN)} y1={T} x2={x(params.uN)} y2={H - B} stroke="#f87171" strokeWidth="2.5" />
        <text x={x(params.uN) + 5} y={T + 14} fill="#f87171" fontSize="12" fontWeight="700">
          {originelle ? 'u_n (référence)' : 'PCLT (u_n)'}
        </text>

        {vertical ? (
          <line x1={x(params.uN)} y1={T} x2={x(params.uN)} y2={H - B} stroke="#38bdf8" strokeWidth="3" />
        ) : (
          <>
            {!originelle && (
              <>
                <polyline points={pcPts(solve.pcImpact)} fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="6 4" />
                <text x={x(10.5)} y={y(solve.pcImpact(10.5)) - 6} fill="#fbbf24" fontSize="11.5" fontWeight="600">PC impact</text>
              </>
            )}
            <polyline points={pcPts(solve.pcCurve)} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            <text x={x(10.5)} y={y(solve.pcCurve(10.5)) + (originelle ? -8 : 16)} fill="#38bdf8" fontSize="13" fontWeight="700">
              {originelle ? 'PC stable' : `PC période ${params.t}`}
            </text>
          </>
        )}

        <circle cx={x(solve.uEff)} cy={y(cur.pi)} r="6" fill="#f8fafc" />
        <text x={x(solve.uEff) + 9} y={y(cur.pi) - 8} fill="#f8fafc" fontSize="11.5" fontWeight="600">
          {`(${solve.uEff} % ; ${cur.pi.toFixed(1)} %)`}
        </text>

        {!vertical && (
          <>
            <circle cx={x(params.uN)} cy={y(cur.pi)} r="5" fill="none" stroke="#34d399" strokeWidth="2" strokeDasharray="3 2" />
            <text x={x(params.uN) + 8} y={y(cur.pi) + 16} fill="#34d399" fontSize="11" fontWeight="600">stabilisation</text>
          </>
        )}
      </g>
    </svg>
  );
}
