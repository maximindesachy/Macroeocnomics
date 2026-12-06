export const SOLOW_DEFAULTS = {
  s: 0.25,
  alpha: 0.35,
  n: 0.01,
  delta: 0.06,
  A: 1,
};

export function solowSolve(p) {
  const kStar = Math.pow((p.s * p.A) / (p.n + p.delta), 1 / (1 - p.alpha));
  const yStar = p.A * Math.pow(kStar, p.alpha);
  const cStar = (1 - p.s) * yStar;
  const kGold = Math.pow((p.A * p.alpha) / (p.n + p.delta), 1 / (1 - p.alpha));
  const cGold = p.A * Math.pow(kGold, p.alpha) - (p.n + p.delta) * kGold;
  return {
    kStar, yStar, cStar, kGold, cGold, sGold: p.alpha,
    A: p.A, s: p.s, n: p.n, delta: p.delta,
    prod: (k) => p.A * Math.pow(k, p.alpha),
    inv: (k) => p.s * p.A * Math.pow(k, p.alpha),
    breakeven: (k) => (p.n + p.delta) * k,
  };
}

export function solowBaselineK() {
  return solowSolve({ ...SOLOW_DEFAULTS }).kStar;
}

export function solowPath(p, k0, steps = 30) {
  const out = [];
  let k = k0;
  for (let i = 0; i <= steps; i++) {
    out.push({ step: i, k });
    k = k + p.s * p.A * Math.pow(k, p.alpha) - (p.n + p.delta) * k;
    if (!(k > 0)) k = 1e-4;
  }
  return out;
}

export function applyShockSolow(p, type) {
  const next = { ...p };
  if (type === 'epargne') next.s = Math.min(0.6, +(p.s + 0.05).toFixed(2));
  if (type === 'demographique') next.n = +(p.n + 0.005).toFixed(3);
  if (type === 'petrolier') next.A = +(p.A * 0.9).toFixed(2);
  return next;
}
