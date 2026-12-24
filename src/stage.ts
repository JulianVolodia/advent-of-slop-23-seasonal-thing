// Moves the camera, the light and the people. Knows nothing about the story.

import type { Pose, Who } from './people';
import {
  COUNTER,
  PLACES,
  STOOLS,
  blast,
  blaze,
  closeup,
  coupe,
  dawn,
  diner,
  hearse,
  hero,
  rig,
  road,
  shotgun,
  stare,
  thing,
  type Closeup,
  type DinerLook,
  type Layers,
} from './sets';

export type Light = 'warm' | 'lamp' | 'dark' | 'flare' | 'fire' | 'cold' | 'dawn' | 'outside';
type Point = [x: number, y: number];

const WIDE: Point = [800, 430];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const svg = (name: string): SVGSVGElement => {
  const made = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  made.setAttribute('viewBox', '0 0 1600 900');
  made.setAttribute('aria-hidden', 'true');
  made.classList.add(name);
  return made;
};

const div = (name: string): HTMLDivElement => {
  const made = document.createElement('div');
  made.className = name;
  return made;
};

/** One tile of falling snow. It repeats without a seam. */
const snowTile = (): string => {
  const size = 420;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d');
  if (pen === null) return '';
  pen.fillStyle = '#f4faf4';
  for (let i = 0; i < 70; i++) {
    const r = 1.2 + Math.random() ** 3 * 5;
    const x = r + Math.random() * (size - 2 * r);
    const y = r + Math.random() * (size - 2 * r);
    pen.globalAlpha = 0.45 + Math.random() * 0.55;
    pen.beginPath();
    pen.arc(x, y, r, 0, Math.PI * 2);
    pen.fill();
  }
  return `url(${canvas.toDataURL()})`;
};

export class Stage {
  private readonly set = div('set');
  private readonly back = svg('back');
  private readonly front = svg('front');
  private readonly close = svg('close');
  private readonly glow = svg('glow');
  private readonly overlay = div('set overlay');
  private readonly gun = svg('gun');
  private readonly light = div('light');
  private readonly words = div('words');
  private readonly flashes = div('flash');
  private readonly rock = div('rock');
  private look: DinerLook = { snow: 0, clock: [12, 0], stools: {} };
  private place: 'diner' | 'road' | 'hearse' = 'diner';
  private target: Point = WIDE;
  private zoom = 1;

  /** Set while everything should happen at once, without show. */
  hurry = false;

  /** Set while a click on somebody in the picture means something. */
  onPick: ((who: Who) => void) | null = null;

  constructor(private readonly host: HTMLElement) {
    const tile = snowTile();
    const fall = (name: string): HTMLDivElement => {
      const made = div(`fall ${name}`);
      made.style.backgroundImage = tile;
      return made;
    };
    this.set.append(this.back, fall('far'), fall('near'), this.front, fall('over'), this.close);
    this.overlay.append(this.glow);
    this.rock.append(this.set, this.light, this.overlay);
    this.gun.setAttribute('viewBox', '0 0 460 700');
    this.gun.innerHTML = shotgun();
    host.append(this.rock, div('print'), this.gun, this.flashes, this.words);
    addEventListener('resize', () => this.aimCamera(0));
    host.addEventListener('click', (event) => {
      const hit = event.target instanceof Element ? event.target.closest<SVGElement>('[data-who]') : null;
      if (hit) this.onPick?.(hit.dataset.who as Who);
    });
  }

  private show(place: typeof this.place, layers: Layers): void {
    this.place = place;
    this.host.dataset.place = place;
    this.back.innerHTML = layers.back;
    this.front.innerHTML = layers.front;
    this.glow.innerHTML = '';
  }

  diner(look: DinerLook): void {
    this.look = look;
    this.show('diner', diner(look));
  }

  /** The same diner, with something moved. */
  change(look: Partial<DinerLook>): void {
    this.diner({ ...this.look, ...look });
  }

  pose(who: Who, pose: Pose): void {
    this.change({ poses: { ...this.look.poses, [who]: { ...this.look.poses?.[who], ...pose } } });
  }

  road(): void {
    this.show('road', road());
  }

