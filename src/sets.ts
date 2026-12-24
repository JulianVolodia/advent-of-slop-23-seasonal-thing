// The places of the story, 1600 by 900. Each has a back layer, falling snow, and a front layer.

import { INK, at, burst, dice, dot, flames, flat, grow, limb, shape, stroke, type Root } from './ink';
import { alarmClock, figure, type Pose, type Who } from './people';

const UP = -Math.PI / 2;

/** Where the customers sit: six stools along the counter. */
export const STOOLS = [190, 440, 690, 940, 1190, 1430] as const;
export const COUNTER = 652;

export type Prop = 'cups' | 'sixth cup' | 'case' | 'open case' | 'pie' | 'broken pie' | 'radio' | 'money' | 'tree';

export interface DinerLook {
  /** How much of the window the snow covers, 0 to 100. It only ever rises, so it tells the time. */
  snow: number;
  /** Until a bullet stops it at 11:17. */
  clock: [hour: number, minute: number] | 'shot';
  stools: Partial<Record<Who, 1 | 2 | 3 | 4 | 5 | 6>>;
  poses?: Partial<Record<Who, Pose>>;
  /** Moves somebody off their stool, in pixels. */
  shift?: Partial<Record<Who, [x: number, y: number]>>;
  props?: Prop[];
  /** Coloured bulbs, lamps and the neon sign. */
  lit?: boolean;
  /** Leaves the neon sign out. */
  unsigned?: boolean;
  /** Somebody stands outside, behind the empty stool. */
  watched?: boolean;
}

export interface Layers {
  back: string;
  front: string;
}

const defs = `<defs>
  <pattern id="tone" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="4" cy="4" r="2.5" fill="${INK}" fill-opacity=".62"/></pattern>
  <radialGradient id="cone" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffd36b" stop-opacity=".5"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
</defs>`;

const drift = (percent: number): string => {
  const y = 560 - percent * 4.4;
  const wave = `C180 ${y - 26} 330 ${y + 22} 520 ${y}S860 ${y - 30} 1050 ${y - 4}S1420 ${y + 26} 1600 ${y - 12}`;
  return (
    flat(`M0 ${y}${wave}V600H0Z`, '#a9c9bf') +
    stroke(`M0 ${y}${wave}`, 12, '#eef6ee') +
    flat(`M0 ${y + 70}C240 ${y + 40} 420 ${y + 110} 700 ${y + 70}S1240 ${y + 40} 1600 ${y + 84}V600H0Z`, '#8fb5ab')
  );
};

const trees = (base: number, seed: number, count: number, size: number, color: string): string => {
  const rnd = dice(seed);
  const roots: Root[] = Array.from({ length: count }, (_, i) => [
    ((i + 0.2 + rnd() * 0.6) / count) * 1600,
    base,
    size * (0.7 + rnd() * 0.6),
    UP + (rnd() - 0.5) * 0.2,
    size * 0.17,
  ]);
  return grow(roots, seed + 1, 5, color);
};

const wallClock = (time: DinerLook['clock']): string => {
  const [hour, minute] = time === 'shot' ? [11, 17] : time;
  const hand = (turn: number, length: number, width: number): string => {
    const a = turn * Math.PI * 2 - Math.PI / 2;
    return stroke(`M0 0L${(Math.cos(a) * length).toFixed(1)} ${(Math.sin(a) * length).toFixed(1)}`, width);
  };
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return `M${(c * 34).toFixed(1)} ${(s * 34).toFixed(1)}L${(c * 40).toFixed(1)} ${(s * 40).toFixed(1)}`;
  }).join('');
  const hole =
    dot(15, 13, 8, INK, 0) + stroke('M15 13L40 26M15 13L30 38M15 13L4 42M15 13L36-6M15 13L-10 32M15 13L20-22', 2.5);
  return at(
    1065,
    206,
    dot(0, 0, 50, '#1d1b1f', 6) +
      dot(0, 0, 44, '#fbf1d2', 0) +
      stroke(ticks, 3) +
      hand((hour + minute / 60) / 12, 22, 7) +
      hand(minute / 60, 33, 5) +
      (time === 'shot' ? hole : ''),
  );
};

const cup = (x: number): string =>
  at(
    x,
    COUNTER - 6,
    shape('M22-26C46-30 46 0 18-4L20-12C32-12 32-20 22-18Z', '#fbf5e2', 5) +
      shape('M-24-34H24L19 4H-19Z', '#fbf5e2', 5) +
      stroke('M-21-22H21', 4, '#3f9a68'),
  );

