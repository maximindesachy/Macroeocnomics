import React, { useMemo, useState } from 'react';
import { ISLM_DEFAULTS, islmSolve, islmPath, applyShockISLM } from './lib/islm.js';
import { OGDG_DEFAULTS, ogdgSolve, ogdgPath, applyShockOGDG } from './lib/ogdg.js';
import { PHILLIPS_DEFAULTS, phillipsSolve, phillipsPath, applyShockPhillips } from './lib/phillips.js';
import { SOLOW_DEFAULTS, solowSolve, solowPath, applyShockSolow, solowBaselineK } from './lib/solow.js';
import { buildAnalysis } from './lib/analysis.js';
import ISLMChart from './components/ISLMChart.jsx';
import OGDGChart from './components/OGDGChart.jsx';
import PhillipsChart from './components/PhillipsChart.jsx';
import SolowChart from './components/SolowChart.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import AnalysisPanel from './components/AnalysisPanel.jsx';
import ClashPanel from './components/ClashPanel.jsx';
import DynamicsChart from './components/DynamicsChart.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

const MODELS = [
  { key: 'islm', label: 'IS-LM-BP', sub: 'Économie ouverte — Mundell-Fleming' },
  { key: 'ogdg', label: 'OG-DG', sub: 'Offre & demande globales — AD-AS' },
  { key: 'phillips', label: 'Courbe de Phillips', sub: 'Boucle inflation-chômage' },
  { key: 'solow', label: 'Solow', sub: 'Croissance & accumulation du capital' },
];

const DEFAULTS = {
  islm: ISLM_DEFAULTS,
  ogdg: OGDG_DEFAULTS,
  phillips: PHILLIPS_DEFAULTS,
  solow: SOLOW_DEFAULTS,
};

