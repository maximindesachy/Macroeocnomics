import React, { useMemo, useState } from 'react';
import { ISLM_DEFAULTS, islmSolve, islmPath, applyShockISLM } from './lib/islm.js';
import { OGDG_DEFAULTS, ogdgSolve, ogdgPath, applyShockOGDG } from './lib/ogdg.js';
import { PHILLIPS_DEFAULTS, phillipsSolve, phillipsPath, applyShockPhillips } from './lib/phillips.js';
import { SOLOW_DEFAULTS, solowSolve, solowPath, applyShockSolow, solowBaselineK } from './lib/solow.js';
import { NAIRU_DEFAULTS, nairuSolve, nairuPath, applyShockNairu } from './lib/nairu.js';
import { TAYLOR_DEFAULTS, taylorSolve, taylorPath, applyShockTaylor } from './lib/taylor.js';
import { DOMAR_DEFAULTS, domarSolve, applyShockDomar } from './lib/domar.js';
import { AK_DEFAULTS, akSolve, applyShockAk } from './lib/akromer.js';
import { buildAnalysis } from './lib/analysis.js';
import ISLMChart from './components/ISLMChart.jsx';
import OGDGChart from './components/OGDGChart.jsx';
import PhillipsChart from './components/PhillipsChart.jsx';
import SolowChart from './components/SolowChart.jsx';
import NairuChart from './components/NairuChart.jsx';
import TaylorChart from './components/TaylorChart.jsx';
import DomarChart from './components/DomarChart.jsx';
import AkChart from './components/AkChart.jsx';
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
  { key: 'nairu', label: 'Marché du travail', sub: 'WS–PS & NAIRU' },
  { key: 'taylor', label: 'Règle de Taylor', sub: 'Politique monétaire & ZLB' },
  { key: 'domar', label: 'Domar', sub: 'Croissance au fil du rasoir' },
  { key: 'akromer', label: 'AK / Romer', sub: 'Croissance endogène' },
];

const DEFAULTS = {
  islm: ISLM_DEFAULTS,
  ogdg: OGDG_DEFAULTS,
  phillips: PHILLIPS_DEFAULTS,
  solow: SOLOW_DEFAULTS,
  nairu: NAIRU_DEFAULTS,
  taylor: TAYLOR_DEFAULTS,
  domar: DOMAR_DEFAULTS,
  akromer: AK_DEFAULTS,
};

