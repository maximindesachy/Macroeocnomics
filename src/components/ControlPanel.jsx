import React from 'react';
import { Slider, ShockButton } from './Controls.jsx';

function RegimeToggle({ label, value, onChange, options }) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <div className="flex rounded-lg border border-slate-700 p-0.5">
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            onClick={() => onChange(o.key)}
            className={`flex-1 rounded-md px-1.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
              value === o.key ? 'bg-sky-600/80 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
            title={o.sub}
          >
            {o.label}
          </button>
        ))}
      </div>
      {options.find((o) => o.key === value)?.sub && (
        <p className="mt-1 text-[10.5px] italic text-slate-500">{options.find((o) => o.key === value).sub}</p>
      )}
    </div>
  );
}

function Checkbox({ label, checked, onChange, hint }) {
  return (
    <label className="mb-4 flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-700 bg-slate-900/60 p-2.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 accent-sky-500"
      />
      <span>
        <span className="block text-[12.5px] font-semibold text-slate-200">{label}</span>
        {hint && <span className="block text-[11px] text-slate-500">{hint}</span>}
      </span>
    </label>
  );
}

function PresetButtons({ presets, onPreset }) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Préréglages rapides</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {Object.entries(presets).map(([key, pr]) => (
          <button
            key={key}
            type="button"
            onClick={() => onPreset(key)}
            className="rounded-lg border border-violet-700/60 bg-violet-600/10 px-3 py-2 text-left transition-colors hover:bg-violet-600/20"
          >
            <span className="block text-[12.5px] font-bold text-violet-300">{pr.label}</span>
            <span className="block text-[10.5px] text-slate-400">{pr.sub}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ControlPanel({ config, params, setParams, onShock, onReset, onPreset }) {
  const set = (key) => (v) => setParams((p) => ({ ...p, [key]: v }));
  const SHOCKS = typeof config.SHOCKS === 'function' ? config.SHOCKS(params) : config.SHOCKS;
  const SLIDERS = typeof config.SLIDERS === 'function' ? config.SLIDERS(params) : config.SLIDERS;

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

      {config.key === 'islm' && (
          <RegimeToggle
            label="Régime"
            value={params.regime}
            onChange={set('regime')}
            options={[
              { key: 'flottant', label: 'Change flottant', sub: "Mundell-Fleming : le change s'ajuste, l'IS glisse" },
              { key: 'fixe', label: 'Change fixe', sub: "Parité défendue : la masse monétaire devient endogène" },
              { key: 'ferme', label: 'Économie fermée (IS-LM)', sub: 'Sans BP : équilibre interne IS ∩ LM uniquement' },
            ]}
          />
      )}

      {config.PRESETS && <PresetButtons presets={config.PRESETS} onPreset={onPreset} />}

      {config.key === 'phillips' && (
        <>
          <RegimeToggle
            label="Régime des anticipations"
            value={params.regime}
            onChange={set('regime')}
            options={config.REGIMES}
          />
          {params.regime === 'rationnelle' && (
            <Checkbox
              label="Politique anticipée par les agents"
              checked={params.anticipe}
              onChange={(v) => setParams((p) => ({ ...p, anticipe: v }))}
              hint="Anticipée : verticalisation immédiate (Lucas). Non anticipée : effet réel transitoire."
            />
          )}
        </>
      )}

      {config.key === 'microfondations' && (
        <RegimeToggle
          label="Sous-modèle"
          value={params.mode}
          onChange={(v) => setParams((p) => ({ ...p, mode: v, choc: null }))}
          options={[
            { key: 'fisher', label: 'Fisher / Friedman', sub: 'Consommation intertemporelle et lissage' },
            { key: 'tobin', label: 'q de Tobin', sub: "Investissement piloté par la valeur boursière" },
            { key: 'beveridge', label: 'Beveridge (DMP)', sub: 'Appariement sur le marché du travail' },
          ]}
        />
      )}

      {config.key === 'microfondations' && params.mode === 'fisher' && (
        <Checkbox
          label="Contrainte de liquidité (C1 ≤ Y1)"
          checked={params.contrainte}
          onChange={(v) => setParams((p) => ({ ...p, contrainte: v }))}
          hint="Sans accès au crédit, la consommation de période 1 ne peut excéder le revenu courant : le lissage est cassé."
        />
      )}

      <div className="mb-4 grid grid-cols-1 gap-x-5 sm:grid-cols-2">
        {SLIDERS.map((s) => (
          <div key={s.key} className={s.full ? 'sm:col-span-2' : undefined}>
            <Slider label={s.label} value={params[s.key]} min={s.min} max={s.max} step={s.step}
              onChange={set(s.key)} format={s.format} hint={s.hint} />
          </div>
        ))}
      </div>

      <div className="border-t border-slate-800 pt-3">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Déclencher un choc</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {SHOCKS.map((s) => (
            <ShockButton key={s.type} type={s.type} label={s.label} sub={s.sub}
              color={s.color} onClick={() => onShock(s.type)} />
          ))}
        </div>
      </div>
    </div>
  );
}