const props: Record<Prop, string> = {
  cups: [252, 502, 752, 1252, 1352].map(cup).join(''),
  'sixth cup':
    cup(940) +
    [0, 1, 2, 3, 4]
      .map((i) => at(998 + i * 7, COUNTER - 5 - i * 5, shape('M-13-9H13V9H-13Z', '#fbf1d2', 3), 1))
      .join(''),
  case: at(
    1500,
    COUNTER + 4,
    stroke('M-26-92V-108H26V-92', 9) +
      shape('M-88-92H88V0H-88Z', '#8a5530') +
      stroke('M-58-92V0M58-92V0', 9, '#5d3a20') +
      shape('M-44-66H44V-24H-44Z', '#fbf1d2', 4) +
      `<text x="0" y="-37" text-anchor="middle" font-family="Anton" font-size="23" fill="${INK}">CRANE</text>`,
  ),
  'open case': at(
    1470,
    COUNTER + 4,
    shape('M-120-160L112-170L104-60H-112Z', '#5d3a20') +
      [-82, -28, 28, 82].map((x, i) => at(x, -92 - (i % 2) * 18, alarmClock, 0.62)).join('') +
      [-56, 2, 58].map((x, i) => at(x, -52 - (i % 2) * 8, alarmClock, 0.62)).join('') +
      shape('M-118-52H112V0H-118Z', '#8a5530') +
      stroke('M-70-52V0M66-52V0', 9, '#5d3a20'),
  ),
  pie: at(
    1078,
    COUNTER + 2,
    shape('M-58-14H58L46 0H-46Z', '#cfd8cf', 5) +
      shape('M-42-16C-44-44 44-44 42-16Z', '#d98a35', 5) +
      stroke('M-20-36l8 12M0-39v14M20-36l-8 12', 3, '#7d3b14') +
      `<path d="M-52-14V-52C-52-98 52-98 52-52V-14Z" fill="#dff1ea" fill-opacity=".32" stroke="${INK}" stroke-width="5"/>` +
      dot(0, -92, 8, '#cfd8cf', 4) +
      stroke('M-36-58C-34-70-26-76-16-79', 5, '#ffffff'),
  ),
  'broken pie': at(
    1078,
    COUNTER + 2,
    shape('M-58-14H58L46 0H-46Z', '#cfd8cf', 5) +
      shape('M-46-14C-50-30-20-40-8-26C0-46 30-34 26-24C44-34 56-18 44-14Z', '#d98a35', 5) +
      `<g fill="#dff1ea" fill-opacity=".75" stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M-54-14V-50L-40-34L-34-60L-26-14Z"/><path d="M52-14V-40L40-22L30-14Z"/><path d="M-96 2l18-14l10 12ZM78 2l10-20l14 18Z"/></g>`,
  ),
  radio: at(
    940,
    COUNTER + 4,
    shape('M-98 0V-74C-98-128-62-142 0-142C62-142 98-128 98-74V0Z', '#7a3a20') +
      shape('M-80-12V-74C-80-112-52-124 0-124C52-124 80-112 80-74V-12Z', '#a4522c', 4) +
      `<g class="dial">${shape('M-58-72C-58-104 58-104 58-72Z', '#ffcf63', 4)}</g>` +
      stroke('M-40-78l4-8M-20-80l2-12M0-80v-14M20-80l-2-12M40-78l-4-8', 3) +
      stroke('M0-74L22-94', 4, '#d8321f') +
      stroke('M-60-58H60M-60-46H60M-60-34H60M-60-22H60', 5, '#5a2513') +
      dot(-66, -22, 11, '#f1e6c8', 4) +
      dot(66, -22, 11, '#f1e6c8', 4),
  ),
  money: at(
    842,
    COUNTER + 6,
    shape('M-70 0C-92-40-70-92-22-88C-10-112 26-112 34-86C78-86 92-34 66 0Z', '#b3281b') +
      shape('M-16-90C-20-116 38-118 32-88C16-80 0-80-16-90Z', '#fbf5e2', 5) +
      shape('M-20-70L6-30L-8 0H-44Z', '#4a0f0a', 4) +
      [
        [-54, -4, -12],
        [-28, -8, 9],
        [2, -3, -5],
        [34, -8, 14],
        [66, -2, -8],
        [96, -6, 6],
      ]
        .map(([x, y, turn]) =>
          at(
            x ?? 0,
            y ?? 0,
            `<g transform="rotate(${turn})">${shape('M-24-9H24V9H-24Z', '#9cc08a', 3)}${flat('M-6-9H6V9H-6Z', '#fbf1d2')}</g>`,
          ),
        )
        .join(''),
  ),
  tree: at(
    40,
    COUNTER + 2,
    shape('M-14-24H14V0H-14Z', '#7a3a20', 5) +
      shape('M0-170L46-96H28L58-22H-58L-28-96H-46Z', '#2a7a4b') +
      dot(-16, -62, 7, '#d8321f', 3) +
      dot(20, -44, 7, '#f0a92e', 3) +
      dot(6, -104, 7, '#fbf1d2', 3) +
      flat('M0-192L6-176L22-172L6-166L0-150L-6-166L-22-172L-6-176Z', '#f0a92e'),
  ),
};

const bulbs = (lit: boolean): string => {
  const colors = ['#d8321f', '#f0a92e', '#4fae73', '#fbf1d2'];
  const wire = Array.from({ length: 8 }, (_, i) => `M${i * 200} 92Q${i * 200 + 100} 140 ${i * 200 + 200} 92`).join('');
  const lamps = Array.from({ length: 40 }, (_, i) => {
    const t = (i % 5) / 5 + 0.1;
    const x = Math.floor(i / 5) * 200 + t * 200;
    const y = 92 + 4 * 24 * t * (1 - t) + 9;
    const glow = lit ? `class="bulb" style="animation-delay:${-(i % 7) * 0.45}s"` : 'opacity=".35"';
    return `<ellipse cx="${x}" cy="${y.toFixed(1)}" rx="7" ry="10" fill="${colors[i % 4]}" stroke="${INK}" stroke-width="3" ${glow}/>`;
  });
  return stroke(wire, 4, '#12302a') + lamps.join('');
};

