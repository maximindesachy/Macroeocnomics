import React from 'react';
import { DORNBUSCH_DEFAULTS, dornbuschSolve } from '../models/dornbusch.js';

const W = 580, H = 430, L = 60, R = 48, T = 24, B = 46;

export default function DornbuschChart({ params, solve }) {
  const { path, eNew, dm } = solve;
  const ts = path.map((h) => h.step);
  const eVals = path.map((h) => h.e);
  const pVals = path.map((h) => h.p);
  const iVals = path.map((h) => h.i);

  const lo = Math.min(0, ...eVals, ...pVals, eNew);
  const hi = Math.max(0, ...eVals, ...pVals, eNew);
  const pad = (hi - lo) * 0.12 || 1;
  const yLo = lo - pad, yHi = hi + pad;
  const iLo = Math.min(...iVals) - 0.8, iHi = Math.max(...iVals) + 0.8;

  const x = (t) => L + (t / ts[ts.length - 1]) * (W - L - R);
  const yL = (v) => T + ((yHi - v) / (yHi - yLo)) * (H - T - B);
  const yR = (v) => T + ((iHi - v) / (iHi - iLo)) * (H - T - B);
  const poly = (vals, yf) => vals.map((v, i) => `${x(ts[i]).toFixed(1)},${yf(v).toFixed(1)}`).join(' ');

  const ePts = poly(eVals, yL);
  const pPts = poly(pVals, yL);
  const iPts = poly(iVals, yR);

  const yTicks = 5;
  const ticks = Array.from({ length: yTicks + 1 }, (_, i) => yLo + ((yHi - yLo) * i) / yTicks);
  const iTicks = Array.from({ length: yTicks + 1 }, (_, i) => iLo + ((iHi - iLo) * i) / yTicks);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="dorn-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {[0, 5, 10, 15, 20].map((t) => (
        <g key={`x${t}`}>
          <line x1={x(t)} y1={T} x2={x(t)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(t)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{t}</text>
        </g>
      ))}
      {ticks.map((v, i) => (
        <g key={`y${i}`}>
          <line x1={L} y1={yL(v)} x2={W - R} y2={yL(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={yL(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v.toFixed(0)}</text>
        </g>
      ))}
      {iTicks.map((v, i) => (
        <text key={`r${i}`} x={W - R + 8} y={yR(v) + 4} fill="#fb7185" fontSize="10" textAnchor="start" opacity="0.8">{v.toFixed(1)}</text>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Trimestres après le choc monétaire</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">e, p (écart %, axe gauche)</text>
      <text x={W - 8} y={H / 2} fill="#fb7185" fontSize="12" textAnchor="middle" transform={`rotate(90 ${W - 8} ${H / 2})`} fontStyle="italic">i (%)</text>

      <g clipPath="url(#dorn-clip)">
        {/* Nouvel équilibre de PPA */}
        <line x1={L} y1={yL(eNew)} x2={W - R} y2={yL(eNew)} stroke="#34d399" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x={W - R - 4} y={yL(eNew) - 6} fill="#34d399" fontSize="10.5" textAnchor="end">ē nouveau = {eNew.toFixed(0)}</text>

        {/* Taux de change : saut + convergence */}
        <polyline points={ePts} fill="none" stroke="#38bdf8" strokeWidth="2.8" />
        <text x={x(1)} y={yL(eVals[1]) - 9} fill="#38bdf8" fontSize="13" fontWeight="700">e — taux de change</text>

        {/* Prix rigides puis ajustement */}
        <polyline points={pPts} fill="none" stroke="#fbbf24" strokeWidth="2.4" />
        <text x={x(12)} y={yL(pVals[12]) + 16} fill="#fbbf24" fontSize="12" fontWeight="600">p — prix</text>

        {/* Taux d'intérêt (PTINC), axe droit */}
        <polyline points={iPts} fill="none" stroke="#fb7185" strokeWidth="2" strokeDasharray="7 4" />
        <circle cx={x(0)} cy={yR(iVals[0])} r="4" fill="#fb7185" />
        <text x={x(0) + 6} y={yR(iVals[0]) - 7} fill="#fb7185" fontSize="11.5" fontWeight="600">i — PTINC</text>

        {/* Saut initial */}
        {dm !== 0 && (
          <>
            <circle cx={x(0)} cy={yL(eVals[0])} r="5" fill="#f8fafc" />
            <line x1={x(0)} y1={yL(eVals[0])} x2={x(0)} y2={yL(eNew)} stroke="#f8fafc" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
            <text x={x(0) + 8} y={yL(eVals[0]) + 3} fill="#f8fafc" fontSize="11" fontWeight="700">
              {`e(0) = ${eVals[0].toFixed(1)} (surtout au-delà de ē : surréaction)`}
            </text>
          </>
        )}
        {dm === 0 && <text x={W / 2} y={T + 18} fill="#64748b" fontSize="12" textAnchor="middle" fontStyle="italic">Situation initiale — déclenchez un choc monétaire permanent</text>}
      </g>
    </svg>
  );
}
