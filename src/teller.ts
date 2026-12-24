// Tells the story line by line, and watches whether the reader is still awake.

import { NAMES, type Who } from './people';
import type { Sound } from './sound';
import type { Stage } from './stage';

export type Speaker = Who | 'jo' | 'radio' | 'it';
export type Ending = 'paid' | 'sleep' | 'change' | 'resting';

const SPEAKERS: Record<Speaker, string> = { ...NAMES, jo: 'Me', radio: 'Radio', it: 'It' };

/** What the night remembers. */
export interface Night {
  /** Strong coffee: the reader can't fall asleep. */
  strong: boolean;
  nap: { seconds: number; during: string } | null;
  dead: Set<Who>;
  shells: number;
  fired: number;
}

export interface Option<T extends string> {
  id: T;
  label: string;
  note?: string;
  aim?: Who;
}

export interface Reel {
  title: string;
  snow: number;
  time: string;
  note: string;
}

// How long a reader can sit still before the eyes begin to close, and until they are shut.
const DROWSY = 20;
const SHUT = 34;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, name = '', text = ''): HTMLElementTagNameMap[K] => {
  const made = document.createElement(tag);
  if (name) made.className = name;
  if (text) made.textContent = text;
  return made;
};

/** Calls back on every frame with the seconds since the last one. A hidden tab gets no frames, so time stands still. */
const everyFrame = (step: (seconds: number) => void): (() => void) => {
  let last = performance.now();
  let handle = requestAnimationFrame(function run(now) {
    const seconds = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    handle = requestAnimationFrame(run);
    step(seconds);
  });
  return () => cancelAnimationFrame(handle);
};

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

/** The little window with the snow in it. */
export const pane = (snow: number): HTMLElement => {
  const made = el('span', 'pane');
  const heap = el('i');
  heap.style.height = `${snow}%`;
  made.append(heap);
  return made;
};

export class Teller {
  readonly night: Night = { strong: false, nap: null, dead: new Set(), shells: 2, fired: 0 };

  private readonly page = el('section', 'page');
  private readonly name = el('b', 'name');
  private readonly line = el('p', 'line');
  private readonly told = el('span');
  private readonly rest = el('span', 'rest');
  private readonly spoken = el('p', 'spoken');
  private readonly choices = el('div', 'choices');
  private readonly fuse = el('i', 'fuse');
  private readonly card = el('section', 'card');
  private readonly lids = el('div', 'lids');
  private readonly dream = el('p', 'dream');
  private readonly log = el('section', 'log');
  private readonly skipButton = el('button', '', 'Skip');
  private readonly lines: [by: string, text: string][] = [];

  /** Where in the story we are, in case the reader falls asleep there. */
  chapter = '';

  private press: (() => void) | null = null;
  private skipping = false;

