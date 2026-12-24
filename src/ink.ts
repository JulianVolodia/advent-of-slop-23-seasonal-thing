// The pen strokes every drawing on the page is made of. All of them return SVG as text.

export const INK = '#0f1412';

/** Repeatable random numbers, so a drawing looks the same on every visit. */
export const dice =
  (seed: number) =>
  (): number =>
    (seed = (seed * 16807) % 2147483647) / 2147483647;

/** A filled shape with an ink outline. */
export const shape = (d: string, fill: string, width = 6): string =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"/>`;

/** A filled shape without an outline. */
export const flat = (d: string, fill: string, more = ''): string => `<path d="${d}" fill="${fill}" ${more}/>`;

export const stroke = (d: string, width = 5, color = INK): string =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const dot = (x: number, y: number, r: number, fill: string, width = 5): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;

/** An arm, a finger, a cane: a thick line with an ink edge. */
export const limb = (d: string, color: string, width: number): string =>
  stroke(d, width + 12) + stroke(d, width, color);

export const at = (x: number, y: number, inner: string, scale = 1, flip = false): string =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})">${inner}</g>`;

export type Root = [x: number, y: number, length: number, angle: number, width: number];

/** Bare branches. The forest and the antlers both come from here, which is why one can hide in the other. */
export const grow = (roots: Root[], seed: number, depth = 5, color = INK): string => {
  const rnd = dice(seed);
  const strokes = new Map<string, string>();
  const branch = (x: number, y: number, length: number, angle: number, width: number, left: number): void => {
    const x2 = x + Math.cos(angle) * length;
    const y2 = y + Math.sin(angle) * length;
    const key = Math.max(1, width).toFixed(0);
    strokes.set(key, `${strokes.get(key) ?? ''}M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`);
    if (left === 0) return;
    const forks = rnd() > 0.68 ? 3 : 2;
    for (let i = 0; i < forks; i++) {
      const spread = (i / (forks - 1) - 0.5) * 1.05 + (rnd() - 0.5) * 0.45;
      branch(x2, y2, length * (0.6 + rnd() * 0.24), angle + spread, width * 0.64, left - 1);
    }
  };
  for (const [x, y, length, angle, width] of roots) branch(x, y, length, angle, width, depth);
  return [...strokes].map(([width, d]) => stroke(d, Number(width), color)).join('');
};

/** A row of flames standing on `base`, in three colours. */
export const flames = (from: number, to: number, base: number, height: number, seed: number): string => {
  const rnd = dice(seed);
  const row = (color: string, tall: number, wide: number): string => {
    let out = '';
    for (let x = from; x <= to; x += wide * 0.8) {
      const h = height * tall * (0.6 + rnd() * 0.55);
      const lean = (rnd() - 0.5) * wide;
      const d = `M${x - wide} ${base}C${x - wide} ${base - h * 0.42} ${x + lean - wide * 0.3} ${base - h * 0.5} ${x + lean} ${base - h}C${x + lean + wide * 0.1} ${base - h * 0.62} ${x + wide} ${base - h * 0.4} ${x + wide} ${base}Z`;
      out += flat(d, color, `class="flame" style="animation-delay:${(-rnd() * 2).toFixed(2)}s"`);
    }
    return out;
  };
  return row('#d8321f', 1, 62) + row('#f08a24', 0.72, 48) + row('#fbdf8a', 0.42, 34);
};

/** The jagged star behind a bang. */
export const burst = (x: number, y: number, r: number, points: number, seed: number, fill: string): string => {
  const rnd = dice(seed);
  const corners = Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * Math.PI * 2;
    const reach = i % 2 ? r * (0.48 + rnd() * 0.12) : r * (0.82 + rnd() * 0.3);
    return `${(x + Math.cos(a) * reach).toFixed(0)} ${(y + Math.sin(a) * reach).toFixed(0)}`;
  });
  return shape(`M${corners.join('L')}Z`, fill, 8);
};