const lamp = (x: number, y: number, i: number): string =>
  `<g class="lamp" data-lamp="${i}">` +
  flat(`M${x - 50} ${y}L${x - 200} 700H${x + 200}L${x + 50} ${y}Z`, 'url(#cone)', 'class="glow"') +
  stroke(`M${x} 0V${y - 48}`, 5) +
  `<ellipse class="glow" cx="${x}" cy="${y}" rx="38" ry="12" fill="#fff0b8"/>` +
  shape(`M${x - 60} ${y}C${x - 52} ${y - 40} ${x - 24} ${y - 52} ${x} ${y - 52}S${x + 52} ${y - 40} ${x + 60} ${y}Z`, '#2a7a4b') +
  '</g>';

export const diner = (look: DinerLook): Layers => {
  const lit = look.lit ?? true;
  const cast = (Object.keys(look.stools) as Who[]).map((who) => {
    const [dx, dy] = look.shift?.[who] ?? [0, 0];
    return figure(who, look.poses?.[who] ?? {}, (STOOLS[(look.stools[who] ?? 1) - 1] ?? 0) + dx, COUNTER + dy);
  });
  const pillar = (x: number): string =>
    shape(`M${x} 88H${x + 60}V600H${x}Z`, '#8d2417') + stroke(`M${x + 16} 100V590M${x + 44} 100V590`, 3, '#5c150d');
  const sign = look.unsigned
    ? ''
    : lit
    ? `<g class="neon" transform="translate(1630 0) scale(-1 1)" font-family="Anton" font-size="128" text-anchor="middle" fill="none"><text x="815" y="262" textLength="330" stroke="#ff4a26" stroke-width="16" opacity=".28">DINER</text><text x="815" y="262" textLength="330" stroke="#ff6a45" stroke-width="7">DINER</text><text x="815" y="262" textLength="330" stroke="#ffe0cf" stroke-width="2.5">DINER</text></g>`
    : `<g transform="translate(1630 0) scale(-1 1)" font-family="Anton" font-size="128" text-anchor="middle" fill="none"><text x="815" y="262" textLength="330" stroke="#1c3a34" stroke-width="7">DINER</text></g>`;
  return {
    back:
      `<defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c2a26"/><stop offset=".65" stop-color="#1f5647"/><stop offset="1" stop-color="#5f8a55"/></linearGradient></defs>` +
      flat('M0 0H1600V620H0Z', 'url(#night)') +
      trees(566, 41, 13, 62, '#0c211e') +
      (look.watched ? at(926, 420, thing() + stare, 0.46) : '') +
      drift(look.snow),
    front:
      defs +
      sign +
      shape('M-10-10H1610V92H-10Z', '#7a2015') +
      flat('M0 66H1600V78H0Z', '#f1e3b8') +
      bulbs(lit) +
      pillar(535) +
      pillar(1035) +
      shape('M-20 88H22V600H-20ZM1578 88H1620V600H1578Z', '#8d2417') +
      shape('M-10 556H1610V586H-10Z', '#f1e3b8') +
      wallClock(look.clock) +
      shape('M-10 586H1610V680H-10Z', '#8d2417') +
      stroke(Array.from({ length: 27 }, (_, i) => `M${i * 60 + 20} 592V676`).join(''), 4, '#5c150d') +
      // It stands up here, behind everybody, when the time comes.
      '<g id="thing"></g>' +
      cast.map((c) => c.body).join('') +
      (lit ? lamp(315, 152, 0) + lamp(815, 66, 1) + lamp(1315, 152, 2) : '') +
      shape(`M-10 ${COUNTER}H1610V${COUNTER + 28}H-10Z`, '#c98336') +
      stroke(`M0 ${COUNTER + 9}H1600`, 4, '#efb765') +
      shape(`M-10 ${COUNTER + 28}H1610V${COUNTER + 52}H-10Z`, '#a9bab2') +
      stroke(`M0 ${COUNTER + 37}H1600`, 4, '#eef6ee') +
      flat(`M0 ${COUNTER + 54}H1600V900H0Z`, '#241612') +
      stroke(`M0 ${COUNTER + 130}H1600`, 8, '#4a2a1d') +
      (look.props ?? []).map((p) => props[p]).join('') +
      cast.map((c) => c.front).join('') +
      '<g id="breath"></g><g id="blaze"></g><g id="blast"></g><g id="aim"></g>',
  };
};

/** The thing itself: a shape with the forest on its head, drawn around (0, 0). Its eyes are separate, see `stare`. */
export const thing = (): string =>
  grow(
    [
      [-58, -96, 118, UP - 0.62, 30],
      [58, -96, 118, UP + 0.62, 30],
    ],
    77,
    6,
  ) +
  `<path d="M-520 520C-470 210-330 90-150 50C-118 30-106-6-104-52C-102-116-52-150 0-150S102-116 104-52C106-6 118 30 150 50C330 90 470 210 520 520Z" fill="${INK}" stroke="#2d5a4c" stroke-width="5"/>`;

