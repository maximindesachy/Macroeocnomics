export const PHILLIPS_DEFAULTS = {
  beta: 0.7,
  lambda: 0.6,
  uN: 7,
  uTarget: 7,
  nu: 0,
  t: 0,
};

const PI0 = 2;

export function phillipsSolve(p) {
  const gap = -p.beta * (p.uTarget - p.uN) + p.nu;
  let piE = PI0;
  let pi = PI0 + gap;
  const history = [{ step: 0, pi, piE }];
  const T = Math.round(p.t);
  for (let i = 1; i <= T; i++) {
    piE += p.lambda * (pi - piE);
    pi = piE + gap;
    history.push({ step: i, pi, piE });
  }
  const cur = history[T];
  const pcCurve = (u) => cur.piE - p.beta * (u - p.uN) + p.nu;
  const pcImpact = (u) => PI0 - p.beta * (u - p.uN) + p.nu;
  return { gap, PI0, cur, history, pcCurve, pcImpact };
}

export function phillipsPath(p, steps = 30) {
  const probe = { ...p, t: steps };
  return phillipsSolve(probe).history;
}

export function applyShockPhillips(p, type) {
  const next = { ...p };
  if (type === 'demande') next.uTarget = Math.max(3, p.uTarget - 2);
  if (type === 'rigueur') next.uTarget = Math.min(12, p.uTarget + 2);
  if (type === 'petrolier') next.nu = +(p.nu + 2).toFixed(1);
  next.t = 0;
  return next;
}
