import React, { useCallback, useEffect, useState } from 'react';

const COUNTRIES = [
  { code: 'FRA', label: 'France', color: '#38bdf8' },
  { code: 'EMU', label: 'Zone Euro', color: '#fbbf24' },
  { code: 'USA', label: 'États-Unis', color: '#34d399' },
];

const INDICATORS = [
  { code: 'NY.GDP.MKTP.KD.ZG', label: 'Croissance du PIB réel', phrase: 'la croissance du PIB réel', unit: '% par an', min: -3, max: 6, step: 0.1 },
  { code: 'FP.CPI.TOTL.ZG', label: 'Inflation (prix à la consommation)', phrase: "l'inflation", unit: '% par an', min: 0, max: 10, step: 0.1 },
  { code: 'SL.UEM.TOTL.ZS', label: 'Taux de chômage (BIT)', phrase: 'le taux de chômage', unit: '% de la population active', min: 2, max: 15, step: 0.1 },
  { code: 'NE.GDI.TOTL.ZS', label: 'Investissement / FBCF', phrase: "l'investissement (FBCF)", unit: '% du PIB', min: 10, max: 35, step: 0.5 },
  { code: 'GB.XPD.RSDV.GD.ZS', label: 'Dépenses de R&D', phrase: 'les dépenses de R&D', unit: '% du PIB', min: 0.5, max: 5, step: 0.1 },
  { code: 'NE.EXP.GNFS.ZS', label: 'Exportations de biens et services', phrase: 'les exportations de biens et services', unit: '% du PIB', min: 5, max: 60, step: 1 },
  { code: 'BN.CAB.XOKA.GD.ZS', label: 'Solde des transactions courantes', phrase: 'le solde des transactions courantes', unit: '% du PIB', min: -6, max: 6, step: 0.2 },
  { code: 'NV.IND.MANF.ZS', label: "Part de l'industrie manufacturière", phrase: "la part de l'industrie manufacturière", unit: '% du PIB', min: 5, max: 25, step: 0.5 },
];

const CACHE_PREFIX = 'wb-og-';
const WB_TIMEOUT = 8000;

const FALLBACK_AS_OF = 'novembre 2026';
const FALLBACK = {
  'NY.GDP.MKTP.KD.ZG': { FRA: { value: 0.84, date: '2025' }, EMU: { value: 1.41, date: '2025' }, USA: { value: 2.16, date: '2025' } },
  'FP.CPI.TOTL.ZG': { FRA: { value: 0.94, date: '2025' }, EMU: { value: 2.47, date: '2025' }, USA: { value: 2.95, date: '2024' } },
  'SL.UEM.TOTL.ZS': { FRA: { value: 7.54, date: '2025' }, EMU: { value: 6.28, date: '2025' }, USA: { value: 4.2, date: '2025' } },
  'NE.GDI.TOTL.ZS': { FRA: { value: 21.94, date: '2025' }, EMU: { value: 21.89, date: '2025' }, USA: { value: 21.53, date: '2024' } },
  'GB.XPD.RSDV.GD.ZS': { FRA: { value: 2.18, date: '2023' }, EMU: { value: 2.29, date: '2023' }, USA: { value: 3.45, date: '2023' } },
  'NE.EXP.GNFS.ZS': { FRA: { value: 33.39, date: '2025' }, EMU: { value: 48.57, date: '2025' }, USA: { value: 10.97, date: '2024' } },
  'BN.CAB.XOKA.GD.ZS': { FRA: { value: -0.33, date: '2025' }, EMU: { value: null, date: null }, USA: { value: -3.83, date: '2025' } },
  'NV.IND.MANF.ZS': { FRA: { value: 9.49, date: '2025' }, EMU: { value: 14.11, date: '2025' }, USA: { value: null, date: null } },
};

const fallbackSeries = (code) =>
  Object.fromEntries(
    COUNTRIES.map((c) => {
      const f = (FALLBACK[code] && FALLBACK[code][c.code]) || { value: null, date: null };
      return [c.code, { ...f, secours: true }];
    })
  );

const fmt = (v) => Number(v).toLocaleString('fr-FR', { maximumFractionDigits: 1 });

const midpoint = (ind) => {
  const raw = ind.min + ((ind.max - ind.min) / 2 / ind.step) * ind.step;
  return +(Math.round(raw / ind.step) * ind.step).toFixed(2);
};

