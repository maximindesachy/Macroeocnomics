import React from 'react';

export default function AnalysisPanel({ analysis, model, highlight }) {
  const hi = highlight || [];
  return (
    <section className="panel p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-base">🧠</span>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">Analyse rédigée</h2>
      </div>

      <p className="mb-4 rounded-lg border border-slate-700/60 bg-slate-800/40 p-3 text-[13px] italic leading-relaxed text-slate-300">
        {analysis.resume}
      </p>

      <ol className="space-y-3">
        {analysis.steps.map((s, i) => (
          <li
            key={i}
            className={`rounded-lg border p-3 ${
              hi.includes(i) ? 'border-rose-500/70 bg-rose-950/30' : 'border-slate-800 bg-slate-900/60'
            }`}
          >
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <p className={`text-[12.5px] font-bold ${hi.includes(i) ? 'text-rose-300' : 'text-sky-300'}`}>{s.titre}</p>
              {hi.includes(i) && (
                <span className="rounded border border-rose-500/60 bg-rose-500/10 px-1.5 py-0.5 text-[10.5px] font-bold text-rose-300">
                  ⚠ erreur de signe ici
                </span>
              )}
            </div>
            <p className="whitespace-pre-line text-[13px] leading-relaxed text-slate-300">{s.texte}</p>
          </li>
        ))}
      </ol>

      <p className="mt-3 text-[11px] text-slate-500">
        Les valeurs sont recalculées à chaque modification de curseur : chaque étape est calculée par la résolution du modèle sélectionné.
      </p>
    </section>
  );
}
