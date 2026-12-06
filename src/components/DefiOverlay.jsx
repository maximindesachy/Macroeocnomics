import React from 'react';
import { SIGNS, DEFI_ETAPES } from '../models/defi.js';

const SIGNS_LIST = ['up', 'down', 'flat'];
const SIGN_LABEL = { up: 'Hausse ↑', down: 'Baisse ↓', flat: 'Stable =' };

function VerdictRow({ item, answer, wrong }) {
  const ok = answer === item.actual;
  return (
    <li
      className={`rounded-lg border p-3 ${
        ok ? 'border-emerald-700/50 bg-emerald-950/20' : 'border-rose-600/70 bg-rose-950/30'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-slate-200">{item.label}</span>
        <span className={`text-sm font-black ${ok ? 'text-emerald-400' : 'text-rose-400'}`}>
          {ok ? '✓ juste' : '✗ erreur de signe'}
        </span>
      </div>
      <p className="mt-1 text-[12px] text-slate-400">
        Vous : <span className="font-bold text-slate-200">{SIGNS[answer] || '—'}</span>
        {'  ·  '}Réalité : <span className={`font-bold ${ok ? 'text-emerald-300' : 'text-rose-300'}`}>{SIGNS[item.actual]}</span>
      </p>
      {!ok && (
        <p className="mt-1 text-[12px] text-rose-300/90">
          À revoir : étape « {DEFI_ETAPES[item.etape]} » — surlignée en rouge dans l'analyse rédigée.
        </p>
      )}
    </li>
  );
}

export default function DefiOverlay({ defi, answers, result, onAnswer, onValidate, onNew, onClose }) {
  if (!defi) return null;

  if (!result) {
    const ready = defi.items.every((_, i) => answers[i]);
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/[0.97] px-4">
        <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">Défi khôlle</p>
          <h2 className="mt-1 text-xl font-black text-white">Prédisez le nouvel équilibre</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
            Tirage aléatoire : <span className="font-bold text-slate-200">{defi.label}</span>
            {defi.context ? <span className="text-slate-400"> — {defi.context}</span> : null}.
            <br />
            Choc : <span className="font-bold text-amber-300">{defi.shockLabel}</span>
            <span className="text-slate-500"> ({defi.shockSub})</span>. Le graphique et la chaîne causale sont masqués : déduisez seul les effets finaux.
          </p>

          <div className="mt-5 space-y-3">
            {defi.items.map((item, i) => (
              <div key={i} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <p className="text-[13px] font-semibold text-slate-200">{item.label}</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {SIGNS_LIST.map((sgn) => (
                    <button
                      key={sgn}
                      type="button"
                      onClick={() => onAnswer(i, sgn)}
                      className={`rounded-lg border px-2 py-1.5 text-[13px] font-bold transition-colors ${
                        answers[i] === sgn
                          ? 'border-amber-500/70 bg-amber-500/15 text-amber-300'
                          : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500'
                      }`}
                    >
                      {SIGN_LABEL[sgn]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="text-[12px] text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline"
            >
              Quitter le défi
            </button>
            <button
              type="button"
              disabled={!ready}
              onClick={onValidate}
              className={`rounded-lg px-4 py-2 text-[13px] font-bold transition-colors ${
                ready
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'cursor-not-allowed bg-slate-800 text-slate-500'
              }`}
            >
              Valider mes prédictions
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { score, wrong } = result;
  const message =
    score === defi.items.length
      ? 'Sans faute — prêt pour le tableau.'
      : score === defi.items.length - 1
      ? 'Presque : une erreur de signe à corriger.'
      : 'À retravailler : refaites la chaîne causale étape par étape.';

  return (
    <div className="fixed right-3 top-3 z-50 w-[min(380px,calc(100vw-1.5rem))] rounded-2xl border border-slate-700 bg-slate-900/95 p-4 shadow-2xl backdrop-blur">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">Défi khôlle — résultat</p>
        <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-300" aria-label="Fermer">
          ✕
        </button>
      </div>
      <p className="mt-1 text-2xl font-black text-white">
        Score : {score}/{defi.items.length}
      </p>
      <p className="text-[12px] text-slate-400">{message}</p>
      <p className="mt-2 text-[12px] text-slate-500">
        {defi.label}
        {defi.context ? ` — ${defi.context}` : ''} · {defi.shockLabel}. Le graphique et l'analyse sont affichés derrière.
      </p>
      <ul className="mt-3 space-y-2">
        {defi.items.map((item, i) => (
          <VerdictRow key={i} item={item} answer={answers[i]} wrong={wrong.includes(i)} />
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onNew}
          className="rounded-lg bg-amber-500 px-3 py-1.5 text-[12.5px] font-bold text-slate-950 hover:bg-amber-400"
        >
          Nouveau défi
        </button>
        <button
          type="button"
          onClick={onClose}
          className="text-[12px] text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline"
        >
          Terminer
        </button>
      </div>
    </div>
  );
}