  /** `ear`: Mr. Crane puts his hand up to it. */
  hearse(alive: Who[], ear = false): void {
    this.show('hearse', dawn(alive, ear));
  }

  lights(light: Light): void {
    this.host.dataset.light = light;
  }

  // The camera

  whereIs(who: Who): Point {
    if (this.place === 'hearse') return [PLACES[who], 440];
    if (this.place === 'road') return [760, 500];
    return [STOOLS[(this.look.stools[who] ?? 3) - 1] ?? 800, COUNTER - 200];
  }

  camera(target: Who | 'wide' | Point, zoom = target === 'wide' ? 1 : 1.55, ms = 700): void {
    this.target = target === 'wide' ? WIDE : typeof target === 'string' ? this.whereIs(target) : target;
    this.zoom = zoom;
    this.aimCamera(ms);
  }

  private aimCamera(ms: number): void {
    const { clientWidth: w, clientHeight: h } = this.host;
    const scale = Math.max(w / 1600, h / 900) * this.zoom;
    // The page of text covers the lower part of a wide window, so the middle is higher up.
    const middle = w > h ? h * 0.37 : h * 0.5;
    const clamp = (v: number, low: number): number => Math.min(0, Math.max(low, v));
    const x = clamp(w / 2 - this.target[0] * scale, w - 1600 * scale);
    const y = clamp(middle - this.target[1] * scale, h - 900 * scale);
    for (const { style } of [this.set, this.overlay]) {
      style.transitionDuration = `${this.hurry || calm.matches ? 0 : ms}ms`;
      style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    }
  }

  closeup(kind: Closeup | null): void {
    this.close.innerHTML = kind === null ? '' : closeup(kind);
    this.host.classList.toggle('closeup', kind !== null);
    if (kind !== null) this.camera('wide', 1, 0);
  }

  // Noise you can see

  shake(power = 1): void {
    if (this.hurry || calm.matches) return;
    const jolt = (n: number): string => `translate(${(Math.random() - 0.5) * 60 * power * n}px, ${(Math.random() - 0.5) * 44 * power * n}px)`;
    this.rock.animate(
      [1, 0.8, 0.6, 0.4, 0.25, 0.1].map((n) => ({ transform: jolt(n) })).concat({ transform: 'none' }),
      { duration: 480, easing: 'linear' },
    );
  }

