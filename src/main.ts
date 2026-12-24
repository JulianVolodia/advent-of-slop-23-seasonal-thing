import '@fontsource/anton/latin-400.css';
import '@fontsource/baskervville/latin-400.css';
import '@fontsource/baskervville/latin-400-italic.css';
import '@fontsource/baskervville/latin-700.css';
import './style.css';

import { NAMES, type Who } from './people';
import { Sound } from './sound';
import { Stage } from './stage';
import { standoff, tellNight } from './story';
import { Teller, type Ending } from './teller';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const ENDINGS: Record<Ending, { stamp: string; line: string; hint: string }> = {
  paid: { stamp: 'Paid in full', line: 'You got both of them. Merry Christmas, Jo.', hint: '' },
  sleep: { stamp: 'Get some sleep', line: 'One of them is riding home with you.', hint: 'Who shut his eyes at ten past two?' },
  change: { stamp: 'Keep the change', line: 'The Polaris is under new management.', hint: 'Who should be hurt, and isn’t?' },
  resting: { stamp: 'Resting your eyes', line: 'It knew when you were sleeping.', hint: 'Next time, don’t sit still for so long.' },
};
const ORDER: Ending[] = ['paid', 'sleep', 'change', 'resting'];

// Which endings this browser has seen. The page works without it, for example in a private window.
const KEY = 'seasonal-thing-endings';
const seen = new Set<Ending>();
try {
  const saved = localStorage.getItem(KEY)?.split(',') ?? [];
  for (const ending of ORDER) if (saved.includes(ending)) seen.add(ending);
} catch {
  // No storage: the endings are only remembered until the page is closed.
}
const remember = (ending: Ending): void => {
  seen.add(ending);
  try {
    localStorage.setItem(KEY, [...seen].join(','));
  } catch {
    // See above.
  }
};

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string, ...children: (Node | string)[]): HTMLElementTagNameMap[K] => {
  const made = document.createElement(tag);
  if (name) made.className = name;
  made.append(...children);
  return made;
};

const pressed = <T>(buttons: Map<HTMLButtonElement, T>): Promise<T> =>
  new Promise((done) => buttons.forEach((value, button) => button.addEventListener('click', () => done(value), { once: true })));

const picture = make('div', 'stage');
app.append(picture);
const sound = new Sound();
const stage = new Stage(picture);
const teller = new Teller(app, stage, sound);

const intro = async (): Promise<void> => {
  stage.diner({ ...standoff(), unsigned: true });
  stage.lights('lamp');
  stage.camera('wide', 1, 0);
  const start = make('button', 'start', 'Pour me a coffee');
  const strong = make('input', '');
  strong.type = 'checkbox';
  await teller.show(
    'intro',
    [
      make('h1', 'mast', 'Seasonal ', make('br', ''), 'Thing'),
      make(
        'div',
        'slip',
        make('p', 'tagline', 'It knows when you are sleeping. It knows when you’re awake.'),
        make('p', '', 'A pulp horror story in four reels, about ten minutes long. Better with sound. If you stop, you fall asleep.'),
        start,
        make('label', '', strong, ' Make it strong: I read slowly, so don’t let me fall asleep'),
      ),
    ],
    () => pressed(new Map([[start, true]])),
  );
  teller.night.strong = strong.checked;
  sound.start();
};

/** How it ended, as a guest check. */
const bill = async (ending: Ending): Promise<'the top' | 'three'> => {
  remember(ending);
  const { night } = teller;
  const { stamp, line, hint } = ENDINGS[ending];
  sound.bed('hum', 0);
  sound.bed('wind', 0.3);
  sound.bed('fire', 0);
  sound.bed('static', 0);
  sound.band('slow');

  const row = (what: string, much: string): HTMLElement => make('div', 'row', make('span', '', what), make('b', '', much));
  const lost = (['ashby', 'nick', 'halvorsen'] as Who[]).filter((who) => night.dead.has(who)).map((who) => NAMES[who]);
  const nap = night.nap;
  const again = make('button', 'start', 'Back to “Two…”');
  const top = make('button', 'start quiet', 'From the top');
  return teller.show(
    'bill',
    [
      make(
        'div',
        'check',
        make('h2', 'mast', 'Polaris Diner'),
        make('p', 'date', 'Guest check · 24 December · Served by Jo'),
        row('Coffee, five sugars', '1'),
        row('Shells fired', `${night.fired} of 2`),
        ...(lost.length > 0 ? [row('Shot by mistake', lost.join(', '))] : []),
        row(nap ? `Asleep, during “${nap.during}”` : 'Asleep', nap ? `${nap.seconds} s` : 'never'),
        row('Endings found', `${seen.size} of ${ORDER.length}`),
        make('p', 'stamp', stamp),
        make('p', 'verdict', line, ...(hint ? [' ', make('i', '', hint)] : [])),
        make('div', 'again', again, top),
      ),
    ],
    async () => {
      const from = await pressed(new Map<HTMLButtonElement, 'the top' | 'three'>([[again, 'three'], [top, 'the top']]));
      sound.band(null);
      teller.wake(from === 'the top');
      return from;
    },
  );
};

// The drawings contain lettering, so the fonts come first. A slow line should not hold up the page for long.
await Promise.race([
  Promise.all([document.fonts.load('40px Anton'), document.fonts.load('20px Baskervville')]),
  new Promise((done) => setTimeout(done, 2500)),
]);
app.classList.add('ready');
await intro();
for (let from: 'the top' | 'three' = 'the top'; ; ) {
  from = await bill(await tellNight(teller, from));
}