function extractSeries(json) {
  const rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];
  const out = {};
  for (const c of COUNTRIES) {
    const mine = rows
      .filter((r) => r.countryiso3code === c.code && r.value !== null && r.value !== undefined)
      .sort((a, b) => Number(b.date) - Number(a.date));
    out[c.code] = mine.length
      ? { value: mine[0].value, date: mine[0].date, secours: false }
      : { value: null, date: null, secours: false };
  }
  return out;
}

const jsonpSeries = (code) =>
  new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('document indisponible'));
      return;
    }
    const fn = `__wbcb_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement('script');
    const cleanup = () => {
      clearTimeout(timer);
      try {
        delete window[fn];
      } catch (e) {
        window[fn] = undefined;
      }
      if (script.parentNode) script.parentNode.removeChild(script);
    };
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('délai JSONP dépassé'));
    }, WB_TIMEOUT);
    window[fn] = (json) => {
      cleanup();
      resolve(json);
    };
    script.onerror = () => {
      cleanup();
      reject(new Error('chargement JSONP impossible'));
    };
    script.src = `https://api.worldbank.org/v2/country/FRA;EMU;USA/indicator/${code}?format=jsonp&prefix=${fn}&mrv=3`;
    document.head.appendChild(script);
  });

export async function fetchSeries(code) {
  const cacheKey = CACHE_PREFIX + code;
  try {
    const hit = sessionStorage.getItem(cacheKey);
    if (hit) return JSON.parse(hit);
  } catch (e) {
    /* cache indisponible : on passe par le réseau */
  }
  const url = `https://api.worldbank.org/v2/country/FRA;EMU;USA/indicator/${code}?format=json&mrv=3`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), WB_TIMEOUT);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const wrapped = { data: extractSeries(json), mode: 'fetch', error: null };
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify(wrapped));
    } catch (e) {
      /* stockage indisponible : les données restent en mémoire */
    }
    return wrapped;
  } catch (e1) {
    try {
      const json = await jsonpSeries(code);
      const wrapped = { data: extractSeries(json), mode: 'jsonp', error: null };
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify(wrapped));
      } catch (e) {
        /* stockage indisponible */
      }
      return wrapped;
    } catch (e2) {
      return {
        data: fallbackSeries(code),
        mode: 'secours',
        error: String((e2 && e2.message) || e2),
      };
    }
  } finally {
    clearTimeout(timer);
  }
}