  flash(color = '#fff6d6', strength = 0.85): void {
    if (this.hurry) return;
    this.flashes.style.background = color;
    this.flashes.animate([{ opacity: calm.matches ? 0.25 : strength }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
  }

  /** A sound, in letters. `x` and `y` are percent of the picture, `size` is percent of its smaller side. */
  word(text: string, x = 50, y = 32, size = 20, color = '#f0a92e', ms = 900): void {
    if (this.hurry) return;
    const made = document.createElement('b');
    made.textContent = text;
    made.style.cssText = `left:${x}%;top:${y}%;font-size:${size}cqmin;color:${color};--tilt:${(Math.random() * 14 - 7).toFixed(1)}deg;animation-duration:${ms}ms`;
    made.addEventListener('animationend', () => made.remove());
    this.words.append(made);
  }

  // Things that only some scenes have

  private part(id: string): SVGGElement | null {
    return this.front.querySelector<SVGGElement>(`#${id}`);
  }

  /** The three cars come down the pass sideways. */
  arrive(car: 'hearse' | 'coupe' | 'rig'): void {
    const part = this.part(car);
    if (part === null) return;
    const [drawing, x, y, size] = {
      hearse: [hearse, 470, 742, 1],
      coupe: [coupe, 1016, 706, 1],
      rig: [rig, 1210, 690, 0.9],
    }[car] as [string, number, number, number];
    part.innerHTML = `<g transform="translate(${x} ${y}) scale(${size})">${drawing}</g>`;
    if (this.hurry || calm.matches) return;
    const spin = car === 'hearse' ? 26 : car === 'coupe' ? -34 : 5;
    part.style.transformOrigin = `${x + 200}px ${y - 40}px`;
    part.animate(
      [
        { transform: `translate(1300px, -120px) rotate(${spin}deg)` },
        { transform: `translate(420px, 20px) rotate(${-spin}deg)`, offset: 0.6 },
        { transform: 'none' },
      ],
      { duration: car === 'coupe' ? 620 : 1000, easing: 'cubic-bezier(.2,.7,.3,1)' },
    );
  }

  fire(on: boolean): void {
    const part = this.part('blaze');
    if (part !== null) part.innerHTML = on ? blaze(this.place === 'diner') : '';
  }

  explode(): void {
    const part = this.part('blast');
    if (part === null || this.hurry) return;
    const [x, y] = this.place === 'diner' ? [800, 480] : [980, 500];
    part.innerHTML = blast(x, y);
    part.style.transformOrigin = `${x}px ${y}px`;
    part
      .animate(
        [
          { transform: 'scale(.1)', opacity: 1 },
          { transform: 'scale(1.25)', opacity: 1, offset: 0.35 },
          { transform: 'scale(1.6)', opacity: 0 },
        ],
        { duration: 900, easing: 'ease-out' },
      )
      .finished.then(() => (part.innerHTML = ''), () => undefined);
  }

  hero(who: Who | null, pose?: Pose): void {
    const part = this.part('hero');
    if (part !== null) part.innerHTML = who === null ? '' : hero(who, pose);
  }

  /** The thing stands up behind the counter, comes close, or is gone. */
  thing(where: 'up' | 'glimpse' | 'near' | null, x = 440): void {
    const part = this.part('thing');
    if (part === null) return;
    if (where === null) {
      part.innerHTML = this.glow.innerHTML = '';
      return;
    }
    const layers = [part, this.glow];
    for (const { style } of layers) style.setProperty('--x', `${x}px`);
    if (part.innerHTML === '') {
      for (const { dataset } of layers) delete dataset.at;
      part.innerHTML = `<g class="rise">${thing()}</g>`;
      this.glow.innerHTML = `<g class="rise">${stare}</g>`;
      this.host.getBoundingClientRect(); // so that it starts from below
    }
    // Close by, it is in front of everybody.
    if (where === 'near') this.front.append(part);
    for (const { dataset } of layers) dataset.at = where;
  }

  loseLamp(i: number): void {
    this.front.querySelector(`[data-lamp="${i}"]`)?.classList.add('out');
  }

  /** Warm breath in a cold room. Not everybody has it. */
  breath(people: Who[]): void {
    const part = this.part('breath');
    if (part === null) return;
    part.innerHTML = people
      .map((who, i) => {
        const [x] = this.whereIs(who);
        const side = who === 'halvorsen' ? -1 : 1;
        const y = COUNTER - 160;
        return `<g class="puff" style="animation-delay:${-i * 0.9}s;animation-duration:${3 + i * 0.35}s;--side:${side}"><circle cx="${x + side * 34}" cy="${y}" r="15"/><circle cx="${x + side * 56}" cy="${y - 12}" r="21"/><circle cx="${x + side * 82}" cy="${y - 6}" r="16"/></g>`;
      })
      .join('');
  }

  talking(who: Who | null): void {
    for (const el of this.front.querySelectorAll('.who')) {
      el.classList.toggle('talk', el instanceof SVGElement && el.dataset.who === who);
    }
  }

  /** A crosshair on somebody. */
  aim(who: Who | null): void {
    const part = this.part('aim');
    if (part === null) return;
    if (who === null) {
      part.innerHTML = '';
      return;
    }
    const [x, y] = this.whereIs(who);
    part.innerHTML = `<g transform="translate(${x} ${y + 100})" fill="none"><g stroke="#0f1412" stroke-width="15"><circle r="66"/><path d="M-98 0H-34M34 0H98M0-98V-34M0 34V98"/></g><g stroke="#ff4a26" stroke-width="7"><circle r="66"/><path d="M-98 0H-34M34 0H98M0-98V-34M0 34V98"/></g></g>`;
  }

  /** Shows or lowers the shotgun. */
  armed(on: boolean): void {
    this.host.classList.toggle('armed', on);
  }

  recoil(): void {
    if (this.hurry || calm.matches) return;
    this.gun.animate([{ transform: 'translate(-50%, 0)' }, { transform: 'translate(-50%, 16%) rotate(3deg)', offset: 0.2 }, { transform: 'translate(-50%, 0)' }], {
      duration: 420,
      easing: 'ease-out',
    });
  }
}
