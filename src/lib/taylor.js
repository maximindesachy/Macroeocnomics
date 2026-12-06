export const TAYLOR_DEFAULTS = {
  pi: 2,
  piStar: 2,
  phiPi: 1.5,
  phiY: 0.5,
  gap: 0,
  rStar: 1,
};

export function taylorSolve(p) {
  const rule = (pi) => p.rStar + pi + p.phiPi * (pi - p.piStar) + p.phiY * p.gap;
  const i0 = rule(p.pi);
  const iEff = Math.max(0, i0);
  const r = iEff - p.pi;
  const piZLB = (p.phiPi * p.piStar - p.rStar - p.phiY * p.gap) / (1 + p.phiPi);
  return {
    rule, i0, iEff, r, piZLB,
    zlbBind: i0 < 0,
  };
}

export function taylorPath(p, steps = 24) {
  const { rule } = taylorSolve(p);
  const out = [];
  for (let i = 0; i <= steps; i++) {
    const pi = -2 + (i / steps) * 12;
    const iEff = Math.max(0, rule(pi));
    out.push({ step: +pi.toFixed(1), pi, i: iEff, r: iEff - pi });
  }
  return out;
}

export function applyShockTaylor(p, type) {
  const next = { ...p };
  if (type === 'demande') next.gap = +(p.gap - 3).toFixed(1);
  if (type === 'petrolier') next.pi = +(p.pi + 2).toFixed(1);
  if (type === 'desinflation') next.pi = +(p.pi - 3).toFixed(1);
  return next;
}