  constructor(
    host: HTMLElement,
    readonly stage: Stage,
    readonly sound: Sound,
  ) {
    this.line.append(this.told, this.rest);
    this.line.setAttribute('aria-hidden', 'true');
    this.spoken.setAttribute('aria-live', 'polite');
    this.page.append(this.name, this.line, this.spoken, this.choices, this.fuse, el('i', 'more'));
    this.lids.append(el('i'), el('i'), this.dream);
    this.log.hidden = true;
    this.card.hidden = true;
    this.page.hidden = true;
    host.append(this.page, this.card, this.lids, this.buttons(), this.log);

    host.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('button, a, .log')) return;
      this.press?.();
    });
    addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !this.log.hidden) this.showLog(false);
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof HTMLButtonElement || !this.log.hidden) return;
      if (event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.press?.();
      }
    });
  }

  private buttons(): HTMLElement {
    const bar = el('nav', 'bar');
    const sound = el('button', '', 'Sound on');
    sound.addEventListener('click', () => {
      this.sound.muted = !this.sound.muted;
      sound.textContent = this.sound.muted ? 'Sound off' : 'Sound on';
    });
    const log = el('button', '', 'Read back');
    log.addEventListener('click', () => this.showLog(this.log.hidden !== false));
    this.skipButton.title = 'Jump to the next choice or chapter';
    this.skipButton.addEventListener('click', () => this.setSkipping(!this.skipping));
    bar.append(sound, log, this.skipButton);
    return bar;
  }

  private showLog(open: boolean): void {
    this.log.hidden = !open;
    if (!open) return;
    this.log.replaceChildren(
      ...this.lines.map(([by, text]) => {
        const row = el('p');
        if (by) row.append(el('b', '', by), ' ');
        row.append(text);
        return row;
      }),
    );
    const close = el('button', '', 'Back to the story');
    close.addEventListener('click', () => this.showLog(false));
    this.log.append(close);
    this.log.scrollTop = this.log.scrollHeight;
  }

  private setSkipping(on: boolean): void {
    this.skipping = on;
    this.stage.hurry = on;
    this.skipButton.setAttribute('aria-pressed', String(on));
    if (on) this.press?.();
  }

  /** A pause for effect. */
  async beat(ms: number): Promise<void> {
    if (!this.skipping) await wait(ms);
  }

  // Lines

  tell(text: string, options: { drop?: boolean; hold?: number } = {}): Promise<void> {
    return this.say(null, text, options);
  }

  /** Somebody speaks, and the camera goes to them unless it is told to stay. */
  async says(who: Speaker, text: string, options: { stay?: boolean; hold?: number; zoom?: number } = {}): Promise<void> {
    if (who in NAMES && !options.stay) this.stage.camera(who as Who, options.zoom);
    await this.say(who, text, options);
  }

  private async say(by: Speaker | null, text: string, options: { drop?: boolean; hold?: number }): Promise<void> {
    const shown = by === null ? text : `“${text}”`;
    const name = by === null ? '' : SPEAKERS[by];
    this.lines.push([name, shown]);
    this.page.hidden = false;
    this.page.dataset.by = by ?? '';
    this.page.classList.remove('done');
    this.name.textContent = name;
    this.name.hidden = by === null;
    this.line.classList.toggle('drop', options.drop === true);
    this.spoken.textContent = name ? `${name}: ${shown}` : shown;
    if (this.skipping) {
      this.told.textContent = shown;
      this.rest.textContent = '';
      await wait(16);
      return;
    }

    this.stage.talking(by !== null && by in NAMES ? (by as Who) : null);
    await this.type(shown);
    this.stage.talking(null);
    if (this.skipping) return;
    if (options.hold !== undefined) {
      // A line that goes on by itself still has to be readable.
      const time = (options.hold + shown.length * 24) * (this.night.strong ? 2 : 1);
      await Promise.race([wait(time), this.pressed()]);
    } else {
      await this.reader();
    }
    this.press = null;
    this.sound.page();
  }

  /** Lets the line run in. A press shows all of it. */
  private type(text: string): Promise<void> {
    return new Promise((done) => {
      let shown = 0;
      const write = (): void => {
        this.told.textContent = text.slice(0, Math.floor(shown));
        this.rest.textContent = text.slice(Math.floor(shown));
      };
      const finish = (): void => {
        stop();
        this.press = null;
        shown = text.length;
        write();
        done();
      };
      const stop = everyFrame((seconds) => {
        shown += seconds * 75;
        if (shown >= text.length) finish();
        else write();
      });
      write();
      this.press = finish;
    });
  }

  private pressed(): Promise<void> {
    return new Promise((done) => (this.press = done));
  }

  /** Waits for the reader. A reader who does nothing for long enough falls asleep, and that is remembered. */
  private async reader(): Promise<void> {
    this.page.classList.add('done');
    let still = 0;
    let asleep = 0;
    const stop = everyFrame((seconds) => {
      if (this.night.strong || !this.log.hidden) {
        still = 0;
        this.close(0);
        return;
      }
      still += seconds;
      const closed = Math.min(1, Math.max(0, (still - DROWSY) / (SHUT - DROWSY)));
      this.close(closed * (0.93 + 0.07 * Math.cos(still * 2.2)) + (closed === 1 ? 0.07 : 0));
      if (closed < 1) return;
      asleep += seconds;
      if (asleep > 1.2) this.dream.textContent = 'Asleep at this hour, at the Polaris Diner: you.';
    });
    await this.pressed();
    stop();
    this.dream.textContent = '';
    this.close(0);
    if (asleep === 0) return;
    this.night.nap ??= { seconds: Math.max(1, Math.round(asleep)), during: this.chapter };
    await this.say(null, 'I was only resting my eyes.', {});
  }

  /** The eyelids: 0 is wide awake, 1 is shut. */
  close(closed: number): void {
    const c = Math.min(1, Math.max(0, closed));
    this.lids.style.setProperty('--closed', c.toFixed(3));
    this.sound.muffle(c * 0.9);
  }

  /** A reflex. Resolves to whether the reader pressed in time. */
  async react(word: string, seconds: number): Promise<boolean> {
    if (this.skipping) return true;
    const time = seconds * (this.night.strong ? 2 : 1);
    this.page.classList.remove('done');
    this.spoken.textContent = word;
    this.dream.textContent = word;
    this.dream.classList.add('shout');
    this.sound.heart();
    const quick = await new Promise<boolean>((done) => {
      let left = time;
      const finish = (inTime: boolean): void => {
        stop();
        done(inTime);
      };
      const stop = everyFrame((passed) => {
        left -= passed;
        this.fuse.style.transform = `scaleX(${Math.max(0, left / time)})`;
        if (left <= 0) finish(false);
      });
      // The press that turned the page does not count.
      this.press = () => {
        if (time - left > 0.18) finish(true);
      };
    });
    this.press = null;
    this.fuse.style.transform = 'scaleX(0)';
    this.dream.textContent = '';
    this.dream.classList.remove('shout');
    return quick;
  }

  /** It says "Sleep." Press fast enough to disagree. Resolves to whether the reader stayed awake. */
  async stayAwake(): Promise<boolean> {
    this.setSkipping(false);
    this.page.hidden = true;
    this.dream.textContent = 'Stay awake! Keep tapping!';
    this.dream.classList.add('shout');
    let closed = 0.15;
    let time = 0;
    let beat = 0;
    const awake = await new Promise<boolean>((done) => {
      this.press = () => (closed = Math.max(0, closed - 0.13));
      const stop = everyFrame((seconds) => {
        time += seconds;
        beat -= seconds;
        if (beat <= 0) {
          this.sound.heart();
          beat = 0.95 - closed * 0.4;
        }
        closed += seconds * (this.night.strong ? 0.06 : 0.17 + time * 0.035);
        this.close(closed);
        if (closed < 1 && time < 7) return;
        stop();
        done(closed < 1);
      });
    });
    this.press = null;
    this.dream.textContent = '';
    this.dream.classList.remove('shout');
    if (awake) this.close(0);
    else this.night.nap ??= { seconds: 1, during: this.chapter };
    return awake;
  }

  // Choices

  /** Resolves to the chosen option, or to null when the fuse has burned down. */
  async choose<T extends string>(title: string, options: Option<T>[], seconds: number): Promise<T | null> {
    this.setSkipping(false);
    this.page.hidden = false;
    this.page.dataset.by = '';
    this.page.classList.remove('done');
    this.page.classList.add('choosing');
    this.name.hidden = true;
    this.line.classList.remove('drop');
    this.told.textContent = title;
    this.rest.textContent = '';
    this.spoken.textContent = title;
    const opened = performance.now();

    const picked = await new Promise<T | null>((done) => {
      let left = seconds;
      let beat = 0;
      const finish = (id: T | null): void => {
        // Somebody clicking through the text should not shoot anybody by accident.
        if (id !== null && performance.now() - opened < 450) return;
        stop();
        removeEventListener('keydown', key);
        this.stage.onPick = null;
        done(id);
      };
      const key = (event: KeyboardEvent): void => {
        const option = options[Number(event.key) - 1];
        if (option && !event.repeat && this.log.hidden) finish(option.id);
      };
      const aim = (option: Option<T>): void => {
        if (!option.aim) return;
        this.stage.camera(option.aim, 1.25, 260);
        this.stage.aim(option.aim);
      };
      this.choices.replaceChildren(
        ...options.map((option, i) => {
          const button = el('button');
          button.append(el('small', '', String(i + 1)), el('b', '', option.label));
          if (option.note) button.append(el('span', '', option.note));
          button.addEventListener('click', () => finish(option.id));
          button.addEventListener('pointerenter', () => aim(option));
          button.addEventListener('focus', () => aim(option));
          return button;
        }),
      );
      this.stage.onPick = (who) => {
        const option = options.find((o) => o.aim === who);
        if (option) finish(option.id);
      };
      addEventListener('keydown', key);
      const stop = everyFrame((passed) => {
        if (!this.log.hidden) return;
        left -= passed;
        beat -= passed;
        if (beat <= 0) {
          this.sound.heart();
          beat = left < 6 ? 0.55 : 1.05;
        }
        this.fuse.style.transform = `scaleX(${Math.max(0, left / seconds)})`;
        if (left <= 0) finish(null);
      });
    });

    this.choices.replaceChildren();
    this.fuse.style.transform = 'scaleX(0)';
    this.page.classList.remove('choosing');
    this.stage.aim(null);
    if (picked !== null) this.lines.push(['', `[${options.find((o) => o.id === picked)?.label ?? ''}]`]);
    return picked;
  }

  // Cards

  private openCard(name: string, ...children: Node[]): void {
    this.page.hidden = true;
    this.card.className = `card ${name}`;
    this.card.replaceChildren(...children);
    this.card.hidden = false;
    this.card.scrollTop = 0;
  }

  /** The title of a chapter. The only clue to its place in the night is the snow. */
  async title(title: string, snow: number): Promise<void> {
    this.setSkipping(false);
    this.chapter = title;
    this.lines.push(['', `— ${title} —`]);
    this.openCard('title', pane(snow), el('h2', 'mast', title));
    this.sound.bed('fire', 0);
    this.sound.bed('static', 0);
    this.sound.band('fast');
    await Promise.race([wait(3100), this.pressed()]);
    this.press = null;
    this.sound.band(null);
    this.card.hidden = true;
  }

  /** Between two and three: put the night in order. */
  async sort(reels: Reel[]): Promise<void> {
    this.setSkipping(false);
    const row = el('div', 'reels');
    const hint = el('p', 'hint', 'Tap two reels to swap them. Earliest first.');
    const cards = reels.map((reel) => {
      const button = el('button', 'reel');
      button.append(pane(reel.snow), el('b', '', reel.title), el('span', 'when', reel.time), el('span', 'note', reel.note));
      return { reel, button };
    });
    // A mixed-up start that takes three swaps.
    row.append(...[1, 3, 0, 2].map((i) => cards[i]?.button).filter((b) => b !== undefined));
    this.openCard(
      'sort',
      el('h2', 'mast', 'Two…'),
      el('p', 'lead', 'Somewhere between two and three, I put the night in order.'),
      row,
      hint,
    );

    await new Promise<void>((done) => {
      let held: HTMLElement | null = null;
      row.addEventListener('click', (event) => {
        const button = event.target instanceof Element ? event.target.closest<HTMLElement>('.reel') : null;
        if (button === null || row.classList.contains('sorted')) return;
        this.sound.page();
        if (held === null || held === button) {
          held = held === button ? null : button;
          button.classList.toggle('held', held === button);
          return;
        }
        const place = document.createComment('');
        held.classList.remove('held');
        held.replaceWith(place);
        button.replaceWith(held);
        place.replaceWith(button);
        held = null;
        if (cards.every((card, i) => row.children[i] === card.button)) {
          row.classList.add('sorted');
          done();
        }
      });
    });
    this.sound.thud();
    hint.textContent = 'And once it was in order, one thing in it was wrong.';
    await wait(2600);
    hint.append(' ', el('i', 'next', 'Go on'));
    await this.pressed();
    this.press = null;
    this.card.hidden = true;
  }

  /** Clears the screen to black until the next picture. */
  async black(ms: number): Promise<void> {
    this.openCard('black');
    await this.beat(ms);
    this.card.hidden = true;
  }

  /** Puts any other content on the card, and resolves with what `ask` resolves with. */
  async show<T>(name: string, children: Node[], ask: () => Promise<T>): Promise<T> {
    this.setSkipping(false);
    this.press = null;
    this.openCard(name, ...children);
    this.close(0); // some endings arrive with the eyes shut
    const answer = await ask();
    this.card.hidden = true;
    return answer;
  }

  /** A new cup of coffee. */
  wake(everything: boolean): void {
    this.night.nap = null;
    this.night.dead.clear();
    this.night.shells = 2;
    this.night.fired = 0;
    if (everything) this.lines.length = 0;
    this.close(0);
  }
}
