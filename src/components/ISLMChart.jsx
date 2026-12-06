import React from 'react';
import { ISLM_DEFAULTS, islmSolve } from '../models/islm.js';

const W = 580, H = 430, L = 60, R = 20, T = 20, B = 46;
const Y_MIN = 1000, Y_MAX = 3000, R_MIN = 0, R_MAX = 14;

const x = (Y) => L + ((Y - Y_MIN) / (Y_MAX - Y_MIN)) * (W - L - R);
const y = (r) => T + ((R_MAX - r) / (R_MAX - R_MIN)) * (H - T - B);

function sample(fn, yMin, yMax) {
  const pts = [];
  const n = 80;
  for (let i = 0; i <= n; i++) {
    const Y = Y_MIN + (i / n) * (Y_MAX - Y_MIN);
    const r = fn(Y);
    if (Number.isFinite(r) && r > yMin && r < yMax) pts.push(`${x(Y).toFixed(1)},${y(r).toFixed(1)}`);
  }
  return pts.join(' ');
}

function Curve({ fn, color, dashed, label, labelColor }) {
  const pts = sample(fn, -5, 19);
  if (!pts) return null;
  const last = pts.split(' ').pop().split(',').map(Number);
  return (
    <g>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={dashed ? 1.5 : 2.5}
        strokeDasharray={dashed ? '5 5' : undefined} opacity={dashed ? 0.5 : 1} />
      {label && (
        <text x={Math.min(last[0] + 6, W - R - 28)} y={last[1] + 4} fill={labelColor || color}
          fontSize="13" fontWeight="700">{label}</text>
      )}
    </g>
  );
}

function EqPoint({ Y, r, color, dashed, label }) {
  return (
    <g>
      <line x1={x(Y)} y1={y(r)} x2={x(Y)} y2={y(R_MIN)} stroke={color} strokeWidth="1" strokeDasharray="3 4" opacity="0.5" />
      <line x1={L} y1={y(r)} x2={x(Y)} y2={y(r)} stroke={color} strokeWidth="1" strokeDasharray="3 4" opacity="0.5" />
      <circle cx={x(Y)} cy={y(r)} r="6" fill={color} opacity={dashed ? 0.25 : 1} />
      <circle cx={x(Y)} cy={y(r)} r="6" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray={dashed ? '2 2' : undefined} />
      <text x={x(Y) + 9} y={y(r) - 8} fill={color} fontSize="11.5" fontWeight="600">{label}</text>
    </g>
  );
}

export default function ISLMChart({ params, solve }) {
  const ghost = islmSolve({ ...ISLM_DEFAULTS });
  const isCur = (Y) => solve.isR(Y, solve.S);
  const lmCur = (Y) => (params.regime === 'fixe')
    ? (params.k * Y - solve.Meff) / params.h
    : solve.lmR(Y);

  const ticksR = [0, 2, 4, 6, 8, 10, 12, 14];
  const ticksY = [1000, 1500, 2000, 2500, 3000];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="islm-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {ticksR.map((r) => (
        <g key={r}>
          <line x1={L} y1={y(r)} x2={W - R} y2={y(r)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(r) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{r}</text>
        </g>
      ))}
      {ticksY.map((Y) => (
        <g key={Y}>
          <line x1={x(Y)} y1={T} x2={x(Y)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(Y)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{Y}</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Revenu Y</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Taux d'intérêt r (%)</text>

      <g clipPath="url(#islm-clip)">
        <Curve fn={(Y) => ghost.isR(Y, 0)} color="#475569" dashed label="" />
        <Curve fn={ghost.lmR} color="#475569" dashed />
        {params.regime !== 'ferme' && <Curve fn={ghost.bpR} color="#475569" dashed />}

        <Curve fn={isCur} color="#38bdf8" label="IS" />
        <Curve fn={lmCur} color="#fbbf24" label="LM" />
        {params.regime !== 'ferme' && <Curve fn={solve.bpR} color="#a78bfa" label="BP" />}

        <EqPoint Y={ghost.impact.Y} r={ghost.impact.r} color="#64748b" dashed label="éq. initial" />
        <EqPoint Y={solve.eq.Y} r={solve.eq.r} color="#f8fafc" label={`éq. (${Math.round(solve.eq.Y)} ; ${solve.eq.r.toFixed(1)} %)`} />
      </g>
    </svg>
  );
}
