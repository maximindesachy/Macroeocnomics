import React from 'react';
import { olgSolve } from '../models/olg.js';

const W = 580, H = 430, L = 60, R = 20, T = 24, B = 46;

export default function OlgChart({ params, solve }) {
  const { kStar, kOr, inefficace, c, rStar, alpha } = solve;

  const kMax = 1.35 * Math.max(kStar, kOr, 0.5);
  const x = (k) => L + (k / kMax) * (W - L - R);
  const y = (k) => T + ((kMax - k) / kMax) * (H - T - B);

  // Courbe de transition k_{t+1} = c·k_t^α
  const curve = [];
  for (let i = 0; i <= 60; i++) {
    const k = (i / 60) * kMax;
    curve.push(`${x(k).toFixed(1)},${y(Math.min(c * Math.pow(k, alpha), kMax * 1.02)).toFixed(1)}`);
  }

  // Chemin de convergence (toile d'araignée) depuis k₀
  const spider = [];
  let k = kStar / 3;
  for (let s = 0; s < 6 && k < kMax; s++) {
    const kn = Math.min(c * Math.pow(k, alpha), kMax);
    spider.push(`${x(k).toFixed(1)},${y(k).toFixed(1)}`);
    spider.push(`${x(k).toFixed(1)},${y(kn).toFixed(1)}`);
    spider.push(`${x(kn).toFixed(1)},${y(kn).toFixed(1)}`);
    k = kn;
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="olg-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>

      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const v = f * kMax;
        return (
          <g key={f}>
            <line x1={x(v)} y1={T} x2={x(v)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
            <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
            <text x={x(v)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{v.toFixed(1)}</text>
            <text x={L - 8} y={y(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v.toFixed(1)}</text>
          </g>
        );
      })}

      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Capital k_t</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">{'Capital k(t+1)'}</text>

      <g clipPath="url(#olg-clip)">
        {/* Droite à 45° */}
        <line x1={x(0)} y1={y(0)} x2={x(kMax)} y2={y(kMax)} stroke="#64748b" strokeWidth="1.6" strokeDasharray="6 4" />
        <text x={x(kMax * 0.93)} y={y(kMax * 0.93) - 7} fill="#94a3b8" fontSize="11">45°</text>

        {/* Courbe de transition */}
        <polyline points={curve.join(' ')} fill="none" stroke="#38bdf8" strokeWidth="2.6" />
        <text x={x(kMax * 0.55)} y={y(c * Math.pow(kMax * 0.55, alpha)) - 9} fill="#38bdf8" fontSize="12.5" fontWeight="700">
          k{'{t+1}'} = c·k{'{t}'}{'^α'}  (c = {c.toFixed(2)})
        </text>

        {/* Toile d'araignée */}
        <polyline points={spider.join(' ')} fill="none" stroke="#34d399" strokeWidth="1.2" opacity="0.55" />

        {/* Règle d'Or */}
        <line x1={x(kOr)} y1={T} x2={x(kOr)} y2={H - B} stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="7 4" />
        <text x={x(kOr) + 5} y={T + 14} fill="#fbbf24" fontSize="11" fontWeight="600">Règle d'Or k_or = {kOr.toFixed(2)}</text>

        {/* État stationnaire */}
        <circle cx={x(kStar)} cy={y(kStar)} r="5.5" fill="#f8fafc" />
        <text x={x(kStar) + 9} y={y(kStar) - 8} fill="#f8fafc" fontSize="11.5" fontWeight="700">k* = {kStar.toFixed(2)}</text>

        {/* Badge d'inefficacité dynamique */}
        <rect x={L + 10} y={T + 10} width={302} height={40} rx="8" fill={inefficace ? 'rgba(244,63,94,0.12)' : 'rgba(52,211,153,0.10)'} stroke={inefficace ? '#f43f5e' : '#34d399'} strokeWidth="1.2" />
        <text x={L + 20} y={T + 27} fill={inefficace ? '#fda4af' : '#6ee7b7'} fontSize="11.5" fontWeight="700">
          {inefficace ? 'INEFFICIENCE DYNAMIQUE : k* > k_or' : 'EFFICACE DYNAMIQUEMENT : k* < k_or'}
        </text>
        <text x={L + 20} y={T + 42} fill="#cbd5e1" fontSize="10.5">
          {`r* = ${(rStar * 100).toFixed(1).replace('.', ',')} % ${inefficace ? '<' : '>'} n = ${(params.n * 100).toFixed(1).replace('.', ',')} %`}
        </text>
      </g>
    </svg>
  );
}