export default function App() {
  const [model, setModel] = useState('islm');
  const [islm, setIslm] = useState(ISLM_DEFAULTS);
  const [ogdg, setOgdg] = useState(OGDG_DEFAULTS);
  const [phillips, setPhillips] = useState(PHILLIPS_DEFAULTS);
  const [solow, setSolow] = useState(SOLOW_DEFAULTS);
  const [nairu, setNairu] = useState(NAIRU_DEFAULTS);
  const [taylor, setTaylor] = useState(TAYLOR_DEFAULTS);
  const [domar, setDomar] = useState(DOMAR_DEFAULTS);
  const [akromer, setAkromer] = useState(AK_DEFAULTS);
  const [shocks, setShocks] = useState({ islm: null, ogdg: null, phillips: null, solow: null, nairu: null, taylor: null, domar: null, akromer: null });

  const setters = { islm: setIslm, ogdg: setOgdg, phillips: setPhillips, solow: setSolow, nairu: setNairu, taylor: setTaylor, domar: setDomar, akromer: setAkromer };
  const appliers = { islm: applyShockISLM, ogdg: applyShockOGDG, phillips: applyShockPhillips, solow: applyShockSolow, nairu: applyShockNairu, taylor: applyShockTaylor, domar: applyShockDomar, akromer: applyShockAk };

  const params = { islm, ogdg, phillips, solow, nairu, taylor, domar, akromer }[model];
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
    if (model === 'solow') return solowSolve(solow);
    if (model === 'nairu') return nairuSolve(nairu);
    if (model === 'taylor') return taylorSolve(taylor);
    if (model === 'domar') return domarSolve(domar);
    return akSolve(akromer);
  }, [model, islm, ogdg, phillips, solow, nairu, taylor, domar, akromer]);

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
    if (model === 'nairu') {
      const path = nairuPath(nairu);
      return {
        data: path.map((h) => ({ step: h.step, a: +h.u.toFixed(2), b: +h.uN.toFixed(2) })),
        config: {
          aName: 'Chômage u (%)', aColor: '#38bdf8', aPad: 4,
          bName: 'NAIRU u_n (%)', bColor: '#f87171', bPad: 4,
          caption: 'Ajustement du chômage effectif vers le nouveau chômage structurel u_n après déplacement de WS ou PS',
        },
      };
    }
    if (model === 'taylor') {
      const path = taylorPath(taylor);
      return {
        data: path.map((h) => ({ step: h.pi, a: +h.i.toFixed(2), b: +h.r.toFixed(2) })),
        config: {
          aName: 'Taux directeur i (%)', aColor: '#fbbf24', aPad: 5,
          bName: 'Taux réel r (%)', bColor: '#38bdf8', bPad: 5,
          caption: 'Profil de la règle selon π : le taux bute sur zéro quand la règle commande un taux négatif (ZLB)',
        },
      };
    }
    if (model === 'domar') {
      const path = domarSolve(domar).path;
      return {
        data: path.map((h) => ({ step: h.step, a: h.capacite, b: h.demande })),
        config: {
          aName: 'Capacité de production', aColor: '#34d399', aPad: 10,
          bName: 'Demande', bColor: '#38bdf8', bPad: 10,
          caption: 'Équilibre au fil du rasoir : la croissance ne reste soutenable que si la demande colle à la capacité',
        },
      };
    }
    const akPath = akSolve(akromer).path;
    return {
      data: akPath.map((h) => ({ step: h.step, a: h.y, b: h.yRef })),
      config: {
        aName: 'PIB (scénario courant)', aColor: '#34d399', aPad: 10,
        bName: 'PIB (paramètres initiaux)', bColor: '#fbbf24', bPad: 10,
        caption: 'Croissance endogène : avec des rendements constants, l’écart de croissance s’accumule au lieu de s’épuiser',
      },
    };
  }, [model, islm, ogdg, phillips, solow, nairu, taylor, domar, akromer]);

  const activeModel = MODELS.find((m) => m.key === model);

  const onFullReset = () => {
    setIslm(ISLM_DEFAULTS);
    setOgdg(OGDG_DEFAULTS);
    setPhillips(PHILLIPS_DEFAULTS);
    setSolow(SOLOW_DEFAULTS);
    setNairu(NAIRU_DEFAULTS);
    setTaylor(TAYLOR_DEFAULTS);
    setDomar(DOMAR_DEFAULTS);
    setAkromer(AK_DEFAULTS);
    setShocks({ islm: null, ogdg: null, phillips: null, solow: null, nairu: null, taylor: null, domar: null, akromer: null });
  };

  return (
    <ErrorBoundary onReset={onFullReset}>
    <div className="mx-auto max-w-[1500px] px-4 py-6">
      <header className="mb-5">
        <h1 className="text-2xl font-black tracking-tight text-white">
          Macro Prépa Lab <span className="text-amber-400">— simulateur interactif</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manipulez les paramètres, déclenchez des chocs et lisez la chaîne causale : IS-LM-BP, OG-DG, Phillips, Solow, WS–PS, Taylor, Domar et AK/Romer.
        </p>
      </header>

      <nav className="mb-5 grid grid-cols-2 gap-2 lg:grid-cols-8">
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
            {model === 'nairu' && <NairuChart params={nairu} solve={solve} />}
            {model === 'taylor' && <TaylorChart params={taylor} solve={solve} />}
            {model === 'domar' && <DomarChart params={domar} solve={solve} />}
            {model === 'akromer' && <AkChart params={akromer} solve={solve} />}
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
