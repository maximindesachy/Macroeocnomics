import React from 'react';

export function Slider({ label, value, min, max, step, onChange, format, hint }) {
  return (
    <div className="mb-3">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <label className="text-[13px] font-medium text-slate-300">{label}</label>
        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[12px] font-semibold text-amber-300">
          {format ? format(value) : value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
      {hint && <p className="mt-1 text-[11px] leading-snug text-slate-500">{hint}</p>}
    </div>
  );
}

export function ShockButton({ type, label, sub, onClick, color }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn-shock ${color} hover:brightness-125 active:scale-[0.98]`}
    >
      <span className="block">{label}</span>
      <span className="block text-[10.5px] font-normal opacity-80">{sub}</span>
    </button>
  );
}