/** The eyes go on top of the darkness, so that they glow in it. */
export const stare =
  '<g fill="#ffcf4a" opacity=".3"><ellipse cx="-40" cy="-62" rx="32" ry="22"/><ellipse cx="40" cy="-62" rx="32" ry="22"/></g>' +
  '<g fill="#fff0a8"><ellipse cx="-40" cy="-62" rx="17" ry="10"/><ellipse cx="40" cy="-62" rx="17" ry="10"/></g>';

const wheel = (x: number, r: number): string => dot(x, -r, r, '#1d1b1f', 5) + dot(x, -r, r * 0.45, '#b6c4bd', 4);

export const hearse =
  flat('M-6-52L-420-2H-160L-6-36Z', '#ffe9a0', 'opacity=".5"') +
  shape(
    'M0-34C2-62 30-68 74-72L118-124C124-132 132-136 142-136H372C392-136 402-126 404-108L410-36C410-28 404-24 394-24H16C6-24 0-28 0-34Z',
    '#1f2423',
  ) +
  shape('M128-116H178V-78H98Z', '#ffcf63', 5) +
  shape('M194-118H376V-78H194Z', '#cbb27a', 5) +
  stroke('M214-116C222-104 214-92 220-80M246-116C254-104 246-92 252-80M278-116C286-104 278-92 284-80M310-116C318-104 310-92 316-80M342-116C350-104 342-92 348-80', 4, '#7a2015') +
  stroke('M8-46H404', 4, '#b6c4bd') +
  dot(6, -52, 9, '#fff0b8', 4) +
  wheel(86, 29) +
  wheel(326, 29);

export const coupe =
  shape(
    'M0-30C0-54 20-60 48-62L88-106C94-112 100-114 110-114H176C190-114 198-108 204-96L220-62C246-60 262-52 262-32C262-24 256-20 248-20H12C4-20 0-24 0-30Z',
    '#3f9a68',
  ) +
  shape('M92-94H132V-64H66Z', '#dff1ea', 5) +
  shape('M144-94H178L194-64H144Z', '#dff1ea', 5) +
  dot(256, -44, 9, '#fff0b8', 4) +
  wheel(58, 24) +
  wheel(206, 24);

export const rig =
  shape('M250-300H760V-44H250Z', '#f1e3b8') +
  flat('M253-190H757V-150H253Z', '#d8321f') +
  `<text x="505" y="-214" text-anchor="middle" font-family="Anton" font-size="58" fill="${INK}" textLength="380">NORTH STAR</text>` +
  shape('M0-48V-150L52-164L84-262C88-272 94-276 104-276H238V-40H8C2-40 0-42 0-48Z', '#d8321f') +
  shape('M104-250H176V-170H78Z', '#ffcf63', 5) +
  stroke('M190-250V-60M214-300V-340', 5) +
  stroke('M8-136H44M8-118H44M8-100H44M8-82H44', 5, '#b6c4bd') +
  dot(8, -66, 12, '#fff0b8', 4) +
  stroke('M222-290V-352', 16, '#b6c4bd') +
  wheel(62, 38) +
  wheel(196, 38) +
  wheel(560, 38) +
  wheel(660, 38);

// The page of text covers the lower part of the picture, so everything on the ground stands a little higher.
const RAISE = '<g transform="translate(0 -56)">';

export const road = (): Layers => {
  const pump = (x: number): string =>
    at(
      x,
      640,
      shape('M-36-136C-36-158 36-158 36-136V0H-36Z', '#d8321f') +
        shape('M-24-124H24V-84H-24Z', '#fbf1d2', 4) +
        stroke('M-12-100L8-112M36-90C66-90 62-20 48-14', 5) +
        dot(0, -180, 26, '#fff0b8', 5) +
        flat('M0-196L5-185L16-180L5-175L0-164L-5-175L-16-180L-5-185Z', '#d8321f'),
    );
  return {
    back:
      `<defs><linearGradient id="storm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#091f1c"/><stop offset=".55" stop-color="#1f5647"/><stop offset="1" stop-color="#8aa05a"/></linearGradient></defs>` +
      flat('M0 0H1600V900H0Z', 'url(#storm)') +
      RAISE +
      flat('M-20 500L150 286L262 392L470 190L640 416L806 262L980 440L1180 206L1360 392L1500 280L1640 450V720H-20Z', '#2b5f55') +
      flat(
        'M150 286L108 338L132 330L146 352L166 328L186 342L196 330ZM470 190L406 266L432 256L452 288L476 254L500 284L520 254L536 270ZM806 262L770 298L792 292L806 312L822 290L838 296ZM1180 206L1120 278L1146 268L1166 300L1188 264L1212 292L1230 262L1248 274ZM1500 280L1466 314L1486 308L1500 326L1518 306L1536 318Z',
        '#c9ded4',
      ) +
      trees(610, 57, 11, 78, '#081a17') +
      flat('M-10 612C260 570 620 628 960 600S1400 580 1610 612V1000H-10Z', '#d5e6dd') +
      flat('M-10 716C330 670 760 748 1100 706S1460 690 1610 716V1000H-10Z', '#a9cbc1') +
      // The Polaris.
      stroke('M150 400V330M470 400V330', 9) +
      `<text x="310" y="376" text-anchor="middle" font-family="Anton" font-size="104" textLength="430" fill="#ff5a36" stroke="${INK}" stroke-width="5" paint-order="stroke" class="neon">POLARIS</text>` +
      flat('M310 178L322 214L358 226L322 238L310 274L298 238L262 226L298 214Z', '#ffcf63', 'class="neon"') +
      shape('M36 640V432C36 410 50 400 70 400H590C612 400 626 412 626 432V640Z', '#b6c4bd') +
      flat('M39 548H623V568H39Z', '#d8321f') +
      shape('M66 440H206V534H66ZM222 440H362V534H222ZM378 440H518V534H378Z', '#ffcf63', 6) +
      flat('M100 534c0-34 40-34 40 0ZM270 534c0-38 44-38 44 0ZM420 534c0-30 36-30 36 0Z', '#5c3a12') +
      shape('M536 446H606V640H536Z', '#7a2015') +
      shape('M548 460H594V540H548Z', '#ffcf63', 5) +
      shape('M22 404C120 372 540 372 640 404C644 416 636 420 626 418C420 400 240 400 38 418C24 420 18 414 22 404Z', '#f4faf4') +
      // The pumps, under their roof.
      stroke('M970 640V430', 16, '#b6c4bd') +
      shape('M830 408H1110V440H830Z', '#d8321f') +
      shape('M824 398C900 382 1040 382 1116 398V412H824Z', '#f4faf4', 5) +
      pump(900) +
      pump(1040) +
      '</g>',
    front:
      defs +
      RAISE +
      '<g id="rig"></g><g id="coupe"></g><g id="hearse"></g><g id="blaze"></g><g id="blast"></g><g id="hero"></g><g id="aim"></g></g>',
  };
};