export function Bars({ ind, series }) {
  const nums = COUNTRIES.map((c) => series[c.code]).filter((s) => s && s.value !== null).map((s) => s.value);
  const lo = Math.min(0, ...nums);
  const hi = Math.max(0, ...nums);
  const span = hi - lo || 1;
  const zeroPct = ((0 - lo) / span) * 100;
  return (
    <div className="space-y-2">
      {COUNTRIES.map((c) => {
        const s = series[c.code];
        const has = s && s.value !== null;
        let leftPct = zeroPct;
        let widthPct = 0;
        if (has) {
          leftPct = s.value >= 0 ? zeroPct : ((s.value - lo) / span) * 100;
          widthPct = (Math.abs(s.value) / span) * 100;
        }
        return (
          <div key={c.code} className="flex items-center gap-3">
            <span className="w-24 shrink-0 text-right text-[12px] font-semibold text-slate-300">{c.label}</span>
            <div className="relative h-7 flex-1 rounded-md bg-slate-800/60">
              <div className="absolute inset-y-0 w-px bg-slate-600" style={{ left: `${zeroPct}%` }} />
              {has && (
                <div
                  className="absolute inset-y-1 rounded"
                  style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 0.5)}%`, backgroundColor: c.color, opacity: 0.85 }}
                />
              )}
            </div>
            <span className="w-32 shrink-0 text-[12px] tabular-nums text-slate-200">
              {has ? `${fmt(s.value)} ${s.date ? `(${s.date})` : ''}` : 'n.d.'}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function OrdresDeGrandeur() {
  const [data, setData] = useState({});
  const [status, setStatus] = useState('loading');
  const [qIdx, setQIdx] = useState(0);
  const [guess, setGuess] = useState(() => midpoint(INDICATORS[0]));
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState([]);
  const [finished, setFinished] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    setStatus('loading');
    Promise.all(INDICATORS.map((ind) => fetchSeries(ind.code)))
      .then((all) => {
        setData(Object.fromEntries(INDICATORS.map((ind, i) => [ind.code, all[i]])));
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (status === 'loading') {
    return (
      <section className="panel p-6 text-center">
        <p className="text-sm text-slate-300">Récupération des séries Banque mondiale…</p>
        <p className="mt-1 text-[12px] text-slate-500">api.worldbank.org — 8 indicateurs × France, Zone Euro, États-Unis</p>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <section className="panel p-6 text-center">
        <p className="text-sm text-rose-300">Impossible de joindre l'API de la Banque mondiale — vous êtes peut-être hors-ligne.</p>
        <button
          type="button"
          onClick={load}
          className="mt-3 rounded-lg bg-amber-500 px-4 py-2 text-[13px] font-bold text-slate-950 hover:bg-amber-400"
        >
          Réessayer
        </button>
      </section>
    );
  }

  const ind = INDICATORS[qIdx];
  const wb = data[ind.code];
  const fra = wb.data.FRA;
  const emu = wb.data.EMU;
  const usa = wb.data.USA;
  const degraded = INDICATORS.some((i2) => data[i2.code] && data[i2.code].mode === 'secours');
  const secoursInfo = INDICATORS.map((i2) => data[i2.code]).find((w) => w && w.mode === 'secours');

  const sentence = (() => {
    const fmtC = (s) => (s && s.value !== null ? fmt(s.value) : 'donnée non disponible');
    const fraPhrase =
      fra && fra.value !== null
        ? `s'élève à ${fmt(fra.value)} ${ind.unit}`
        : 'n’est pas disponible';
    return `En ${fra && fra.date ? fra.date : 'année récente'}, selon la Banque mondiale, ${ind.phrase} ${fraPhrase} en France, contre ${fmtC(emu)} en Zone Euro et ${fmtC(usa)} aux États-Unis.`;
  })();

  const copySentence = async () => {
    try {
      await navigator.clipboard.writeText(sentence);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = sentence;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const onValidate = () => {
    const actual = fra && fra.value !== null ? fra.value : null;
    const gap = actual === null ? null : +(guess - actual).toFixed(2);
    setResults((r) => [...r, { label: ind.label, guess, actual, date: fra ? fra.date : null, gap }]);
    setRevealed(true);
  };

  const onNext = () => {
    if (qIdx >= INDICATORS.length - 1) {
      setFinished(true);
      return;
    }
    const next = INDICATORS[qIdx + 1];
    setQIdx(qIdx + 1);
    setGuess(midpoint(next));
    setRevealed(false);
    setCopied(false);
  };

  const onRestart = () => {
    setQIdx(0);
    setGuess(midpoint(INDICATORS[0]));
    setRevealed(false);
    setResults([]);
    setFinished(false);
    setCopied(false);
  };

  if (finished) {
    const gaps = results.filter((r) => r.gap !== null).map((r) => Math.abs(r.gap));
    const avg = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : null;
    const verdict =
      avg === null
        ? 'Données officielles indisponibles pour ce quiz.'
        : avg <= 1
        ? 'Excellente intuition — vos ordres de grandeur sont prêts pour une copie.'
        : avg <= 2.5
        ? 'Bon ordre de grandeur général, encore quelques calibrages à mémoriser.'
        : 'À retravailler : relisez les valeurs officielles ci-dessous avant l\'épreuve.';
    return (
      <section className="panel p-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">Bilan — précision des estimations</h2>
        <p className="mt-2 text-3xl font-black text-white">
          {avg === null ? '—' : `${avg.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} pt`}
          <span className="ml-2 text-sm font-semibold text-slate-400">d'écart moyen sur 8 questions</span>
        </p>
        <p className="mt-1 text-[13px] text-slate-400">{verdict}</p>
        <ul className="mt-4 space-y-2">
          {results.map((r, i) => (
            <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">
              <span className="text-[13px] font-semibold text-slate-200">{r.label}</span>
              <span className="text-[12.5px] text-slate-400">
                vous : <span className="font-bold text-slate-200">{fmt(r.guess)}</span>
                {' · '}officiel{r.date ? ` (${r.date})` : ''} :{' '}
                <span className="font-bold text-sky-300">{r.actual === null ? 'n.d.' : fmt(r.actual)}</span>
                {r.gap !== null && (
                  <>
                    {' · '}écart : <span className={`font-bold ${Math.abs(r.gap) <= 1 ? 'text-emerald-400' : Math.abs(r.gap) <= 2.5 ? 'text-amber-400' : 'text-rose-400'}`}>{fmt(Math.abs(r.gap))} pt</span>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onRestart}
          className="mt-4 rounded-lg bg-amber-500 px-4 py-2 text-[13px] font-bold text-slate-950 hover:bg-amber-400"
        >
          Recommencer le quiz
        </button>
      </section>
    );
  }

  return (
    <section className="panel p-5">
      {degraded && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-600/50 bg-amber-950/20 p-3">
          <p className="text-[12.5px] leading-relaxed text-amber-200">
            API Banque mondiale injoignable depuis votre réseau — affichage des valeurs de secours intégrées
            (mise à jour : {FALLBACK_AS_OF}). Le quiz fonctionne normalement.
            {secoursInfo && secoursInfo.error ? (
              <span className="mt-1 block text-[11.5px] text-amber-200/70">Détail technique : {secoursInfo.error}</span>
            ) : null}
          </p>
          <button
            type="button"
            onClick={load}
            className="shrink-0 rounded-lg border border-amber-600/60 px-3 py-1.5 text-[12px] font-semibold text-amber-200 hover:bg-amber-500/10"
          >
            Réessayer l'API
          </button>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
          Question {qIdx + 1} / {INDICATORS.length} — {ind.label}
        </h2>
        <div className="flex gap-1">
          {INDICATORS.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-5 rounded-full ${i < qIdx ? 'bg-emerald-500' : i === qIdx ? 'bg-amber-400' : 'bg-slate-700'}`}
            />
          ))}
        </div>
      </div>

      <p className="text-[13.5px] leading-relaxed text-slate-300">
        Sans chercher la valeur, estimez <span className="font-bold text-white">{ind.phrase}</span> pour la France (dernière donnée
        disponible : {fra && fra.date ? fra.date : 'année récente'}).
      </p>

      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
        <div className="flex items-baseline justify-between">
          <label htmlFor="og-slider" className="text-[12px] text-slate-400">Votre estimation</label>
          <span className="text-lg font-black tabular-nums text-amber-300">
            {fmt(guess)} <span className="text-[12px] font-semibold text-slate-400">{ind.unit}</span>
          </span>
        </div>
        <input
          id="og-slider"
          type="range"
          min={ind.min}
          max={ind.max}
          step={ind.step}
          value={guess}
          disabled={revealed}
          onChange={(e) => setGuess(+e.target.value)}
          className="mt-2 w-full accent-amber-400"
        />
        <div className="flex justify-between text-[11px] text-slate-500">
          <span>{fmt(ind.min)}</span>
          <span>{fmt(ind.max)}</span>
        </div>
      </div>

      {!revealed ? (
        <button
          type="button"
          onClick={onValidate}
          className="mt-4 rounded-lg bg-amber-500 px-4 py-2 text-[13px] font-bold text-slate-950 hover:bg-amber-400"
        >
          Valider
        </button>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="rounded-xl border border-sky-700/50 bg-sky-950/20 p-4">
            <p className="text-[13px] text-slate-300">
              Valeur officielle France :{' '}
              <span className="text-lg font-black text-sky-300">
                {fra && fra.value !== null ? `${fmt(fra.value)} ${ind.unit}` : 'n.d.'}
              </span>
              {fra && fra.date ? (
                <span className="text-slate-500"> (année {fra.date}{fra.secours ? ', valeur de secours' : ''})</span>
              ) : null}
            </p>
            {fra && fra.value !== null && (
              <p className="mt-1 text-[13px]">
                Votre estimation : <span className="font-bold text-slate-200">{fmt(guess)}</span>
                {' — '}écart :{' '}
                <span
                  className={`font-bold ${Math.abs(guess - fra.value) <= 1 ? 'text-emerald-400' : Math.abs(guess - fra.value) <= 2.5 ? 'text-amber-400' : 'text-rose-400'}`}
                >
                  {fmt(Math.abs(guess - fra.value))} pt{Math.abs(guess - fra.value) >= 2 ? 's' : ''}
                </span>
                {' '}({guess > fra.value ? 'au-dessus de la réalité' : guess < fra.value ? 'en dessous de la réalité' : 'exact'})
              </p>
            )}
          </div>

          <div>
            <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-slate-400">
              Comparaison — dernière donnée disponible par pays
            </p>
            <Bars ind={ind} series={wb.data} />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <p className="text-[12.5px] italic leading-relaxed text-slate-300">« {sentence} »</p>
            <button
              type="button"
              onClick={copySentence}
              className="mt-2 rounded-lg border border-slate-700 px-3 py-1.5 text-[12px] font-semibold text-slate-300 hover:border-amber-500/50 hover:text-amber-300"
            >
              {copied ? 'Copié ✓' : 'Copier la donnée (Markdown)'}
            </button>
          </div>

          <button
            type="button"
            onClick={onNext}
            className="rounded-lg bg-amber-500 px-4 py-2 text-[13px] font-bold text-slate-950 hover:bg-amber-400"
          >
            {qIdx >= INDICATORS.length - 1 ? 'Voir le bilan' : 'Question suivante'}
          </button>
        </div>
      )}
    </section>
  );
}