export default function App() {
  const [model, setModel] = useState('islm');
  const [islm, setIslm] = useState(ISLM_DEFAULTS);
  const [ogdg, setOgdg] = useState(OGDG_DEFAULTS);
  const [phillips, setPhillips] = useState(PHILLIPS_DEFAULTS);
  const [solow, setSolow] = useState(SOLOW_DEFAULTS);
  const [shocks, setShocks] = useState({ islm: null, ogdg: null, phillips: null, solow: null });

  const setters = { islm: setIslm, ogdg: setOgdg, phillips: setPhillips, solow: setSolow };
  const appliers = { islm: applyShockISLM, ogdg: applyShockOGDG, phillips: applyShockPhillips, solow: applyShockSolow };

  const params = { islm, ogdg, phillips, solow }[model];
  const setParams = setters[model];
  const shock = shocks[model];

  const onShock = (type) => {
    setters[model]((p) => appliers[model](p, type));
    setShocks((s) => ({ ...s, [model]: type }));
  };

  const onReset = () => {
    setters[model](DEFAULTS[model]);
    setShocks((s) => ({ ...s, [model]: null }));
  };

  const solve = useMemo(() => {
    if (model === 'islm') return islmSolve(islm);
    if (model === 'ogdg') return ogdgSolve(ogdg);
    if (model === 'phillips') return phillipsSolve(phillips);
    return solowSolve(solow);
  }, [model, islm, ogdg, phillips, solow]);

  const analysis = useMemo(
    () => buildAnalysis(model, shock, params),
    [model, shock, params]
  );

  const dyn = useMemo(() => {
    if (model === 'islm') {
      const path = islmPath(islm);
      return {
        data: path.map((p) => ({ step: `t${p.step}`, a: Math.round(p.Y), b: +p.r.toFixed(2) })),
        config: {
          aName: 'Revenu Y', aColor: '#38bdf8', aPad: 40,
          bName: 'Taux r (%)', bColor: '#fbbf24', bPad: 0.4,
          caption: islm.regime === 'flottant'
            ? "Trajectoire par tâtonnement : ajustement du change (l'IS glisse) jusqu'au retour de r vers r*"
            : 'Trajectoire par tâtonnement : ajustement de la masse monétaire par la banque centrale',
        },
      };
    }
    if (model === 'ogdg') {
      const path = ogdgPath(ogdg);
      return {
        data: path.map((p) => ({ step: `t${p.step}`, a: Math.round(p.Y), b: +p.P.toFixed(3) })),
        config: {
          aName: 'Production Y', aColor: '#38bdf8', aPad: 40,
          bName: 'Prix P', bColor: '#f87171', bPad: 0.05,
          caption: 'Révision progressive des anticipations de prix Pe du court terme vers le moyen terme',
        },
      };
    }
    if (model === 'phillips') {
      const path = phillipsPath(phillips);
      return {
        data: path.map((h) => ({ step: h.step, a: +h.pi.toFixed(2), b: +h.piE.toFixed(2) })),
        config: {
          aName: 'Inflation π (%)', aColor: '#f87171', aPad: 5,
          bName: 'Anticipations π^e (%)', bColor: '#a78bfa', bPad: 5,
          caption: "Boucle prix-salaires : l'inflation et les anticipations dérivent tant que u \u2260 u_n",
        },
      };
    }
    const k0 = solowBaselineK();
    const path = solowPath(solow, k0);
    return {
      data: path.map((p) => ({ step: p.step, a: +p.k.toFixed(2) })),
      config: {
        aName: 'Capital par tête k', aColor: '#34d399', aPad: 0.5,
        caption: 'Convergence du capital par tête vers le nouvel état régulier k* (rendements décroissants)',
      },
    };
  }, [model, islm, ogdg, phillips, solow]);

  const activeModel = MODELS.find((m) => m.key === model);

  const onFullReset = () => {
    setIslm(ISLM_DEFAULTS);
    setOgdg(OGDG_DEFAULTS);
    setPhillips(PHILLIPS_DEFAULTS);
    setSolow(SOLOW_DEFAULTS);
    setShocks({ islm: null, ogdg: null, phillips: null, solow: null });
  };

  return (
    <ErrorBoundary onReset={onFullReset}>
    <div className="mx-auto max-w-[1500px] px-4 py-6">
      <header className="mb-5">
        <h1 className="text-2xl font-black tracking-tight text-white">
          Macro Prépa Lab <span className="text-amber-400">— simulateur interactif</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manipulez les paramètres, déclenchez des chocs et lisez la chaîne causale : IS-LM-BP, OG-DG, courbe de Phillips et Solow.
        </p>
      </header>

      <nav className="mb-5 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {MODELS.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setModel(m.key)}
            className={`rounded-xl border px-4 py-2.5 text-left transition-colors ${
              model === m.key
                ? 'border-amber-500/60 bg-amber-500/10'
                : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
            }`}
          >
            <span className={`block text-sm font-bold ${model === m.key ? 'text-amber-300' : 'text-slate-300'}`}>
              {m.label}
            </span>
            <span className="block text-[11px] text-slate-500">{m.sub}</span>
          </button>
        ))}
      </nav>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-5">
          <section className="panel p-4">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {activeModel.label} {model === 'islm' && `— change ${islm.regime}`}
              </h2>
              <span className="text-[11.5px] text-slate-500">Courbes en pointillé : situation initiale de référence</span>
            </div>
            {model === 'islm' && <ISLMChart params={islm} solve={solve} />}
            {model === 'ogdg' && <OGDGChart params={ogdg} solve={solve} />}
            {model === 'phillips' && <PhillipsChart params={phillips} solve={solve} />}
            {model === 'solow' && <SolowChart params={solow} solve={solve} />}
          </section>

          <ControlPanel model={model} params={params} setParams={setParams} onShock={onShock} onReset={onReset} />

          <section className="panel p-4">
            <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-200">Dynamique d'ajustement</h2>
            <DynamicsChart data={dyn.data} config={dyn.config} />
          </section>
        </div>

        <div className="space-y-5">
          <AnalysisPanel analysis={analysis} model={model} />
          <ClashPanel model={model} shock={shock} />
        </div>
      </div>
    </div>
    </ErrorBoundary>
  );
}