export const blaze = (inside: boolean): string =>
  inside ? flames(-20, 1640, 720, 420, 91) : flames(850, 1110, 660, 330, 91);
export const blast = (x: number, y: number): string =>
  burst(x, y, 470, 15, 12, '#d8321f') + burst(x, y, 340, 13, 31, '#f0a92e') + burst(x, y, 200, 11, 5, '#fff6d6');

export const hero = (who: Who, pose: Pose = {}): string => {
  const f = figure(who, pose, 760, 770, 1.35);
  return f.body + f.front;
};

/** Four places in the back of the hearse, seen from the front seat. */
export const PLACES: Record<Who, number> = { ashby: 270, nick: 625, halvorsen: 985, crane: 1335, dale: 800 };

export const dawn = (alive: Who[], ear: boolean): Layers => {
  const cast = alive.map((who) =>
    figure(who, who === 'crane' ? { bare: true, still: true, ear } : who === 'nick' ? { splint: true } : {}, PLACES[who], 660, 1.06),
  );
  const pleats = (from: number, to: number): string =>
    Array.from({ length: Math.floor((to - from) / 26) }, (_, i) => `M${from + i * 26} 90C${from + i * 26 + 9} 220 ${from + i * 26 - 7} 360 ${from + i * 26} 520`).join('');
  return {
    back:
      `<defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b5a5a"/><stop offset=".5" stop-color="#d98b62"/><stop offset="1" stop-color="#ffdc94"/></linearGradient></defs>` +
      flat('M0 0H1600V700H0Z', 'url(#dawn)') +
      flat('M0 430L180 300L330 392L520 250L720 410L900 300L1090 420L1290 270L1450 380L1600 320V700H0Z', '#4a6a62') +
      flat('M0 470C300 440 560 486 860 462S1360 446 1600 474V700H0Z', '#f3dcc4') +
      `<g opacity=".8">${flat('M1120 400C1090 320 1180 280 1140 200C1110 130 1200 90 1170 20H1290C1300 100 1240 140 1260 220C1280 300 1200 330 1210 400Z', '#3b4a48')}</g>` +
      flames(1096, 1250, 470, 96, 14) +
      shape('M1070 474V440H1110L1120 420H1160V446H1210V430H1268V474Z', '#1d1b1f', 4),
    front:
      defs +
      `<path fill-rule="evenodd" d="M-10-10H1610V910H-10ZM150 120H700Q730 120 730 150V500H120V150Q120 120 150 120ZM900 120H1450Q1480 120 1480 150V500H870V150Q870 120 900 120Z" fill="#3a1214" stroke="${INK}" stroke-width="8"/>` +
      shape('M-10-10H132V540H-10ZM718-10H882V540H718ZM1468-10H1610V540H1468Z', '#7a2015') +
      stroke(pleats(6, 130) + pleats(732, 880) + pleats(1482, 1606), 4, '#4a0f0a') +
      stroke('M-10 88H1610', 14, '#f0a92e') +
      stroke('M-10 88H1610', 4) +
      shape('M-10 520H1610V910H-10Z', '#5a1a1c') +
      stroke(Array.from({ length: 14 }, (_, i) => `M${i * 120 + 20} 536V700`).join(''), 5, '#3a0d0f') +
      cast.map((c) => c.body + c.front).join('') +
      // One blanket.
      shape('M-10 672C200 636 420 690 640 660S1080 640 1300 672S1540 660 1610 668V910H-10Z', '#3f7f5b') +
      stroke('M-10 716C200 680 420 734 640 704S1080 684 1300 716S1540 704 1610 712M-10 790C200 754 420 808 640 778S1080 758 1300 790S1540 778 1610 786', 10, '#d9cf6a') +
      stroke(Array.from({ length: 14 }, (_, i) => `M${i * 120 + 30} 676V900`).join(''), 10, '#1f4a35') +
      '<g id="breath"></g><g id="aim"></g>',
  };
};

