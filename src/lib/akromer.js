export const AK_DEFAULTS = {
  s: 0.25,
  A: 0.3,
  delta: 0.05,
  sR: 0.05,
  theta: 0.5,
};

export function akSolve(p) {
  const g = p.s * p.A - p.delta + p.theta * p.sR;
  const Y0 = 100;
  const T = 40;
  const ref = { ...AK_DEFAULTS };
  const gRef = ref.s * ref.A - ref.delta + ref.theta * ref.sR;
  const path = [];
  for (let t = 0; t <= T; t++) {
    path.push({
      step: t,
      y: +(Y0 * Math.pow(1 + g, t)).toFixed(1),
      yRef: +(Y0 * Math.pow(1 + gRef, t)).toFixed(1),
    });
  }
  return { g, gRef, path, T, gSolowTerm: p.s * p.A - p.delta, gRomerTerm: p.theta * p.sR };
}

export function applyShockAk(p, type) {
  const next = { ...p };
  if (type === 'epargne') next.s = Math.min(0.5, +(p.s + 0.05).toFixed(2));
  if (type === 'innovation') next.A = +(p.A + 0.03).toFixed(2);
  if (type === 'rd') next.sR = Math.min(0.2, +(p.sR + 0.03).toFixed(2));
  return next;
}
