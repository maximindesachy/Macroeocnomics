export const DOMAR_DEFAULTS = {
  s: 0.2,
  sigma: 0.4,
  gd: 0.03,
};

export function domarSolve(p) {
  const gC = p.s * p.sigma;
  const Y0 = 100;
  const T = 20;
  const path = [];
  for (let t = 0; t <= T; t++) {
    path.push({
      step: t,
      capacite: +(Y0 * Math.pow(1 + gC, t)).toFixed(1),
      demande: +(Y0 * Math.pow(1 + p.gd, t)).toFixed(1),
    });
  }
  return { gC, gd: p.gd, gap: p.gd - gC, path, T };
}

export function domarBaselineG() {
  const d = DOMAR_DEFAULTS;
  return d.s * d.sigma;
}

export function applyShockDomar(p, type) {
  const next = { ...p };
  if (type === 'epargne') next.s = Math.min(0.4, +(p.s + 0.05).toFixed(2));
  if (type === 'productif') next.sigma = +(p.sigma + 0.05).toFixed(2);
  if (type === 'relance') next.gd = +(p.gd + 0.01).toFixed(3);
  return next;
}