export type Closeup = 'cup' | 'clean cup' | 'window' | 'burn' | 'cut' | 'whole' | 'snow in dale' | 'snow in crane' | 'door';

const fingers: [d: string, width: number][] = [
  ['M668 640C628 610 590 560 566 506', 70],
  ['M716 520L684 330', 66],
  ['M782 500L774 276', 68],
  ['M848 508L866 306', 66],
  ['M906 540L946 382', 56],
];
const palmShape = 'M682 512C660 600 672 690 716 768H884C934 700 944 600 934 520C870 470 740 466 682 512Z';

const openHand = (color: string, sleeve: string, cuff: string): string =>
  limb('M800 930V800', sleeve, 196) +
  limb('M716 790H886', cuff, 40) +
  fingers.map(([d, width]) => stroke(d, width + 16)).join('') +
  shape(palmShape, color, 16) +
  fingers.map(([d, width]) => stroke(d, width, color)).join('') +
  flat(palmShape, color);

const palmLines = (color: string): string =>
  stroke('M706 610C760 566 850 566 916 590M700 650C770 612 850 640 880 700M716 560C770 610 770 700 748 750', 6, color);

const leather = '#3a2c22';
const skin = '#e6a373';
const burntGlove =
  openHand(leather, '#66743a', '#f1e6c8') +
  // Two fingertips have come through.
  stroke('M684 330L695 396', 62, skin) +
  stroke('M774 276L777 352', 64, skin) +
  stroke('M670 322q14-18 28-4M758 268q16-16 32 0', 4, '#a85f3c') +
  shape('M660 408L668 384L682 402L694 380L706 398L722 376L734 430L672 440Z', leather, 7) +
  shape('M740 366L750 342L762 362L776 338L790 360L802 340L814 384L744 396Z', leather, 7) +
  flat('M668 414L730 402L736 446L676 452ZM746 376L810 372L816 414L750 416Z', leather) +
  // The palm has not come through so well.
  shape(
    'M716 588L738 566L760 578L782 552L812 566L846 548L858 580L892 590L876 622L894 654L856 662L846 694L814 680L790 710L768 682L734 690L738 654L708 640L728 614Z',
    '#a63a26',
    8,
  ) +
  flat('M750 596L784 580L820 588L846 602L848 640L816 656L780 660L754 640Z', '#cf5f45') +
  stroke('M766 612l22 10l-8 20M806 602l16 18l20 4M790 640l18-6', 5, '#7d1c12') +
  // Seams, and the leather running like wax.
  stroke('M716 508L704 446M782 488L780 424M850 496L856 430M906 528L922 468M646 612L598 548', 4, '#6d5644') +
  stroke('M744 700l-10 38M800 716l2 40M862 676l16 44M700 610l-22-16', 9, '#1d1512') +
  stroke('M628 560q10 14 24 12M908 566q-10 12-22 8', 5, '#6d5644');

/** What the shotgun found inside them: a winter night, and nobody home. */
const snowInside = (cloth: string, dark: string, lining: string, clothes: string): string => {
  const rnd = dice(19);
  // A ragged hole with a few long tears in it.
  const tears = [0.4, 1.25, 2.3, 3.05, 4.15, 5.3];
  const edge = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const tear = Math.max(0, ...tears.map((t) => 1 - Math.abs(t - a) * 6)) * (70 + rnd() * 50);
    const r = 168 + rnd() * 24 + tear;
    return `${(800 + Math.cos(a) * r * 1.15).toFixed(0)} ${(396 + Math.sin(a) * r).toFixed(0)}`;
  });
  const hole = `M${edge.join('L')}Z`;
  const flakes = Array.from({ length: 46 }, () => {
    const [x, y, r] = [560 + rnd() * 490, 200 + rnd() * 420, 2.5 + rnd() * 6];
    return `<circle class="inner-snow" style="animation-delay:${(-rnd() * 4).toFixed(2)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#f4faf4"/>`;
  });
  return (
    `<defs><linearGradient id="inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07181a"/><stop offset=".7" stop-color="#1f5a5a"/><stop offset="1" stop-color="#6fa39a"/></linearGradient><clipPath id="hole"><path d="${hole}"/></clipPath></defs>` +
    flat('M0 0H1600V900H0Z', cloth) +
    stroke(Array.from({ length: 12 }, (_, i) => `M${i * 150 - 30} 0C${i * 150 + 30} 300 ${i * 150 - 70} 600 ${i * 150} 900`).join(''), 7, dark) +
    stroke(Array.from({ length: 7 }, (_, i) => `M0 ${i * 150 + 20}C500 ${i * 150 + 60} 1000 ${i * 150 - 20} 1600 ${i * 150 + 30}`).join(''), 7, dark) +
    clothes +
    flat('M1300 0H1600V900H1120C1330 640 1370 300 1300 0Z', 'url(#tone)', 'opacity=".6"') +
    // The stuffing, in tufts.
    `<path d="${hole}" fill="none" stroke="${INK}" stroke-width="66" stroke-linejoin="round" stroke-dasharray="30 5 46 4 18 7 38 5"/>` +
    `<path d="${hole}" fill="none" stroke="${lining}" stroke-width="54" stroke-linejoin="round" stroke-dasharray="30 5 46 4 18 7 38 5"/>` +
    stroke(hole, 24, INK) +
    `<g clip-path="url(#hole)">${flat('M500 150H1100V700H500Z', 'url(#inside)')}` +
    trees(640, 63, 9, 60, '#081a17') +
    `${flat('M500 560C640 530 780 580 900 556S1040 540 1100 560V700H500Z', '#dcebe3')}${flakes.join('')}</g>` +
    stroke(hole, 9)
  );
};

