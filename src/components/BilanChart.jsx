import React from 'react';
import { BILAN_DEFAULTS, bilanSolve } from '../models/bilan.js';

const W = 580, H = 430, L = 60, R = 20, B = 46;
const TOP_T = 24, TOP_B = 232;
const BOT_T = 262, BOT_B = 396;

export default function BilanChart({ params, solve }) {
  const ghost = bilanSolve({ ...BILAN_DEFAULTS });

  const sVals = [...solve.path.map((d) => d.S), ...ghost.path.map((d) => d.S)];
  const sMax = Math.max(18, ...sVals) * 1.12;
  const yVals = [...solve.path.map((d) => d.Y), ...ghost.path.map((d) => d.Y)];
  const yMin = Math.min(70, ...yVals) * 0.985;
  const yMax = Math.max(104, ...yVals) * 1.01;

  const x = (t) => L + (t / solve.T) * (W - L - R);
  const barW = (W - L - R) / (solve.T + 1) - 4;
  const yS = (v) => TOP_B - (v / sMax) * (TOP_B - TOP_T);
  const yY = (v) => BOT_B - ((v - yMin) / (yMax - yMin)) * (BOT_B - BOT_T);

  const gridS = [5, 10, 15, 20].filter((v) => v < sMax);
  const gridY = [75, 85, 95, 100].filter((v) => v > yMin && v < yMax);
  const minPt = solve.path.reduce((m, d) => (d.Y < m.Y ? d : m), solve.path[0]);
  const last = solve.path[solve.T];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-950/60">
      <defs>
        <clipPath id="bilan-clip-top"><rect x={L} y={TOP_T} width={W - L - R} height={TOP_B - TOP_T} /></clipPath>
        <clipPath id="bilan-clip-bot"><rect x={L} y={BOT_T} width={W - L - R} height={BOT_B - BOT_T} /></clipPath>
      </defs>

      {solve.path.map((d) => (
        <g key={`x${d.step}`}>
          <line x1={x(d.step)} y1={TOP_T} x2={x(d.step)} y2={BOT_B} stroke="#1e293b" strokeWidth="1" />
          {d.step % 3 === 0 && (
            <text x={x(d.step)} y={BOT_B + 15} fill="#64748b" fontSize="10.5" textAnchor="middle">{d.step}</text>
          )}
        </g>
      ))}

      {gridS.map((v) => (
        <g key={`s${v}`}>
          <line x1={L} y1={yS(v)} x2={W - R} y2={yS(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={yS(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v}</text>
        </g>
      ))}
      {gridY.map((v) => (
        <g key={`y${v}`}>
          <line x1={L} y1={yY(v)} x2={W - R} y2={yY(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={L - 8} y={yY(v) + 4} fill="#64748b" fontSize="10.5" textAnchor="end">{v}</text>
        </g>
      ))}

      <text x={14} y={(TOP_T + TOP_B) / 2} fill="#94a3b8" fontSize="11.5" textAnchor="middle" transform={`rotate(-90 14 ${(TOP_T + TOP_B) / 2})`} fontStyle="italic">% du PIB</text>
      <text x={14} y={(BOT_T + BOT_B) / 2} fill="#94a3b8" fontSize="11.5" textAnchor="middle" transform={`rotate(-90 14 ${(BOT_T + BOT_B) / 2})`} fontStyle="italic">PIB (indice 100)</text>
      <text x={W / 2} y={H - 6} fill="#94a3b8" fontSize="12" textAnchor="middle" fontStyle="italic">Années</text>

      <text x={L + 4} y={TOP_T - 8} fill="#94a3b8" fontSize="11" fontWeight="600">Affectation de l'épargne privée S : investissement + désendettement + déficit public absorbé</text>

      <g clipPath="url(#bilan-clip-top)">
        {solve.path.map((d) => {
          const x0 = x(d.step) - barW / 2;
          const segs = [
            { v: d.I, c: '#34d399' },
            { v: d.desend, c: '#f87171' },
            { v: d.deficit, c: '#60a5fa' },
          ];
          let acc = 0;
          return (
            <g key={`b${d.step}`}>
              {segs.map((sg, i) => {
                const y1 = yS(acc);
                acc += sg.v;
                const y2 = yS(acc);
                return sg.v > 0.05 ? (
                  <rect key={i} x={x0} y={y2} width={barW} height={Math.max(0, y1 - y2)} fill={sg.c} opacity="0.85" rx="1" />
                ) : null;
              })}
            </g>
          );
        })}
        <polyline
          points={solve.path.map((d) => `${x(d.step).toFixed(1)},${yS(d.S).toFixed(1)}`).join(' ')}
          fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="6 3"
        />
        <text x={x(0.2)} y={yS(solve.path[0].S) - 6} fill="#fbbf24" fontSize="10.5" fontWeight="700">S (épargne privée)</text>
      </g>

      <g clipPath="url(#bilan-clip-bot)">
        <polyline
          points={ghost.path.map((d) => `${x(d.step).toFixed(1)},${yY(d.Y).toFixed(1)}`).join(' ')}
          fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.5"
        />
        <polyline
          points={solve.path.map((d) => `${x(d.step).toFixed(1)},${yY(d.Y).toFixed(1)}`).join(' ')}
          fill="none" stroke="#fbbf24" strokeWidth="2.5"
        />
        <circle cx={x(minPt.step)} cy={yY(minPt.Y)} r="4.5" fill="#f87171" />
        <text x={x(minPt.step)} y={yY(minPt.Y) + 16} fill="#f87171" fontSize="10.5" fontWeight="700" textAnchor="middle">
          {`creux ${minPt.Y} (t=${minPt.step})`}
        </text>
        <circle cx={x(solve.T)} cy={yY(last.Y)} r="4" fill="#fbbf24" />
        <text x={x(solve.T) - 6} y={yY(last.Y) - 8} fill="#fbbf24" fontSize="11" fontWeight="700" textAnchor="end">
          {`Y ${last.Y}`}
        </text>
      </g>

      <g fontSize="10.5" transform={`translate(${L + 6} ${BOT_T - 6})`}>
        <rect x="0" y="-9" width="10" height="10" fill="#34d399" opacity="0.85" rx="1" />
        <text x="14" y="0" fill="#94a3b8">Investissement I</text>
        <rect x="110" y="-9" width="10" height="10" fill="#f87171" opacity="0.85" rx="1" />
        <text x="124" y="0" fill="#94a3b8">Désendettement</text>
        <rect x="228" y="-9" width="10" height="10" fill="#60a5fa" opacity="0.85" rx="1" />
        <text x="242" y="0" fill="#94a3b8">Déficit public absorbé</text>
      </g>
    </svg>
  );
}
