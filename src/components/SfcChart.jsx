import React from 'react';
import { SFC_DEFAULTS, sfcSolve } from '../models/sfc.js';

const W = 580, H = 430, L = 60, R = 20, B = 46;
const TOP_T = 24, TOP_B = 232;
const BOT_T = 262, BOT_B = 396;

export default function SfcChart({ params, solve }) {
  const ghost = sfcSolve({ ...SFC_DEFAULTS });

  const bVals = solve.path.flatMap((d) => [d.bp, d.bg, d.bm]).concat([0]);
  const bMax = Math.max(8, ...bVals) * 1.15;
  const bMin = Math.min(-8, ...bVals) * 1.15;
  const yVals = [...solve.path.map((d) => d.Y), ...ghost.path.map((d) => d.Y)];
  const yMin = Math.min(88, ...yVals) * 0.985;
  const yMax = Math.max(104, ...yVals) * 1.01;

  const x = (t) => L + (t / solve.T) * (W - L - R);
  const barW = (W - L - R) / (solve.T + 1) - 4;
  const yB = (v) => TOP_B - ((v - bMin) / (bMax - bMin)) * (TOP_B - TOP_T);
  const yY = (v) => BOT_B - ((v - yMin) / (yMax - yMin)) * (BOT_B - BOT_T);

  const bTicks = [-6, -4, -2, 0, 2, 4, 6].filter((v) => v > bMin && v < bMax);
  const yTicks = [90, 95, 100, 105, 110, 115, 120].filter((v) => v > yMin && v < yMax);
  const last = solve.path[solve.T];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="sfc-clip-top"><rect x={L} y={TOP_T} width={W - L - R} height={TOP_B - TOP_T} /></clipPath>
        <clipPath id="sfc-clip-bot"><rect x={L} y={BOT_T} width={W - L - R} height={BOT_B - BOT_T} /></clipPath>
      </defs>

      {solve.path.map((d) => (
        <g key={`x${d.step}`}>
          <line x1={x(d.step)} y1={TOP_T} x2={x(d.step)} y2={BOT_B} stroke="#1e293b" strokeWidth="1" />
          {d.step % 3 === 0 && (
            <text x={x(d.step)} y={BOT_B + 15} fill="#64748b" fontSize="10.5" textAnchor="middle">{d.step}</text>
          )}
        </g>
      ))}

      {bTicks.map((v) => (
        <g key={`b${v}`}>
          <line x1={L} y1={yB(v)} x2={W - R} y2={yB(v)} stroke={v === 0 ? '#475569' : '#1e293b'} strokeWidth={v === 0 ? 1.5 : 1} />
          <text x={L - 8} y={yB(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v}</text>
        </g>
      ))}
      {yTicks.map((v) => (
        <g key={`y${v}`}>
          <line x1={L} y1={yY(v)} x2={W - R} y2={yY(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={yY(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v}</text>
        </g>
      ))}

      <text x={14} y={(TOP_T + TOP_B) / 2} fill="#94a3b8" fontSize="11.5" textAnchor="middle" transform={`rotate(-90 14 ${(TOP_T + TOP_B) / 2})`} fontStyle="italic">Solde (% du PIB)</text>
      <text x={14} y={(BOT_T + BOT_B) / 2} fill="#94a3b8" fontSize="11.5" textAnchor="middle" transform={`rotate(-90 14 ${(BOT_T + BOT_B) / 2})`} fontStyle="italic">PIB Y (indice 100)</text>
      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Périodes</text>

      <text x={L + 4} y={TOP_T - 8} fill="#94a3b8" fontSize="11" fontWeight="600">Trois soldes financiers (en % du PIB) — leur somme est identiquement nulle</text>

      <g clipPath="url(#sfc-clip-top)">
        {solve.path.map((d) => {
          const x0 = x(d.step) - barW / 2;
          const segs = [
            { v: d.bp, c: '#34d399' },
            { v: d.bg, c: '#fbbf24' },
            { v: d.bm, c: '#f87171' },
          ];
          let pos = 0, neg = 0;
          return (
            <g key={`b${d.step}`}>
              {segs.map((sg, i) => {
                const y0 = yB(sg.v >= 0 ? pos : neg);
                if (sg.v >= 0) pos += sg.v; else neg += sg.v;
                const y1 = yB(sg.v >= 0 ? pos : neg);
                return Math.abs(sg.v) > 0.02 ? (
                  <rect key={i} x={x0} y={Math.min(y0, y1)} width={barW} height={Math.max(0.5, Math.abs(y0 - y1))} fill={sg.c} opacity="0.85" rx="1" />
                ) : null;
              })}
            </g>
          );
        })}
        <text x={x(solve.T) + 4} y={yB(last.bp) + 4} fill="#34d399" fontSize="10" fontWeight="700">{last.bp >= 0 ? `+${last.bp.toFixed(1)}` : last.bp.toFixed(1)}</text>
        <text x={x(solve.T) + 4} y={yB(last.bg) + 4} fill="#fbbf24" fontSize="10" fontWeight="700">{last.bg >= 0 ? `+${last.bg.toFixed(1)}` : last.bg.toFixed(1)}</text>
        <text x={x(solve.T) + 4} y={yB(last.bm) + 4} fill="#f87171" fontSize="10" fontWeight="700">{last.bm >= 0 ? `+${last.bm.toFixed(1)}` : last.bm.toFixed(1)}</text>
      </g>

      <g clipPath="url(#sfc-clip-bot)">
        <polyline
          points={ghost.path.map((d) => `${x(d.step).toFixed(1)},${yY(d.Y).toFixed(1)}`).join(' ')}
          fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5"
        />
        <polyline
          points={solve.path.map((d) => `${x(d.step).toFixed(1)},${yY(d.Y).toFixed(1)}`).join(' ')}
          fill="none" stroke="#fbbf24" strokeWidth="2.5"
        />
        <circle cx={x(solve.T)} cy={yY(last.Y)} r="4.5" fill="#fbbf24" />
        <text x={x(solve.T) - 6} y={yY(last.Y) - 8} fill="#fbbf24" fontSize="11.5" fontWeight="700" textAnchor="end">
          {`Y ${last.Y}`}
        </text>
        <text x={x(solve.T) + 6} y={yY(last.Y) + 4} fill="#94a3b8" fontSize="10">
          {last.Y < 99 ? 'le revenu se contracte' : last.Y > 101 ? 'le revenu monte' : 'revenu stable'}
        </text>
      </g>

      <g fontSize="10.5" transform={`translate(${L + 6} ${BOT_T - 6})`}>
        <rect x="0" y="-9" width="10" height="10" fill="#34d399" opacity="0.85" rx="1" />
        <text x="14" y="0" fill="#94a3b8">Privé (S − I)</text>
        <rect x="104" y="-9" width="10" height="10" fill="#fbbf24" opacity="0.85" rx="1" />
        <text x="118" y="0" fill="#94a3b8">Public (T − G)</text>
        <rect x="216" y="-9" width="10" height="10" fill="#f87171" opacity="0.85" rx="1" />
        <text x="230" y="0" fill="#94a3b8">Reste du monde (M − X)</text>
      </g>
    </svg>
  );
}
