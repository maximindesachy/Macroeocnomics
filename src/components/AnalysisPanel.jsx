import React from 'react';

export default function AnalysisPanel({ analysis, model }) {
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
          <li key={i} className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
            <p className="mb-1 text-[12.5px] font-bold text-sky-300">{s.titre}</p>
            <p className="whitespace-pre-line text-[13px] leading-relaxed text-slate-300">{s.texte}</p>
          </li>
        ))}
      </ol>

      <p className="mt-3 text-[11px] text-slate-500">
        {model === 'islm'
          ? "Les valeurs sont recalculées à chaque modification de curseur : les points d'impact et d'équilibre sont issus de la résolution analytique du modèle."
          : "L'équilibre court terme résout OG = DG courte période ; le point moyen terme impose Y = Y* via la révision de Pe."}
      </p>
    </section>
  );
}
