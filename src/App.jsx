import React, { useMemo, useState } from 'react';
import { ISLM_DEFAULTS, islmSolve, islmPath, applyShockISLM } from './lib/islm.js';
import { OGDG_DEFAULTS, ogdgSolve, ogdgPath, applyShockOGDG } from './lib/ogdg.js';
import { buildAnalysis } from './lib/analysis.js';
import ISLMChart from './components/ISLMChart.jsx';
import OGDGChart from './components/OGDGChart.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import AnalysisPanel from './components/AnalysisPanel.jsx';
import ClashPanel from './components/ClashPanel.jsx';
import DynamicsChart from './components/DynamicsChart.jsx';

const MODELS = [
  { key: 'islm', label: 'IS-LM-BP', sub: 'Économie ouverte — Mundell-Fleming' },
  { key: 'ogdg', label: 'OG-DG', sub: 'Offre & demande globales — AD-AS' },
];

export default function App() {
  const [model, setModel] = useState('islm');
  const [islm, setIslm] = useState(ISLM_DEFAULTS);
  const [ogdg, setOgdg] = useState(OGDG_DEFAULTS);
  const [shocks, setShocks] = useState({ islm: null, ogdg: null });

  const params = model === 'islm' ? islm : ogdg;
  const setParams = model === 'islm' ? setIslm : setOgdg;
  const shock = shocks[model];

  const onShock = (type) => {
    if (model === 'islm') setIslm((p) => applyShockISLM(p, type));
    else setOgdg((p) => applyShockOGDG(p, type));
    setShocks((s) => ({ ...s, [model]: type }));
  };

  const onReset = () => {
    if (model === 'islm') setIslm(ISLM_DEFAULTS);
    else setOgdg(OGDG_DEFAULTS);
    setShocks((s) => ({ ...s, [model]: null }));
  };

  const onSwitchModel = (key) => {
    setModel(key);
  };

  const solve = useMemo(
    () => (model === 'islm' ? islmSolve(islm) : ogdgSolve(ogdg)),
    [model, islm, ogdg]
  );

  const analysis = useMemo(
    () => buildAnalysis(model, shock, params),
    [model, shock, params]
  );

  const path = useMemo(
    () => (model === 'islm' ? islmPath(islm) : ogdgPath(ogdg)),
    [model, islm, ogdg]
  );

  const activeModel = MODELS.find((m) => m.key === model);

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-6">
      <header className="mb-5">
        <h1 className="text-2xl font-black tracking-tight text-white">
          Macro Prépa Lab <span className="text-amber-400">— simulateur interactif</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manipulez les paramètres, déclenchez des chocs et lisez la chaîne causale : IS-LM-BP (Mundell-Fleming) et OG-DG.
        </p>
      </header>

      <nav className="mb-5 flex flex-wrap gap-2">
        {MODELS.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => onSwitchModel(m.key)}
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
            {model === 'islm' ? <ISLMChart params={islm} solve={solve} /> : <OGDGChart params={ogdg} solve={solve} />}
          </section>

          <ControlPanel model={model} params={params} setParams={setParams} onShock={onShock} onReset={onReset} />

          <section className="panel p-4">
            <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-200">Dynamique d'ajustement</h2>
            <DynamicsChart path={path} model={model} regime={model === 'islm' ? islm.regime : undefined} />
          </section>
        </div>

        <div className="space-y-5">
          <AnalysisPanel analysis={analysis} model={model} />
          <ClashPanel model={model} shock={shock} />
        </div>
      </div>
    </div>
  );
}
