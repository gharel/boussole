/** Graduations rondes entre deux bornes ; en logarithmique, 1, 2 et 5 (ou 1 seul sur une grande étendue). */
export function graduations(mini: number, maxi: number, log = false): number[] {
  const g: number[] = [];
  if (log) {
    const [a, b] = [Math.log10(mini), Math.log10(maxi)];
    for (let e = Math.floor(a); e <= b; e++) {
      for (const m of b - a > 2.2 ? [1] : [1, 2, 5]) {
        const v = m * 10 ** e;
        if (v >= mini && v <= maxi) g.push(v);
      }
    }
    return g;
  }
  const r = (maxi - mini) / 4;
  if (r <= 0) return [mini];
  const p = 10 ** Math.floor(Math.log10(r));
  const pas = ([1, 2, 2.5, 5, 10].find((m) => m * p >= r) ?? 10) * p;
  for (let k = Math.ceil(mini / pas - 1e-9); k * pas <= maxi + pas * 1e-9; k++) g.push(k * pas || 0);
  return g;
}
