import React from 'react';
import { MICRO_DEFAULTS, microSolve } from '../models/microFondations.js';

const W = 580, H = 430, L = 60, R = 20, T = 24, B = 46;

function FisherChart({ params, solve }) {
  const { c1s, c2s, pv, contraint } = solve;
  const base = microSolve({ ...MICRO_DEFAULTS, r: params.r, contrainte: params.contrainte });

  const m = Math.max(params.y1, params.y2, c1s, c2s) * 1.6;
  const x = (v) => L + (v / m) * (W - L - R);
  const y = (v) => T + ((m - v) / m) * (H - T - B);

  // Droite de budget : C2 = (1+r)(Y1 − C1) + Y2
  const budget = (y1, y2, r) => {
    const c1A = 0, c2A = (1 + r) * y1 + y2;
    const c1B = y1 + y2 / (1 + r), c2B = 0;
    return `${x(Math.min(c1A, m)).toFixed(1)},${y(Math.min(c2A, m)).toFixed(1)} ${x(Math.min(c1B, m)).toFixed(1)},${y(Math.min(c2B, m)).toFixed(1)}`;
  };
  const courbeU = (K) => {
    const pts = [];
    for (let i = 1; i <= 60; i++) {
      const c1 = (i / 60) * m;
      const c2 = K / c1;
      if (c2 > 0 && c2 <= m) pts.push(`${x(c1).toFixed(1)},${y(c2).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="micro-fisher-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line x1={x(f * m)} y1={T} x2={x(f * m)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <line x1={L} y1={y(f * m)} x2={W - R} y2={y(f * m)} stroke="#1e293b" strokeWidth="1" />
          <text x={x(f * m)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{(f * m).toFixed(0)}</text>
          <text x={L - 8} y={y(f * m) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{(f * m).toFixed(0)}</text>
        </g>
      ))}
      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Consommation présente C1</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Consommation future C2</text>

      <g clipPath="url(#micro-fisher-clip)">
        {/* Budget initial fantôme */}
        <polyline points={budget(MICRO_DEFAULTS.y1, MICRO_DEFAULTS.y2, params.r)} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.55" />

        {/* Courbes d'indifférence (Cobb-Douglas ½, ½) : C2 = K/C1 */}
        <polyline points={courbeU(base.c1s * base.c2s)} fill="none" stroke="#475569" strokeWidth="1.2" strokeDasharray="2 4" opacity="0.7" />
        <polyline points={courbeU(c1s * c2s)} fill="none" stroke="#34d399" strokeWidth="1.6" opacity="0.85" />
        <text x={x(c1s * 1.45)} y={y((c1s * c2s) / (c1s * 1.45)) - 6} fill="#34d399" fontSize="10.5">U*</text>

        {/* Contrainte de liquidité */}
        {params.contrainte && (
          <>
            <line x1={x(params.y1)} y1={T} x2={x(params.y1)} y2={H - B} stroke="#fb7185" strokeWidth="1.8" strokeDasharray="6 4" />
            <text x={x(params.y1) + 6} y={T + 14} fill="#fb7185" fontSize="10.5">C1 ≤ Y1 = {params.y1.toFixed(0)}</text>
          </>
        )}

        {/* Budget courant */}
        <polyline points={budget(params.y1, params.y2, params.r)} fill="none" stroke="#38bdf8" strokeWidth="2.6" />
        <text x={x(m * 0.28)} y={y((1 + params.r) * params.y1 * 0.55 + params.y2 * 0.45) - 8} fill="#38bdf8" fontSize="11.5" fontWeight="600">
          Budget (pente −(1+r) = −{(1 + params.r).toFixed(2).replace('.', ',')})
        </text>

        {/* Dotation */}
        <circle cx={x(params.y1)} cy={y(params.y2)} r="5" fill="#f8fafc" />
        <text x={x(params.y1) + 8} y={y(params.y2) - 8} fill="#f8fafc" fontSize="11" fontWeight="600">Dotation ({params.y1.toFixed(0)}, {params.y2.toFixed(0)})</text>

        {/* Optimum */}
        <circle cx={x(c1s)} cy={y(c2s)} r="6" fill="#fbbf24" />
        <text x={x(c1s) + 9} y={y(c2s) + 15} fill="#fbbf24" fontSize="11.5" fontWeight="700">
          {`C1* = ${c1s.toFixed(1).replace('.', ',')}${contraint ? ' (contrainte serrée)' : ''}`}
        </text>

        {contraint && <circle cx={x(c1s)} cy={y(c2s)} r="10" fill="none" stroke="#fb7185" strokeWidth="1.5" />}
      </g>
    </svg>
  );
}

function TobinChart({ params, solve }) {
  const qMax = 2.6;
  const ikMax = Math.max(35, (solve.delta + solve.gamma * (qMax - 1)) * 100 + 8);
  const x = (q) => L + (q / qMax) * (W - L - R);
  const y = (ik) => T + ((ikMax - ik) / ikMax) * (H - T - B);
  const base = microSolve({ ...MICRO_DEFAULTS, mode: 'tobin' });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="micro-tobin-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>
      {[0, 0.5, 1, 1.5, 2, 2.5].map((q) => (
        <g key={q}>
          <line x1={x(q)} y1={T} x2={x(q)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(q)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{q.toFixed(1)}</text>
        </g>
      ))}
      {[0, 10, 20, 30].filter((v) => v <= ikMax).map((v) => (
        <g key={v}>
          <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v} %</text>
        </g>
      ))}
      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">q de Tobin (valeur boursière / coût de remplacement)</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Taux d'investissement I/K</text>

      <g clipPath="url(#micro-tobin-clip)">
        {/* Droite I/K = δ + γ(q−1) */}
        <polyline
          points={`${x(0)},${y((solve.delta - solve.gamma) * 100)} ${x(qMax)},${y((solve.delta + solve.gamma * (qMax - 1)) * 100)}`}
          fill="none" stroke="#38bdf8" strokeWidth="2.6"
        />
        <text x={x(1.55)} y={y((solve.delta + solve.gamma * 0.55) * 100) - 10} fill="#38bdf8" fontSize="11.5" fontWeight="600">
          I/K = δ + γ(q−1)
        </text>

        {/* Seuil q = 1 */}
        <line x1={x(1)} y1={T} x2={x(1)} y2={H - B} stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="6 4" />
        <text x={x(1) + 6} y={T + 14} fill="#fbbf24" fontSize="11" fontWeight="600">q = 1</text>

        {/* Simple remplacement du capital */}
        <line x1={L} y1={y(solve.ikSeuil)} x2={W - R} y2={y(solve.ikSeuil)} stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 4" />
        <text x={W - R - 4} y={y(solve.ikSeuil) - 6} fill="#94a3b8" fontSize="10" textAnchor="end">δ = {Math.round(solve.delta * 100)} % (remplacement)</text>

        {/* Point fantôme (q = 1) */}
        <circle cx={x(1)} cy={y(base.ik)} r="4" fill="none" stroke="#475569" strokeWidth="1.5" />

        {/* Point courant */}
        <circle cx={x(params.q)} cy={y(solve.ik)} r="6" fill="#f8fafc" />
        <text x={x(params.q) + (params.q > 1.7 ? -12 : 9)} y={y(solve.ik) - 10} fill="#f8fafc" fontSize="11.5" fontWeight="700" textAnchor={params.q > 1.7 ? 'end' : 'start'}>
          {`q = ${params.q.toFixed(2).replace('.', ',')} → I/K = ${solve.ik.toFixed(1).replace('.', ',')} %`}
        </text>

        {params.q > 1
          ? <text x={x(2.0)} y={H - B - 10} fill="#6ee7b7" fontSize="11" fontWeight="600" textAnchor="middle">q &gt; 1 : boom de l'investissement net</text>
          : <text x={x(0.75)} y={H - B - 10} fill="#fda4af" fontSize="11" fontWeight="600" textAnchor="middle">q &lt; 1 : désinvestissement</text>}
      </g>
    </svg>
  );
}

function BeveridgeChart({ params, solve }) {
  const uMax = 14, vMax = 6.5;
  const x = (u) => L + (u / uMax) * (W - L - R);
  const y = (v) => T + ((vMax - v) / vMax) * (H - T - B);
  const base = microSolve({ ...MICRO_DEFAULTS, mode: 'beveridge' });

  const curve = (s, u0) => {
    const pts = [];
    for (let i = 0; i <= 50; i++) {
      const u = u0 + (i / 50) * (uMax - u0);
      const v = s.beveridge(u);
      if (v <= vMax) pts.push(`${x(u).toFixed(1)},${y(v).toFixed(1)}`);
    }
    return pts.join(' ');
  };
  const line = (s) => `${x(0)},${y(0)} ${x(uMax)},${y(Math.min(s.theta * uMax, vMax))}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="micro-bev-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
      </defs>
      {[0, 2, 4, 6, 8, 10, 12, 14].map((u) => (
        <g key={u}>
          <line x1={x(u)} y1={T} x2={x(u)} y2={H - B} stroke="#1e293b" strokeWidth="1" />
          <text x={x(u)} y={H - B + 16} fill="#64748b" fontSize="10.5" textAnchor="middle">{u} %</text>
        </g>
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((v) => (
        <g key={v}>
          <line x1={L} y1={y(v)} x2={W - R} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={y(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v} %</text>
        </g>
      ))}
      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Taux de chômage u</text>
      <text x={14} y={H / 2} fill="#94a3b8" fontSize="12" textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`} fontStyle="italic">Emplois vacants v</text>

      <g clipPath="url(#micro-bev-clip)">
        {/* Beveridge fantôme (état initial) */}
        <polyline points={curve(base, 1)} fill="none" stroke="#475569" strokeWidth="1.6" strokeDasharray="5 5" opacity="0.6" />
        {/* Droite de création d'emplois */}
        <polyline points={line(solve)} fill="none" stroke="#fbbf24" strokeWidth="2.2" />
        <text x={x(9.5)} y={y(solve.theta * 9.5) - 8} fill="#fbbf24" fontSize="11.5" fontWeight="600">v = θ·u (création d'emplois)</text>
        {/* Beveridge courante */}
        <polyline points={curve(solve, 1)} fill="none" stroke="#38bdf8" strokeWidth="2.6" />
        <text x={x(3.2)} y={y(solve.beveridge(4.6)) - 10} fill="#38bdf8" fontSize="11.5" fontWeight="600">Beveridge</text>

        {/* Équilibre fantôme */}
        <circle cx={x(base.uStar)} cy={y(base.vStar)} r="4" fill="none" stroke="#475569" strokeWidth="1.5" />

        {/* Équilibre courant */}
        <circle cx={x(solve.uStar)} cy={y(solve.vStar)} r="6" fill="#f8fafc" />
        <text x={x(solve.uStar) + 9} y={y(solve.vStar) + 15} fill="#f8fafc" fontSize="11.5" fontWeight="700">
          {`u* = ${solve.uStar.toFixed(1).replace('.', ',')} %, v* = ${solve.vStar.toFixed(1).replace('.', ',')} %`}
        </text>

        {/* Zone de lecture conjoncture / structure */}
        <text x={W - R - 6} y={T + 16} fill="#64748b" fontSize="10.5" textAnchor="end" fontStyle="italic">
          u↑ v↓ : le long de la courbe (conjoncture) · u↑ v↑ : courbe déplacée (structure)
        </text>
      </g>
    </svg>
  );
}

export default function MicroChart({ params, solve }) {
  if (params.mode === 'tobin') return <TobinChart params={params} solve={solve} />;
  if (params.mode === 'beveridge') return <BeveridgeChart params={params} solve={solve} />;
  return <FisherChart params={params} solve={solve} />;
}
