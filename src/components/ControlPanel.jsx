import React from 'react';
import { Slider, ShockButton } from './Controls.jsx';

const SHOCKS = {
  islm: [
    { type: 'budgetaire', label: 'Choc budgétaire', sub: 'ΔG = +60', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
    { type: 'monetaire', label: 'Choc monétaire', sub: 'ΔM = +60', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
    { type: 'petrolier', label: 'Choc pétrolier', sub: 'P énergie ×1,15', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
  ],
  ogdg: [
    { type: 'budgetaire', label: 'Choc budgétaire', sub: 'ΔG = +60', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
    { type: 'monetaire', label: 'Choc monétaire', sub: 'ΔM = +60', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
    { type: 'petrolier', label: 'Choc pétrolier', sub: 'P énergie ×1,15', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
  ],
  phillips: [
    { type: 'demande', label: 'Relance de la demande', sub: 'chômage cible −2 pts', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
    { type: 'rigueur', label: 'Rigueur / désinflation', sub: 'chômage cible +2 pts', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
    { type: 'petrolier', label: 'Choc pétrolier', sub: 'ν = +2 pts', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
  ],
  solow: [
    { type: 'epargne', label: "Choc d'épargne", sub: 's = +5 pts', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
    { type: 'demographique', label: 'Choc démographique', sub: 'n = +0,5 pt/an', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
    { type: 'petrolier', label: 'Choc pétrolier', sub: 'A = −10 %', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
  ],
};

function RegimeToggle({ value, onChange }) {
  return (
    <div className="mb-4 flex rounded-lg border border-slate-700 p-0.5">
      {['flottant', 'fixe'].map((r) => (
        <button
          key={r}
          type="button"
          onClick={() => onChange(r)}
          className={`flex-1 rounded-md px-2 py-1.5 text-[12.5px] font-semibold capitalize transition-colors ${
            value === r ? 'bg-sky-600/80 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Change {r}
        </button>
      ))}
    </div>
  );
}

export default function ControlPanel({ model, params, setParams, onShock, onReset }) {
  const set = (key) => (v) => setParams((p) => ({ ...p, [key]: v }));

  return (
    <div className="panel p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Paramètres & chocs</h3>
        <button
          type="button"
          onClick={onReset}
          className="rounded-md border border-slate-600 px-2.5 py-1 text-[11.5px] font-semibold text-slate-300 hover:bg-slate-800"
        >
          Réinitialiser
        </button>
      </div>

      {model === 'islm' && (
        <>
          <RegimeToggle value={params.regime} onChange={set('regime')} />
          <div className="mb-4 grid grid-cols-1 gap-x-5 sm:grid-cols-2">
            <Slider label="Propension à consommer c" value={params.c} min={0.5} max={0.95} step={0.01}
              onChange={set('c')} format={(v) => v.toFixed(2)}
              hint="Pilote le multiplicateur keynésien 1/(1−c) et la pente de l'IS." />
            <Slider label="Sensibilité de l'investissement au taux b" value={params.b} min={10} max={150} step={5}
              onChange={set('b')} format={(v) => String(v)}
              hint="Plus b est élevé, plus l'IS est plate et forte l'éviction par les taux." />
            <Slider label="Sensibilité de la demande de monnaie h" value={params.h} min={40} max={200} step={10}
              onChange={set('h')} format={(v) => String(v)}
              hint="h faible = LM verticale (monétarisme) ; h très élevé = trappe à liquidité." />
            <Slider label="Mobilité des capitaux μ" value={params.mu} min={30} max={2000} step={10}
              onChange={set('mu')} format={(v) => String(v)}
              hint="μ grand = BP horizontale en r* ; μ faible = BP pentue." />
            <Slider label="Dépenses publiques G" value={params.G} min={100} max={600} step={10}
              onChange={set('G')} format={(v) => String(v)} />
            <Slider label="Masse monétaire M" value={params.M} min={200} max={900} step={10}
              onChange={set('M')} format={(v) => String(v)} />
          </div>
        </>
      )}

      {model === 'ogdg' && (
        <div className="mb-4 grid grid-cols-1 gap-x-5 sm:grid-cols-2">
          <Slider label="Propension à consommer c" value={params.c} min={0.5} max={0.95} step={0.01}
            onChange={set('c')} format={(v) => v.toFixed(2)}
            hint="Détermine la pente de la courbe OG (demande globale)." />
          <Slider label="Sensibilité de l'investissement au taux b" value={params.b} min={10} max={150} step={5}
            onChange={set('b')} format={(v) => String(v)}
            hint="Canal des taux dans la OG : plus b est grand, plus OG est sensible aux prix." />
          <Slider label="Rigidité des prix" value={params.rigidity} min={0} max={100} step={5}
            onChange={set('rigidity')} format={(v) => `${v} %`}
            hint="Rigidité forte = DG courte période plate : l'ajustement passe par les quantités." />
          <Slider label="Production potentielle Y*" value={params.YstarUser} min={1700} max={2300} step={25}
            onChange={set('YstarUser')} format={(v) => String(v)}
            hint="Position de l'OG de long terme (droite verticale)." />
          <Slider label="Dépenses publiques G" value={params.G} min={100} max={600} step={10}
            onChange={set('G')} format={(v) => String(v)} />
          <Slider label="Masse monétaire M" value={params.M} min={200} max={900} step={10}
            onChange={set('M')} format={(v) => String(v)} />
          <div className="sm:col-span-2">
            <Slider label="Horizon d'ajustement des anticipations Pe" value={params.horizon} min={0} max={1} step={0.02}
              onChange={set('horizon')} format={(v) => (v === 0 ? 'impact' : v === 1 ? 'moyen terme' : `${Math.round(v * 100)} %`)}
              hint="Fait glisser l'économie du point d'impact (Pe donné) vers l'équilibre de moyen terme (Y = Y*)." />
          </div>
        </div>
      )}

      {model === 'phillips' && (
        <div className="mb-4 grid grid-cols-1 gap-x-5 sm:grid-cols-2">
          <Slider label="Politique de la demande : chômage cible u" value={params.uTarget} min={3} max={12} step={0.5}
            onChange={set('uTarget')} format={(v) => `${v} %`}
            hint="Le curseur central du modèle : positionner u sous ou sur u_n crée la dynamique." />
          <Slider label="Sensibilité de l'inflation au chômage β" value={params.beta} min={0.2} max={1.5} step={0.05}
            onChange={set('beta')} format={(v) => v.toFixed(2)}
            hint="Pente de la PC : plus β est grand, plus l'arbitrage est raide et le ratio de sacrifice faible." />
          <Slider label="Vitesse de révision des anticipations λ" value={params.lambda} min={0.05} max={1} step={0.05}
            onChange={set('lambda')} format={(v) => v.toFixed(2)}
            hint="λ = 1 : révision immédiate (pas d'arbitrage durable) ; λ faible : illusion prolongée." />
          <Slider label="Taux de chômage naturel u_n" value={params.uN} min={5} max={10} step={0.5}
            onChange={set('uN')} format={(v) => `${v} %`}
            hint="Position de la PC de long terme (verticale)." />
          <div className="sm:col-span-2">
            <Slider label="Périodes écoulées depuis le choc t" value={params.t} min={0} max={30} step={1}
              onChange={set('t')} format={(v) => `t = ${v}`}
              hint="Fait avancer la boucle prix-salaires : observez la spirale inflationniste ou la désinflation." />
          </div>
        </div>
      )}

      {model === 'solow' && (
        <div className="mb-4 grid grid-cols-1 gap-x-5 sm:grid-cols-2">
          <Slider label="Taux d'épargne s" value={params.s} min={0.05} max={0.6} step={0.01}
            onChange={set('s')} format={(v) => `${Math.round(v * 100)} %`}
            hint="Pilote l'investissement s·f(k) et donc k* ; comparer s à α (règle d'or)." />
          <Slider label="Part du capital α" value={params.alpha} min={0.2} max={0.7} step={0.05}
            onChange={set('alpha')} format={(v) => v.toFixed(2)}
            hint="Rendements décroissants du capital : plus α est faible, plus la convergence est rapide." />
          <Slider label="Croissance démographique n" value={params.n} min={0} max={0.03} step={0.0025}
            onChange={set('n')} format={(v) => `${(v * 100).toFixed(2)} %/an`}
            hint="Dilution du capital : la droite (n+δ)k pivote avec n." />
          <Slider label="Taux de dépréciation δ" value={params.delta} min={0.02} max={0.15} step={0.01}
            onChange={set('delta')} format={(v) => `${Math.round(v * 100)} %/an`}
            hint="Usure du capital : alourdit le besoin d'investissement de maintenance." />
          <Slider label="Productivité globale A" value={params.A} min={0.7} max={1.3} step={0.01}
            onChange={set('A')} format={(v) => v.toFixed(2)}
            hint="Niveau technologique : décale f(k) verticalement." />
        </div>
      )}

      <div className="border-t border-slate-800 pt-3">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Déclencher un choc</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {SHOCKS[model].map((s) => (
            <ShockButton key={s.type} type={s.type} label={s.label} sub={s.sub}
              color={s.color} onClick={() => onShock(s.type)} />
          ))}
        </div>
      </div>
    </div>
  );
}
