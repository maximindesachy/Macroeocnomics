export const NAIRU_DEFAULTS = {
  mu: 0.25,
  b: 0.9,
  k: 0.02,
  Al: 1,
};

export function nairuSolve(p) {
  const wPS = p.Al / (1 + p.mu);
  const wWS = (u) => p.b - p.k * u;
  const uN = Math.max(0.5, (p.b - wPS) / p.k);
  return {
    wPS, wWS, uN,
    ws: wWS,
    ps: () => wPS,
  };
}

export function nairuBaseline() {
  return nairuSolve({ ...NAIRU_DEFAULTS }).uN;
}

export function nairuPath(p, steps = 20) {
  const uN = nairuSolve(p).uN;
  const u0 = nairuSolve({ ...NAIRU_DEFAULTS }).uN;
  const out = [];
  let u = u0;
  for (let i = 0; i <= steps; i++) {
    out.push({ step: i, u, uN });
    u += 0.25 * (uN - u);
  }
  return out;
}

export function applyShockNairu(p, type) {
  const next = { ...p };
  if (type === 'petrolier') next.mu = +(p.mu + 0.1).toFixed(2);
  if (type === 'emploi') next.b = +(p.b - 0.03).toFixed(2);
  if (type === 'technologie') next.Al = +(p.Al + 0.06).toFixed(2);
  return next;
}
