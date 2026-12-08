import React from 'react';
import { hankSolve } from '../models/hank.js';

const W = 580, H = 430, L = 60, R = 48, T = 30, B = 46;

export default function HankChart({ params, solve }) {
  const cVals = solve.path.flatMap((d) => [d.c, d.cDir, d.cInd, 0]);
  const cLim = Math.max(1, ...cVals.map((v) => Math.abs(v))) * 1.2;
  const piVals = solve.path.map((d) => d.pi).concat([0]);
  const piLim = Math.max(0.5, ...piVals.map((v) => Math.abs(v))) * 1.3;

  const x = (t) => L + (t / solve.T) * (W - L - R);
  const yC = (v) => T + ((cLim - v) / (2 * cLim)) * (H - T - B);
  const yP = (v) => T + ((piLim - v) / (2 * piLim)) * (H - T - B);

  const line = (key, yf) => solve.path.map((d) => `${x(d.step).toFixed(1)},${yf(d[key]).toFixed(1)}`).join(' ');
  const last = solve.path[solve.T];
  const cTicks = [-3, -2, -1, 0, 1, 2, 3].filter((v) => v > -cLim && v < cLim);
  const xTicks = [0, 5, 10, 15, 20].filter((t) => t <= solve.T);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="hank-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {xTicks.map((t) => (
        <g key={`x${t}`}>
          <line x1={x(t)} y1={T} x2={x(t)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(t)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{t}</text>
        </g>
      ))}
      {cTicks.map((v) => (
        <g key={`y${v}`}>
          <line x1={L} y1={yC(v)} x2={W - R} y2={yC(v)} stroke={v === 0 ? '#475569' : '#1e293b'} strokeWidth={v === 0 ? 1.5 : 1} />
          <text x={L - 8} y={yC(v) + 4} fill={v === 0 ? '#94a3b8' : '#64748b'} fontSize="10.5" textAnchor="end">{v}</text>
        </g>
      ))}
      {[-0.5, 0, 0.5, 1].filter((v) => v > -piLim && v < piLim).map((v) => (
        <text key={`p${v}`} x={W - R + 6} y={yP(v) + 4} fill="#475569" fontSize="10.5">{v}</text>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Trimestres</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Consommation (écart, %)</text>
      <text x={W - R + 6} y={T + 10} fill="#f87171" fontSize="10.5" fontStyle="italic">π (%)</text>

      <g clipPath="url(#hank-clip)">
        <polyline points={line('pi', yP)} fill="none" stroke="#f87171" strokeWidth="1.5" opacity="0.7" />
        <polyline points={line('cDir', yC)} fill="none" stroke="#34d399" strokeWidth="1.8" strokeDasharray="6 3" />
        <polyline points={line('cInd', yC)} fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="6 3" />
        <polyline points={line('c', yC)} fill="none" stroke="#38bdf8" strokeWidth="2.8" />

        <circle cx={x(solve.T)} cy={yC(last.c)} r="4" fill="#38bdf8" />
        <circle cx={x(solve.T)} cy={yP(last.pi)} r="3.5" fill="#f87171" />
        <text
          x={x(solve.cPeakT)} y={yC(solve.cPeak) + (solve.cPeak >= 0 ? -8 : 14)}
          fill="#38bdf8" fontSize="11.5" fontWeight="700"
          textAnchor={solve.cPeakT > solve.T * 0.7 ? 'end' : 'start'}
        >
          {`C ${solve.cPeak >= 0 ? '+' : '−'}${Math.abs(solve.cPeak).toFixed(1).replace('.', ',')} %`}
        </text>
      </g>

      <g fontSize="10.5" transform={`translate(${L + 6} ${T - 12})`}>
        <line x1="0" y1="-4" x2="16" y2="-4" stroke="#38bdf8" strokeWidth="2.8" />
        <text x="20" y="0" fill="#94a3b8">C totale</text>
        <line x1="78" y1="-4" x2="94" y2="-4" stroke="#34d399" strokeWidth="1.8" strokeDasharray="6 3" />
        <text x="98" y="0" fill="#94a3b8">canal direct (1−λ)</text>
        <line x1="200" y1="-4" x2="216" y2="-4" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="6 3" />
        <text x="220" y="0" fill="#94a3b8">canal indirect (λ·m)</text>
        <line x1="322" y1="-4" x2="338" y2="-4" stroke="#f87171" strokeWidth="1.5" />
        <text x="342" y="0" fill="#94a3b8">π (axe droit)</text>
      </g>
    </svg>
  );
}
