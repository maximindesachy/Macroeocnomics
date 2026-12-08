import React from 'react';
import { bgSolve } from '../models/barroGordon.js';

const W = 580, H = 430, L = 60, R = 20, T = 24, B = 46;
const ALPHA = 0.5;
const U_MIN = 3.5, U_MAX = 10.5;

export default function BarroGordonChart({ params, solve }) {
  const { piDiscr, piRogoff, uN, b } = solve;

  const piHi = Math.max(1.6, piDiscr * 1.7, piRogoff * 1.7);
  const piLo = -0.6;
  const x = (u) => L + ((u - U_MIN) / (U_MAX - U_MIN)) * (W - L - R);
  const y = (pi) => T + ((piHi - pi) / (piHi - piLo)) * (H - T - B);

  const pcLine = (pe) => {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = U_MIN + (i / 40) * (U_MAX - U_MIN);
      const pi = pe + (uN - u) / ALPHA;
      if (pi >= piLo && pi <= piHi) pts.push(`${x(u).toFixed(1)},${y(pi).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  // Ellipses d'iso-perte centrées en (k·u_n, 0) : ½π² + (b/2)(u−ku_n)² = L
  const cibleU = params.k * uN;
  const ellipses = [0.6, 1.6, 3.2].map((Lv) => {
    const pts = [];
    for (let a = 0; a <= 64; a++) {
      const ang = (a / 64) * 2 * Math.PI;
      const du = Math.sqrt(Lv / b) * Math.cos(ang);
      const pi = Math.sqrt(2 * Lv) * Math.sin(ang);
      const u = cibleU + du;
      if (u >= U_MIN && u <= U_MAX && pi >= piLo && pi <= piHi) pts.push(`${x(u).toFixed(1)},${y(pi).toFixed(1)}`);
    }
    return pts.join(' ');
  });

  const points = [
    { u: uN, pi: 0, label: 'A — Engagement (π = 0)', color: '#34d399', actif: params.choc === null || params.choc === 'regle' },
    { u: uN, pi: piDiscr, label: 'B — Discrétion', color: '#fbbf24', actif: params.choc === 'discretion' },
    { u: uN, pi: piRogoff, label: 'C — Rogoff', color: '#a78bfa', actif: params.choc === 'rogoff' },
  ].filter((pt) => pt.pi <= piHi + 0.01);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="bg-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {[4, 5, 6, 7, 8, 9, 10].map((u) => (
        <g key={`x${u}`}>
          <line x1={x(u)} y1={T} x2={x(u)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(u)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{u} %</text>
        </g>
      ))}
      {Array.from({ length: 5 }, (_, i) => piLo + ((piHi - piLo) * i) / 4).map((v, i) => (
        <g key={`y${i}`}>
          <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v.toFixed(1)}</text>
        </g>
      ))}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Chômage u</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Inflation π</text>

      <g clipPath="url(#bg-clip)">
        {/* Ellipses d'iso-perte */}
        {ellipses.map((pts, i) => (
          <polyline key={i} points={pts} fill="none" stroke="#475569" strokeWidth="1.2" strokeDasharray="2 4" opacity="0.8" />
        ))}
        <circle cx={x(cibleU)} cy={y(0)} r="3.5" fill="#64748b" />
        <text x={x(cibleU)} y={y(0) + 16} fill="#64748b" fontSize="10" textAnchor="middle">Bliss (k·u_n)</text>

        {/* LRPC verticale */}
        <line x1={x(uN)} y1={T} x2={x(uN)} y2={H - B} stroke="#f87171" strokeWidth="2" strokeDasharray="6 4" />
        <text x={x(uN) + 6} y={H - B - 8} fill="#f87171" fontSize="11" fontWeight="600">u_n = {uN.toFixed(0)} %</text>

        {/* Phillips π^e = 0 */}
        <polyline points={pcLine(0)} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
        <text x={x(U_MIN + 0.5)} y={y((uN - U_MIN - 0.5) / ALPHA) + 14} fill="#38bdf8" fontSize="11.5" fontWeight="600">PC (π^e = 0)</text>

        {/* Phillips π^e = π_discr */}
        <polyline points={pcLine(piDiscr)} fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="8 4" />
        <text x={x(U_MIN + 0.5)} y={y(piDiscr + (uN - U_MIN - 0.5) / ALPHA) + 14} fill="#fbbf24" fontSize="11.5" fontWeight="600">PC (π^e = π_discr)</text>

        {/* Points d'équilibre */}
        {points.map((pt, i) => (
          <g key={i}>
            <circle cx={x(pt.u)} cy={y(pt.pi)} r={pt.actif ? 6 : 4.5} fill={pt.color} opacity={pt.actif ? 1 : 0.75} />
            <text
              x={pt.actif ? x(pt.u) - 10 : x(pt.u) + 9}
              y={y(pt.pi) + (pt.pi < 0.3 ? -10 : 4)}
              fill={pt.color}
              fontSize={pt.actif ? 11.5 : 10.5}
              fontWeight={pt.actif ? 700 : 500}
              textAnchor={pt.actif ? 'end' : 'start'}
            >
              {pt.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}
