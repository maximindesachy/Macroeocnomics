import React, { useMemo, useState } from 'react';
import { MODELS, MODEL_MAP, ROW_LABELS } from './models/index.js';
import { makeDefi, scoreDefi } from './models/defi.js';
import DefiOverlay from './components/DefiOverlay.jsx';
import OrdresDeGrandeur from './components/OrdresDeGrandeur.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import AnalysisPanel from './components/AnalysisPanel.jsx';
import ClashPanel from './components/ClashPanel.jsx';
import DynamicsChart from './components/DynamicsChart.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

const ROWS = [1, 2, 3];

export default function App() {
  const [model, setModel] = useState('islm');
  const [states, setStates] = useState(() => Object.fromEntries(MODELS.map((m) => [m.key, { params: { ...m.defaults }, shock: null }])));
  const [defi, setDefi] = useState(null);
  const [defiAnswers, setDefiAnswers] = useState({});
  const [defiResult, setDefiResult] = useState(null);
  const [defiErrors, setDefiErrors] = useState([]);
  const [view, setView] = useState('lab');

  const config = MODEL_MAP[model];
  const state = states[model];
  const params = state.params;
  const shock = state.shock;

  const setParams = (updater) => {
    setStates((s) => ({ ...s, [model]: { ...s[model], params: typeof updater === 'function' ? updater(s[model].params) : updater } }));
  };

  const onShock = (type) => {
    setDefiErrors([]);
    setStates((s) => ({
      ...s,
      [model]: { params: config.applyShock(s[model].params, type), shock: type },
    }));
  };

  const onPreset = (key) => {
    const preset = config.PRESETS && config.PRESETS[key];
    if (!preset) return;
    setDefiErrors([]);
    setStates((s) => ({
      ...s,
      [model]: { params: { ...s[model].params, h: preset.h, regime: 'ferme' }, shock: s[model].shock },
    }));
  };

  const onReset = () => {
    setDefiErrors([]);
    setStates((s) => ({ ...s, [model]: { params: { ...config.defaults }, shock: null } }));
  };

  const launchDefi = () => {
    setDefiErrors([]);
    setDefiAnswers({});
    setDefiResult(null);
    setDefi(makeDefi(MODELS[Math.floor(Math.random() * MODELS.length)]));
  };

  const closeDefi = () => {
    setDefi(null);
    setDefiAnswers({});
    setDefiResult(null);
  };

  const validateDefi = () => {
    if (!defi) return;
    const result = scoreDefi(defi, defiAnswers);
    const cfg = MODEL_MAP[defi.modelKey];
    const shocked = cfg.applyShock({ ...defi.params }, defi.shock);
    if (defi.modelKey === 'phillips') shocked.t = 12;
    setStates((s) => ({ ...s, [defi.modelKey]: { params: shocked, shock: defi.shock } }));
    setModel(defi.modelKey);
    setDefiErrors(result.wrong.map((i) => defi.items[i].etape));
    setDefiResult(result);
  };

  const onFullReset = () => {
    setStates(Object.fromEntries(MODELS.map((m) => [m.key, { params: { ...m.defaults }, shock: null }])));
  };

  const solve = useMemo(() => config.solve(params), [config, params]);

  const analysis = useMemo(
    () => config.buildAnalysis(shock, params),
    [config, shock, params]
  );

  const dyn = useMemo(() => config.dyn(params, solve), [config, params, solve]);

  const Chart = config.chart;
  const regimeLabel = config.key === 'islm' ? ` — ${
    params.regime === 'ferme' ? 'économie fermée (IS-LM)' : `change ${params.regime}`
  }` : config.key === 'phillips' ? ` — ${
    params.regime === 'originelle' ? 'originelle' : params.regime === 'rationnelle' ? `rationnelles${params.anticipe ? ', anticipée' : ', non anticipée'}` : 'adaptatives'
  }` : config.key === 'ismp' && params.zlb ? ' — ZLB actif' : '';

  return (
    <ErrorBoundary onReset={onFullReset}>
    <div className="mx-auto max-w-[1500px] px-4 py-6">
      <header className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Macro Prépa Lab <span className="text-amber-400">— simulateur interactif</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manipulez les paramètres, déclenchez des chocs et lisez la chaîne causale : 11 modèles, de IS-LM-BP à la comptabilité nationale.
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <nav className="flex gap-1 rounded-lg border border-slate-800 bg-slate-900/60 p-1">
            <button
              type="button"
              onClick={() => setView('lab')}
              className={`rounded-md px-3 py-1.5 text-[12px] font-bold transition-colors ${
                view === 'lab' ? 'bg-amber-500/15 text-amber-300' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Simulateur
            </button>
            <button
              type="button"
              onClick={() => setView('grandeurs')}
              className={`rounded-md px-3 py-1.5 text-[12px] font-bold transition-colors ${
                view === 'grandeurs' ? 'bg-amber-500/15 text-amber-300' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              📊 Ordres de grandeur
            </button>
          </nav>
          {view === 'lab' && (
            <button
              type="button"
              onClick={launchDefi}
              title="Tirage aléatoire : prédisez les effets d'un choc avant de voir la correction"
              className="rounded-lg border border-slate-800 px-3 py-1.5 text-[12px] text-slate-500 transition-colors hover:border-amber-500/40 hover:text-amber-300"
            >
              🎯 Défi khôlle
            </button>
          )}
        </div>
      </header>

      {view === 'lab' ? (
      <>
      {ROWS.map((row) => (
        <div key={row} className="mb-5">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Ligne {row} — {ROW_LABELS[row]}
          </p>
          <nav className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {MODELS.filter((m) => m.row === row).map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => {
                setDefiErrors([]);
                setModel(m.key);
              }}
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
        </div>
      ))}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-5">
          <section className="panel p-4">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {config.label}{regimeLabel}
              </h2>
              <span className="text-[11.5px] text-slate-500">Courbes en pointillé : situation initiale de référence</span>
            </div>
            <Chart params={params} solve={solve} />
          </section>

          <ControlPanel
            config={config}
            params={params}
            setParams={setParams}
            onShock={onShock}
            onReset={onReset}
            onPreset={onPreset}
          />

          <section className="panel p-4">
            <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-200">Dynamique d'ajustement</h2>
            <DynamicsChart data={dyn.data} config={dyn.config} />
          </section>
        </div>

        <div className="space-y-5">
          <AnalysisPanel analysis={analysis} model={model} highlight={defiErrors} />
          <ClashPanel debates={config.DEBATES} />
        </div>
      </div>
      </>
      ) : (
        <OrdresDeGrandeur />
      )}

      {view === 'lab' && (
      <DefiOverlay
        defi={defi}
        answers={defiAnswers}
        result={defiResult}
        onAnswer={(i, sgn) => setDefiAnswers((a) => ({ ...a, [i]: sgn }))}
        onValidate={validateDefi}
        onNew={launchDefi}
        onClose={closeDefi}
      />
      )}
    </div>
    </ErrorBoundary>
  );
}
