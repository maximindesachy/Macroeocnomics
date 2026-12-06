import React, { useRef, useState } from 'react';
import { renderMarkdown } from '../lib/markdown.jsx';

const SCHOOL_COLORS = [
  { bord: 'border-sky-700/60', fond: 'bg-sky-600/10', couleur: 'text-sky-300' },
  { bord: 'border-amber-700/60', fond: 'bg-amber-600/10', couleur: 'text-amber-300' },
  { bord: 'border-rose-700/60', fond: 'bg-rose-600/10', couleur: 'text-rose-300' },
  { bord: 'border-violet-700/60', fond: 'bg-violet-600/10', couleur: 'text-violet-300' },
  { bord: 'border-emerald-700/60', fond: 'bg-emerald-600/10', couleur: 'text-emerald-300' },
];

export default function ClashPanel({ debates }) {
  const fileRef = useRef(null);
  const [notes, setNotes] = useState('');
  const [notesName, setNotesName] = useState(null);
  const [error, setError] = useState(null);

  const onFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!/\.(md|markdown|txt)$/i.test(file.name)) {
      setError('Format non supporté : importez un fichier .md, .markdown ou .txt');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setNotes(String(reader.result));
      setNotesName(file.name);
      setError(null);
    };
    reader.onerror = () => setError('Lecture du fichier impossible.');
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section className="panel p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-base">⚔️</span>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">Clash des courants</h2>
      </div>

      <div className="space-y-2.5">
        {(debates || []).map((d, i) => {
          const c = SCHOOL_COLORS[i % SCHOOL_COLORS.length];
          return (
            <div key={d.school} className={`rounded-lg border ${c.bord} ${c.fond} p-3`}>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-1">
                <p className={`text-[13px] font-bold ${c.couleur}`}>{d.school}</p>
                <p className="text-[11px] italic text-slate-500">{d.authors}</p>
              </div>
              <p className="text-[12.5px] font-semibold leading-relaxed text-slate-200">{d.stance}</p>
              <p className="mt-1.5 border-t border-slate-800/70 pt-1.5 text-[12px] leading-relaxed text-slate-400">
                <span className="font-semibold text-slate-500">Mécanisme : </span>
                {d.mechanism}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 border-t border-slate-800 pt-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Mes notes (Markdown)</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileRef.current && fileRef.current.click()}
              className="rounded-md border border-slate-600 px-2.5 py-1 text-[11.5px] font-semibold text-slate-300 hover:bg-slate-800"
            >
              Importer un .md
            </button>
            {notes && (
              <button
                type="button"
                onClick={() => { setNotes(''); setNotesName(null); }}
                className="rounded-md border border-rose-800/60 px-2.5 py-1 text-[11.5px] font-semibold text-rose-300 hover:bg-rose-900/30"
              >
                Effacer
              </button>
            )}
          </div>
        </div>
        <input ref={fileRef} type="file" accept=".md,.markdown,.txt" className="hidden" onChange={onFile} />
        {error && <p className="mb-2 text-[12px] font-medium text-rose-400">{error}</p>}
        {notes ? (
          <div className="max-h-64 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950/50 p-3 text-[12.5px] text-slate-300 [&_code]:text-amber-200">
            {notesName && (
              <p className="mb-2 text-[10.5px] uppercase tracking-wider text-slate-500">Fichier : {notesName}</p>
            )}
            {renderMarkdown(notes)}
          </div>
        ) : (
          <p className="text-[12px] italic text-slate-500">
            Importez un fichier Markdown personnel pour enrichir ces notes de cours — il sera rendu ici (titres, listes, gras, code…).
          </p>
        )}
      </div>
    </section>
  );
}