// Hands are drawn large and low. This brings them up, clear of the text.
const LIFT = 'translate(120 -34) scale(.85)';

export const closeup = (kind: Closeup): string => {
  const cupSubject = (clean: boolean): string =>
    flat('M0 0H1600V900H0Z', clean ? '#17403a' : '#3a1511') +
    (clean
      ? stroke(Array.from({ length: 17 }, (_, i) => `M${i * 100} 0V900`).join(''), 5, '#0f2e29') +
        stroke(Array.from({ length: 9 }, (_, i) => `M0 ${i * 100}H1600`).join(''), 5, '#0f2e29')
      : flat('M800-60L160 900H1440Z', 'url(#cone)')) +
    (clean ? '' : flat('M0 610H1600V900H0Z', '#c98336') + stroke('M0 612H1600', 10) + stroke('M0 640H1600', 5, '#efb765'));
  const mug =
    shape('M978 330C1130 300 1140 540 950 520L956 466C1050 470 1046 372 972 386Z', '#fbf5e2', 10) +
    shape('M590 270H990L950 640C946 668 634 668 630 640Z', '#fbf5e2', 10) +
    `<path d="M948 280L914 640C912 650 860 656 820 658L850 280Z" fill="url(#tone)"/>` +
    stroke('M600 366H980M604 392H976', 9, '#3f9a68');
  switch (kind) {
    case 'cup':
      return (
        defs +
        cupSubject(false) +
        mug +
        `<ellipse cx="790" cy="272" rx="200" ry="34" fill="#fbf5e2" stroke="${INK}" stroke-width="10"/><ellipse cx="790" cy="276" rx="172" ry="23" fill="#2b140c"/>` +
        // A thumb, in soot.
        `<g transform="translate(1072 408) rotate(14)"><ellipse rx="27" ry="42" fill="${INK}" opacity=".92"/><g fill="none" stroke="#fbf5e2" stroke-width="3.4"><path d="M-13 18C-16-22 16-22 13 18M-5 22C-8-8 8-8 5 22M-20 4C-20-36 20-36 20 4"/></g></g>` +
        flat('M1012 494l30 16l-12 14l-30-10Z', INK, 'opacity=".8"') +
        [0, 1, 2, 3, 4]
          .map((i) =>
            at(
              330 + (i % 2) * 34,
              640 - i * 30,
              `<g transform="rotate(${[-7, 5, -3, 8, -5][i]})">${shape('M-84-24H84V24H-84Z', '#fbf1d2', 6)}${stroke('M-84-24L0 6L84-24', 4)}<text y="18" text-anchor="middle" font-family="Anton" font-size="25" fill="#d8321f">SUGAR</text></g>`,
            ),
          )
          .join('')
      );
    case 'clean cup':
      return (
        defs +
        cupSubject(true) +
        `<g transform="translate(0 900) scale(1 -1)">${mug}</g>` +
        stroke('M420 640H1180M480 640V760M620 640V760M760 640V760M900 640V760M1040 640V760', 16, '#b6c4bd') +
        `<g fill="#dff1ea" stroke="${INK}" stroke-width="4"><path class="drip" d="M690 670c12 22 18 32 0 40c-18-8-12-18 0-40Z"/><path class="drip" style="animation-delay:-.7s" d="M860 670c12 22 18 32 0 40c-18-8-12-18 0-40Z"/></g>`
      );
    case 'window':
      return (
        defs +
        flat('M0 0H1600V900H0Z', '#12302a') +
        flat('M0 170C260 120 520 200 800 150S1340 190 1600 140V900H0Z', '#8fb5ab') +
        stroke('M0 170C260 120 520 200 800 150S1340 190 1600 140', 16, '#eef6ee') +
        flat('M430 900C400 640 460 330 620 236C760 160 960 190 1040 330C1130 500 1120 720 1100 900Z', '#5d8379') +
        `<g transform="${LIFT} rotate(-5 800 560)">${burntGlove}</g>` +
        // Snow against the glass, over the sleeve.
        flat('M0 800C300 740 560 830 800 790S1300 760 1600 806V900H0Z', '#c9ded4') +
        stroke('M0 800C300 740 560 830 800 790S1300 760 1600 806', 10, '#eef6ee') +
        `<g stroke="#eef6ee" stroke-width="4" fill="none" opacity=".75"><path d="M0 60L210 190M60 0L260 240M0 190L170 240M1600 40L1370 200M1520 0L1350 250M1600 210L1420 260M1600 700L1430 600M0 660L150 580"/></g>` +
        shape('M-20-20H1620V26H-20ZM-20-20H26V920H-20ZM1574-20H1620V920H1574Z', '#8d2417', 8)
      );
    case 'burn':
      return (
        defs +
        flat('M0 0H1600V900H0Z', '#5c1a10') +
        flames(-20, 1640, 420, 300, 23) +
        flat('M0 380C300 340 620 410 900 372S1360 350 1600 390V900H0Z', '#d5e6dd') +
        flat('M0 620C320 570 700 660 1040 606S1440 600 1600 630V900H0Z', '#a9cbc1') +
        `<g transform="${LIFT} rotate(4 800 560)">${burntGlove}</g>`
      );
    case 'cut':
    case 'whole': {
      const hurt = kind === 'cut';
      return (
        defs +
        flat('M0 0H1600V900H0Z', hurt ? '#5c1a10' : '#0f2e29') +
        (hurt
          ? burst(800, 480, 760, 18, 8, '#8d2417')
          : `<circle cx="800" cy="470" r="420" fill="#1f5647"/><circle cx="800" cy="470" r="300" fill="#2a7a5b"/>`) +
        `<g transform="${LIFT}">` +
        openHand('#eebd98', '#a9cbc1', '#fbf5e2') +
        palmLines('#b97a58') +
        `<path d="${palmShape}" fill="url(#tone)" opacity=".28"/>` +
        (hurt
          ? shape('M676 560C716 588 760 650 772 762C742 700 700 640 662 606Z', '#b3231a', 7) +
            flat('M690 586C720 616 744 656 754 700C732 664 708 632 684 610Z', '#e2745a') +
            shape('M770 762c18 34 22 50 0 60c-22-10-18-26 0-60Z', '#b3231a', 6)
          : '') +
        '</g>'
      );
    }
    case 'snow in dale':
      return (
        defs +
        snowInside(
          '#66743a',
          '#59662f',
          '#f1e6c8',
          shape('M600-20H1000L870 300H730Z', '#c2442f', 9) +
            stroke('M680-20L752 280M760-20L784 290M840-20L816 290M920-20L848 280M640 60H960M680 160H920', 6, '#701c12') +
            shape('M240-20C330 130 520 220 700 262L734 150L640-20Z', '#f1e6c8', 10) +
            shape('M1360-20C1270 130 1080 220 900 262L866 150L960-20Z', '#f1e6c8', 10),
        )
      );
    case 'snow in crane':
      return (
        defs +
        snowInside(
          '#7a5439',
          '#6d4a31',
          '#fbf5e2',
          shape('M580-20H1020L850 420H750Z', '#fbf5e2', 9) +
            shape('M800 50L660-10V120ZM800 50L940-10V120Z', '#3f9a68', 9) +
            shape('M340-20L560-20L740 420L640 560Z', '#64422c', 10) +
            shape('M1260-20L1040-20L860 420L960 560Z', '#64422c', 10),
        )
      );
    case 'door':
      return (
        defs +
        '<defs><radialGradient id="heat"><stop offset="0" stop-color="#fff0b8"/><stop offset=".35" stop-color="#f0a92e" stop-opacity=".8"/><stop offset="1" stop-color="#f0a92e" stop-opacity="0"/></radialGradient></defs>' +
        flat('M0 0H1600V900H0Z', '#5c1a10') +
        stroke(Array.from({ length: 21 }, (_, i) => `M${i * 80} 0V900`).join(''), 5, '#451009') +
        shape('M470-40H1130V940H470Z', '#8d2417', 14) +
        shape('M560 40H890V330H560Z', '#2a6a4b', 12) +
        flat('M568 250C640 226 760 262 882 236V322H568Z', '#dcebe3') +
        stroke('M725 46V324', 12, '#5c150d') +
        shape('M944 236H1066V560H944Z', '#a9bab2', 9) +
        '<circle cx="1005" cy="398" r="230" fill="url(#heat)"/>' +
        limb('M1005 300V496', '#fff0b8', 38) +
        stroke('M470 430H880M470 470H880', 7, '#5c150d') +
        flames(-20, 460, 960, 640, 47) +
        flames(1150, 1640, 960, 700, 53) +
        flames(420, 1200, 960, 330, 61)
      );
  }
};

/** The gun from under the till, as she sees it. */
export const shotgun = (): string =>
  `<g id="recoil">` +
  // Two barrels side by side, a rib between them and a bead at the far end.
  shape('M96 700L166 62C169 36 218 36 221 62L228 700Z', '#6d7f79', 8) +
  shape('M232 700L239 62C242 36 291 36 294 62L364 700Z', '#53625d', 8) +
  stroke('M128 660L182 78M300 660L268 78', 9, '#c3d0c9') +
  shape('M218 700L224 50H236L242 700Z', '#2b3532', 5) +
  dot(230, 42, 11, '#f0a92e', 5) +
  shape('M62 700C70 540 104 440 230 430S390 540 398 700Z', '#8a5530', 8) +
  stroke('M112 700C120 580 150 510 196 486M348 700C340 580 310 510 264 486M230 470V700', 6, '#5d3a20') +
  `</g>`;
