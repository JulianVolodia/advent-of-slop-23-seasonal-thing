// "Seasonal Thing": one night at the Polaris Diner, told in the wrong order.
//
// The rule behind it: the thing takes the place of whoever falls asleep, and it wears them the way they dream
// themselves. Nobody dreams his own scars. So look for somebody who should be hurt, and isn't.
//
// In the order it happened: Snowed in (21:50), Five customers, six cups (23:15), Nobody touch the radio (02:10),
// The bill (04:40).

import { NAMES, type Who } from './people';
import type { DinerLook } from './sets';
import type { Ending, Option, Teller } from './teller';

const STOOLS = { ashby: 1, dale: 2, nick: 3, halvorsen: 5, crane: 6 } as const;
const NUMBERS = ['nobody', 'one', 'two', 'three', 'four', 'five', 'six'];
const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

const SUSPECTS: Option<Who>[] = [
  { id: 'ashby', label: 'Miss Ashby', note: 'undertaker', aim: 'ashby' },
  { id: 'dale', label: 'Dale', note: 'trucker', aim: 'dale' },
  { id: 'nick', label: 'Nick', note: 'shop Santa', aim: 'nick' },
  { id: 'halvorsen', label: 'Halvorsen', note: 'Norwegian', aim: 'halvorsen' },
  { id: 'crane', label: 'Mr. Crane', note: 'alarm clocks', aim: 'crane' },
];

/** The picture behind the title: five customers, six cups, and one more outside. */
export const quietNight = (): DinerLook => ({
  snow: 22,
  clock: [11, 15],
  stools: STOOLS,
  poses: { dale: { cards: true, still: true } },
  props: ['tree', 'cups', 'sixth cup', 'pie', 'case'],
  unsigned: true,
  watched: true,
});

const standoff = (): DinerLook => ({
  snow: 78,
  clock: 'shot',
  stools: STOOLS,
  poses: {
    dale: { gloves: true, still: true },
    nick: { armed: true, splint: true },
    halvorsen: { armed: true },
    crane: { armed: true, bandage: true, scarf: true, still: true },
  },
  props: ['tree', 'broken pie'],
});

const bang = ({ stage, sound }: Teller, word = 'BLAM!', x = 50): void => {
  sound.shot();
  stage.flash();
  stage.shake(1.1);
  stage.word(word, x, 30, 30);
};

const flare = ({ stage, sound }: Teller): void => {
  sound.flare();
  stage.word('FWOOOSH!', 66, 26, 22, '#ff5a36');
  stage.flash('#ff4a26', 0.7);
  stage.lights('flare');
};

const noon = ({ stage, sound }: Teller): void => {
  sound.boom();
  sound.bed('fire', 1);
  stage.explode();
  stage.fire(true);
  stage.lights('fire');
  stage.flash('#fff6d6', 0.95);
  stage.shake(1.8);
  stage.word('FWOOOM!', 50, 28, 30);
};

async function theBill(t: Teller): Promise<void> {
  const { stage, sound } = t;
  await t.title('The bill', 78);
  stage.diner(standoff());
  stage.lights('lamp');
  stage.camera('wide', 1, 0);
  sound.bed('hum', 1);
  sound.bed('wind', 0.6);
  sound.bed('clock', 0.5);
  await t.tell('Twenty to five in the morning. Six people, three guns and an alarm clock.', { drop: true });
  stage.camera('crane', 1.6);
  await t.tell('The alarm clock belonged to Mr. Crane. He was pointing it at a Norwegian.');
  await t.says('nick', 'One of you isn’t one of you. I’m going to count to three, and then I’m going to start guessing.');
  await t.says('dale', 'Easy, Nick. It’s Christmas.');
  await t.says('nick', 'It’s the twenty-fourth. Christmas is tomorrow. Nobody ever gets that right.');
  await t.says('ashby', 'Put it down, dear. I have buried quicker men than you.');
  await t.says('halvorsen', 'Nobody shoots. Shoot the wrong one, and you do its work for it.');
  stage.camera('wide');
  stage.armed(true);
  await t.tell('I had the shotgun from under the till. Two shells: one for whoever it was, and one in case I was wrong.');
  await t.says('nick', 'One.');
  stage.camera('wide');
  await t.tell('I had been awake for thirty hours. After thirty hours a night doesn’t come back to you in order. It comes back in pieces.');
  await t.says('nick', 'Two.', { zoom: 2.1 });
  sound.switchOff();
  sound.bed('hum', 0, 0.1);
  stage.camera('wide', 1, 1400);
  await t.tell('Then the heater quit.');
  stage.armed(false);
  sound.bed('clock', 0);
}

async function sixCups(t: Teller): Promise<void> {
  const { stage, sound } = t;
  await t.title('Five customers, six cups', 34);
  stage.diner({
    snow: 34,
    clock: [11, 15],
    stools: STOOLS,
    poses: { dale: { cards: true, still: true } },
    props: ['tree', 'cups', 'sixth cup', 'pie', 'case'],
  });
  stage.lights('warm');
  stage.camera('wide', 1, 0);
  sound.bed('hum', 1);
  sound.bed('wind', 0.35);
  await t.tell('The road was shut, the phone was dead, and I had five customers. I count things at night. It keeps me awake.', { drop: true });
  await t.tell('Five customers. Six cups.');
  stage.camera('ashby', 1.5, 500);
  void t.beat(700).then(() => stage.camera('crane', 1.5, 4200));
  await t.tell('I counted again. An undertaker, a trucker, a shop Santa, a Norwegian and a man who sold alarm clocks. Five.');
  stage.closeup('cup');
  await t.tell('The sixth cup stood by the empty stool. It had a black thumbprint on the handle, and next to it lay five sugar packets, emptied and folded flat.');
  stage.closeup(null);
  await t.says('jo', 'Who had the sixth coffee?');
  await t.tell('Nobody looked at the cup. Everybody looked at each other.');
  await t.says('dale', 'Maybe you poured one for yourself, Jo.');
  await t.tell('Maybe I had. Dale was shuffling cards, left hand to right hand and back again, pretty as a fountain. Something about it bothered me. I put it down to the hour.');
  await t.says('ashby', 'Thirty years of funerals, and I still don’t care for a warm cup and an empty chair.');
  sound.bed('clock', 1);
  await t.says('nick', 'Does anybody else hear ticking?');
  stage.camera('crane');
  await t.tell('We all heard it now. It was coming from the salesman’s suitcase.');
  await t.says('nick', 'What’s in the case, pal?');
  await t.says('crane', 'Samples.');
  await t.says('nick', 'Samples of what?');
  await t.says('crane', 'Please don’t shake it.');
  await t.tell('Nick shook it.', { hold: 450 });

  sound.bed('clock', 0);
  sound.ring(3.2);
  stage.change({ props: ['tree', 'cups', 'sixth cup', 'pie', 'open case'] });
  stage.camera([1380, 560], 1.3, 200);
  stage.shake(0.8);
  stage.word('RRRRING!', 60, 26, 26, '#f0a92e', 1400);
  await t.tell('Forty alarm clocks went off at once.', { hold: 300 });
  const ducked = await t.react('Duck!', 1.5);
  bang(t);
  sound.glass();
  stage.camera('wide', 1, 160);
  stage.change({ clock: 'shot', props: ['tree', 'cups', 'sixth cup', 'broken pie', 'open case'], poses: { dale: { still: true } } });
  await t.tell(`So did Nick’s revolver. ${ducked ? 'I was on the floor by then.' : 'It parted my hair.'}`);
  stage.camera([1180, 400], 1.45);
  await t.tell('The bullet took the pie case, the wall clock and the top of Mr. Crane’s ear, in that order.');
  stage.pose('crane', { bandage: true });
  await t.says('crane', 'That was my good ear!');
  stage.camera([560, 470], 1.7, 250);
  await t.tell('Dale got to the gun first. He took hold of Nick’s wrist with his left hand, and he turned it.');
  sound.crack();
  stage.shake(0.7);
  stage.word('CRACK!', 56, 34, 24, '#fbf5e2');
  await t.says('nick', 'My wrist! What are you made of?');
  await t.says('dale', 'Clean living.');
  stage.pose('nick', { splint: true });
  stage.camera('nick', 1.7);
  await t.tell('It got a laugh. The gun went in the bread bin, and the wrist went in a splint: one wooden spoon, two yards of tinsel.');
  sound.thud();
  stage.change({ props: ['tree', 'cups', 'sixth cup', 'broken pie', 'case', 'money'] });
  stage.camera([842, 520], 1.6, 260);
  await t.tell('Then Nick’s sack fell over and split down the side. It wasn’t full of toys.');
  await t.says('ashby', 'Forty thousand dollars, in department-store bands. Somebody has been naughty.');
  stage.camera('wide');
  await t.tell('We were all looking at the money. That’s the only excuse I have.');
  sound.dread();
  stage.closeup('clean cup');
  await t.tell('When I turned round, the sixth cup was in the drying rack. Clean, and still dripping.');
  stage.closeup(null);
}

async function theRadio(t: Teller): Promise<void> {
  const { stage, sound } = t;
  await t.title('Nobody touch the radio', 56);
  stage.diner({
    snow: 56,
    clock: 'shot',
    stools: STOOLS,
    poses: { dale: { still: true }, nick: { splint: true }, crane: { bandage: true } },
    props: ['tree', 'radio', 'broken pie', 'case'],
  });
  stage.lights('lamp');
  stage.camera('wide', 1, 0);
  stage.camera([940, 520], 1.6, 5000);
  sound.bed('hum', 0.8);
  sound.bed('wind', 0.6);
  await t.tell('By two the coffee was gone, and so was the conversation. The radio had been dead since the storm hit. At ten past two it cleared its throat.', { drop: true });
  sound.bed('static', 1);
  stage.camera([940, 540], 2.1);
  await t.says('radio', '…ood morning, travellers. Here is the list for the twenty-fourth of December.');
  await t.says('radio', 'Asleep at this hour: the Henderson family, all four. Father Moss. The night man at the reservoir.');
  await t.says('nick', 'What is this, the lost and found?');
  stage.camera([940, 540], 2.1);
  // One of the six is not awake, and not asleep either. Two, if the reader has nodded off.
  await t.says('radio', `Awake at this hour, at the Polaris Diner: ${t.night.nap ? 'four' : 'five'}.`);
  stage.camera('wide');
  await t.tell('I counted us. I got six.');
  stage.camera([860, 500], 1.7);
  await t.tell('Nick reached over to turn it off.', { hold: 300 });
  sound.thud();
  stage.shake(0.6);
  stage.word('THUNK!', 52, 30, 24, '#fbf5e2');
  stage.pose('nick', { pinned: true });
  await t.tell('Halvorsen nailed Nick’s sleeve to the counter with a fork.');
  await t.says('halvorsen', 'Nobody touch the radio.');
  await t.says('halvorsen', 'I have heard this list before. Bear Island, the winter of ’61. Nine men. It read our names in the order that we went.');
  await t.says('jo', 'Went where?');
  await t.says('halvorsen', 'To sleep.');
  stage.lights('dark');
  sound.pop();
  void t.beat(260).then(() => stage.lights('lamp'));
  await t.tell('The lamp over the counter dipped, and came back.');
  await t.says('halvorsen', 'It comes on the long nights. While you are awake, it can’t touch you. When you sleep, it takes your place, and it wears you the way you dream yourself.');
  stage.pose('halvorsen', { hand: true });
  await t.says('halvorsen', 'That is how we knew, in the end. Nobody limps in his dreams. Nobody dreams his own scars.');
  await t.tell('He held up his right hand. Two of the fingers had stayed on Bear Island.');
  stage.pose('halvorsen', { hand: false });
  await t.says('ashby', 'I limp beautifully, thank you.');
  await t.says('dale', 'Don’t look at me. Never had a scratch in my life.');
  stage.camera([940, 540], 2.1, 300);
  await t.says('radio', 'Asleep at this hour, at the Polaris Diner: Mr. Crane.');
  stage.pose('crane', { asleep: true });
  stage.camera([1420, 540], 1.8, 400);
  await t.tell('We all turned round. Mr. Crane had his cheek on his suitcase. He was smiling.');

  sound.switchOff();
  sound.bed('hum', 0, 0.1);
  sound.bed('static', 0, 0.1);
  stage.change({ lit: false });
  stage.lights('dark');
  stage.camera('wide', 1, 900);
  await t.tell('The lights went.', { hold: 800 });
  // One stool is empty now. Nobody mentions it.
  const { dale: _, ...seated } = STOOLS;
  stage.change({ stools: seated });
  stage.thing('glimpse', 1320);
  sound.dread();
  await t.tell('In the dark, somebody stood up who was too tall.');
  await t.says('halvorsen', 'Down! Everybody down!', { stay: true, hold: 400 });
  flare(t);
  void t.beat(1100).then(() => stage.thing(null));
  await t.tell('Halvorsen put a flare into the ceiling. For half a second there were antlers on the wall.');
  stage.change({ stools: { ...STOOLS, dale: 6 }, shift: { dale: [-110, -92] } });
  stage.pose('dale', { grip: true });
  stage.camera([1370, 400], 1.5, 300);
  await t.tell('Then there was only Dale, standing behind Mr. Crane with both hands on his collar.');
  await t.says('dale', 'I’ve got him. I’ve got him! He’s all right.', { stay: true, hold: 500 });
  const quick = await t.react('Wake him!', 2.2);
  sound.ring(2);
  stage.change({ props: ['tree', 'radio', 'broken pie', 'open case'] });
  stage.shake(0.7);
  stage.word('RRRRING!', 60, 26, 26, '#f0a92e', 1200);
  await t.tell(
    `${quick ? 'I got to the suitcase first.' : 'Miss Ashby put her stick through the suitcase.'} Forty clocks said good morning, and Mr. Crane opened his eyes.`,
  );
  stage.pose('crane', { asleep: false, still: true });
  await t.says('crane', 'I was only resting my eyes.', { stay: true });
  stage.camera('wide', 1, 1600);
  await t.tell('The flare burned down. In the last of the red light I saw the window.');
  sound.dread();
  stage.closeup('window');
  await t.tell('Under the snow line there was a hand against the glass. A man’s hand, in a burnt glove.');
  await t.tell('It was on the outside.');
  stage.closeup(null);
  stage.change({ stools: STOOLS, shift: {}, props: ['tree', 'radio', 'broken pie', 'case'] });
  stage.pose('dale', { grip: false });
  stage.lights('cold');
  await t.tell('I counted us again. Six.');
}

async function snowedIn(t: Teller): Promise<void> {
  const { stage, sound } = t;
  await t.title('Snowed in', 12);
  stage.road();
  stage.lights('outside');
  stage.camera('wide', 1, 0);
  sound.bed('hum', 0);
  sound.bed('wind', 1);
  await t.tell('It started with headlights. Ten to ten at night. The last bus had left me a Norwegian and a shop Santa, and now three pairs of lights were coming down the pass sideways.', { drop: true });
  stage.arrive('hearse');
  await t.tell('The hearse was first. It went round the pumps like a skater and stopped an inch from my door.');
  stage.camera([640, 640], 1.7);
  await t.says('ashby', 'Is the kitchen still open?', { stay: true });
  stage.camera('wide', 1, 300);
  stage.arrive('coupe');
  await t.beat(480);
  sound.crash();
  stage.shake(1.3);
  stage.word('KRRASH!', 60, 30, 28);
  await t.tell('The little car behind it came in backwards, and took out pump number one.');
  stage.camera([1040, 560], 1.5, 1800);
  await t.tell('Gasoline on snow looks like nothing at all.', { hold: 650 });
  stage.camera('wide', 1, 160);
  noon(t);
  stage.arrive('rig');
  await t.tell('Then it looks like noon.');
  sound.glass();
  stage.closeup('cut');
  await t.tell('The driver was hugging a suitcase, and his door was jammed. I put my fist through the window. That’s how I cut my hand open, from the thumb to the wrist.');
  stage.closeup(null);
  stage.hero('dale');
  stage.camera([760, 520], 1.25);
  await t.tell('The door still wouldn’t give. Then there was a big man next to me in a red cap. He got his left hand around the handle, and the handle was on fire.');
  await t.says('dale', 'On three, friend. One—', { stay: true, hold: 0 });
  const pulled = await t.react('Pull!', 2);
  sound.crash();
  stage.shake(1);
  stage.word('KRANG!', 58, 30, 28, '#fbf5e2');
  await t.tell(pulled ? 'We both pulled on one.' : 'He pulled on one.');
  await t.says('dale', `${pulled ? 'That’s the way. ' : ''}Never wait for three. Nothing good ever happened on three.`, { zoom: 1.35 });
  stage.hero(null);
  stage.camera('wide', 1, 500);
  await t.tell('We made ten yards.', { hold: 450 });
  noon(t);
  await t.tell('Then the other pump went.');
  stage.camera([620, 700], 1.6);
  await t.tell('I lay in the snow and counted. Ten fingers. One salesman. One suitcase, ticking.');
  stage.closeup('burn');
  await t.tell('The big man had his arm in a snowdrift up to the elbow. When he took it out, the glove had melted to his palm.');
  stage.closeup(null);
  stage.hero('dale');
  await t.says('dale', 'Don’t tell the others. They’ll only be nice to me all night.');

  stage.diner({
    snow: 12,
    clock: [9, 56],
    stools: { ...STOOLS, dale: 4 },
    poses: { dale: { burnt: true } },
    props: ['tree', 'sixth cup', 'pie', 'case'],
  });
  stage.lights('warm');
  stage.camera('dale', 1.7, 0);
  sound.bed('fire', 0.15);
  sound.bed('hum', 1);
  sound.bed('wind', 0.35);
  await t.tell('His name was Dale. I poured him the first coffee of the night. He took five sugars and folded the empty packets flat, and he drank it with the bad hand, to show me that he could.');
  await t.says('dale', 'I’ll just shut my eyes for five minutes in the cab. Wake me if it’s Christmas.', { zoom: 1.7 });
  const { dale: _, ...others } = STOOLS;
  stage.change({ stools: others });
  stage.camera('wide', 1, 1400);
  await t.tell('I watched the light in his cab go out.');
  sound.bell();
  stage.change({ stools: STOOLS, poses: { dale: { still: true } } });
  await t.tell('Five minutes later the bell over the door rang, and Dale came in, stamping the snow off his boots. He sat down two stools along.');
  await t.says('dale', 'Coffee, please. Black.', { zoom: 2 });
  sound.dread();
  sound.bed('hum', 0);
  sound.bed('fire', 0);
  await t.black(1500);
}

async function inOrder(t: Teller): Promise<void> {
  t.sound.bed('clock', 0.6);
  await t.sort([
    { title: 'Snowed in', snow: 12, time: '9:50 pm', note: 'A burning door. Five sugars.' },
    { title: 'Five customers, six cups', snow: 34, time: '11:15 pm', note: 'A deck of cards. A washed cup.' },
    { title: 'Nobody touch the radio', snow: 56, time: '2:10 am', note: 'Nobody dreams his own scars.' },
    { title: 'The bill', snow: 78, time: '4:40 am', note: 'One. Two.' },
  ]);
}

// The way out

async function closeEyes(t: Teller): Promise<void> {
  for (let closed = 0; closed <= 1.02; closed += 0.02) {
    t.close(closed);
    await t.beat(34);
  }
  await t.beat(700);
}

/** Everybody fired, or both shells went into the wrong people. */
async function keepTheChange(t: Teller, everybody: boolean): Promise<Ending> {
  const { stage, sound } = t;
  if (everybody) {
    await t.says('nick', 'Three.', { zoom: 2.1, hold: 200 });
    for (const x of [40, 62, 50, 30]) {
      bang(t, 'BLAM!', x);
      await t.beat(170);
    }
    stage.change({ stools: { dale: 2, crane: 6 }, poses: { dale: { still: true }, crane: { bandage: true, scarf: true, still: true } } });
    stage.breath([]);
    stage.camera('wide');
    await t.tell('Everybody fired. When the smoke cleared, two of them were still standing. There wasn’t a mark on them.');
  } else {
    stage.change({ stools: { dale: 2 }, poses: { dale: { still: true } } });
    stage.breath([]);
    stage.camera('dale');
    await t.tell('That was the last shell. Somebody started clapping, slowly. It was Dale. Both hands.');
  }
  stage.armed(false);
  sound.bed('clock', 0);
  await t.tell(`${everybody ? 'Dale' : 'He'} came round the counter and poured me a coffee with his left hand. He didn’t spill a drop.`);
  sound.dread();
  await t.says('dale', 'You look tired, Jo.', { zoom: 2.2 });
  await t.tell('I was.');
  await closeEyes(t);
  return 'change';
}

/** The reader fell asleep somewhere along the way. It comes out when Jo looks at her own hand. */
async function restingYourEyes(t: Teller, where: 'counter' | 'floor' | 'hearse'): Promise<Ending> {
  const { stage, sound, night } = t;
  const seconds = night.nap?.seconds ?? 1;
  sound.bed('clock', 0);
  await t.tell(
    {
      counter: 'I lifted the shotgun. That was when I saw my own hand.',
      floor: 'I only shut my eyes for a second. When I opened them, I was looking at my own hand.',
      hearse: 'I reached for the gun. That was when I saw my own hand.',
    }[where],
  );
  stage.armed(false);
  t.close(0);
  sound.dread();
  stage.closeup('whole');
  await t.tell('I had cut it open at ten to ten, from the thumb to the wrist. There was nothing wrong with it.');
  if (!night.dead.has('halvorsen')) await t.says('halvorsen', 'Nobody dreams his own scars.', { stay: true });
  await t.tell(`I tried to remember falling asleep. It couldn’t have been more than ${seconds === 1 ? 'a second' : `${seconds} seconds`}.`);
  stage.closeup(null);
  if (where === 'counter' && !night.dead.has('nick')) {
    await t.says('nick', 'Three.', { zoom: 2.1, hold: 200 });
    bang(t);
  }
  if (where === 'hearse') {
    stage.camera('wide');
    stage.breath((['ashby', 'nick', 'halvorsen'] as const).filter((who) => !night.dead.has(who)));
    await t.tell(
      `It was very cold in the hearse. You could see everybody’s breath except ${night.dead.has('crane') ? 'mine' : 'Mr. Crane’s and mine. He winked'}.`,
    );
  }
  await t.black(1400);
  stage.diner({ snow: 12, clock: [9, 50], stools: {}, props: ['tree', 'sixth cup', 'pie'] });
  stage.lights('warm');
  stage.camera('wide', 1, 0);
  sound.bed('hum', 1);
  sound.bed('wind', 0.4);
  sound.band('slow');
  await t.tell(`The Polaris was ${where === 'hearse' ? 'up and open' : 'open'} again by next December. People say the coffee is good.`);
  await t.tell('I wouldn’t know. I never touch it.');
  sound.band(null);
  return 'resting';
}

async function fight(t: Teller): Promise<'awake' | 'asleep'> {
  const { stage, sound, night } = t;
  const has = (who: Who): boolean => !night.dead.has(who);
  const left = Object.fromEntries((['ashby', 'nick', 'halvorsen', 'crane'] as const).filter(has).map((who) => [who, STOOLS[who]]));

  await t.says('dale', 'Jo. And I was going to leave a tip.', { zoom: 1.9 });
  sound.bed('clock', 0);
  stage.change({ stools: left });
  stage.thing('up', 470);
  stage.camera([560, 330], 1.25, 2200);
  sound.dread();
  await t.tell('He stood up. Then he went on standing up.');
  sound.band('fast');
  for (const lamp of [0, 1, 2]) {
    stage.loseLamp(lamp);
    sound.pop();
    stage.word('POP!', 24 + lamp * 26, 14, 15, '#fbf5e2', 500);
    await t.beat(210);
  }
  stage.lights('dark');
  stage.camera('wide', 1, 600);
  await t.tell('The antlers took out the lamps: one, two, three.');
  if (has('halvorsen')) {
    await t.says('halvorsen', 'Stay awake! Look at it, and stay awake!', { stay: true, hold: 500 });
    flare(t);
  }
  if (has('nick')) {
    for (const x of [44, 60, 52]) {
      bang(t, 'BLAM!', x);
      await t.beat(190);
    }
    await t.tell('Nick gave it everything in the revolver. He might as well have thrown the money.');
  }
  if (has('ashby')) {
    sound.crack();
    stage.word('SHHHNK!', 34, 30, 24, '#fbf5e2');
    stage.shake(0.6);
    await t.tell('Miss Ashby pulled two feet of steel out of her walking stick, and took off an antler at the root.');
    await t.says('ashby', 'I was saving that for my sister.', { stay: true });
  }
  sound.band(null);
  stage.lights('dark');
  stage.thing('near');
  stage.camera('wide', 1, 900);
  await t.tell('It didn’t even turn round. It bent down until its face was next to mine, and everything went quiet.');
  await t.says('it', 'Sleep.', { hold: 700 });
  if (night.nap || !(await t.stayAwake())) return 'asleep';

  sound.band('fast');
  await t.says('jo', 'Pal, I work nights.');
  sound.crash();
  stage.shake(0.8);
  stage.word('CLANG!', 50, 34, 26, '#fbf5e2');
  await t.tell('I kicked the fryer over onto the gas ring.');
  await t.tell('Grease on a gas ring looks like nothing at all.', { hold: 650 });
  stage.thing('up', 800);
  noon(t);
  await t.tell('Then it looks like noon.');
  await t.tell('It went up like a Christmas tree in January, and it took the Polaris with it.');
  stage.closeup('door');
  await t.tell('The door was jammed, and the handle was glowing. Somebody behind me said: on three.');
  await t.react('Pull!', 3);
  sound.crash();
  stage.word('KRANG!', 50, 30, 30, '#fbf5e2');
  stage.shake(1.4);
  stage.flash('#fff6d6', 1);
  await t.tell('I pulled on one.');
  sound.band(null);
  sound.boom();
  stage.flash('#fff6d6', 1);
  await t.black(1700);
  stage.closeup(null);
  return 'awake';
}

async function theHearse(t: Teller): Promise<Ending> {
  const { stage, sound, night } = t;
  const alive = (['ashby', 'nick', 'halvorsen', 'crane'] as const).filter((who) => !night.dead.has(who));
  const lost = (['ashby', 'nick', 'halvorsen'] as const).find((who) => night.dead.has(who));
  const heads = alive.length + 1;
  const craneIsHere = alive.includes('crane');

  stage.hearse([...alive]);
  stage.lights('dawn');
  stage.camera('wide', 1, 0);
  sound.bed('hum', 0);
  sound.bed('fire', 0.2);
  sound.bed('wind', 0.3);
  await t.tell(`We sat in the hearse and watched it burn. ${capital(NUMBERS[heads] ?? '')} of us, one blanket, one shotgun, ${night.shells === 1 ? 'one shell' : 'no shells'}.`);
  if (lost) await t.tell(`${NAMES[lost]} was still in there. That one is mine, and I’ll keep it.`);
  await t.tell('We had dug Dale out from under the window. The real one. He had got that far.');
  if (lost === 'ashby') await t.tell('There was an empty coffin in the back. She had been taking it over the pass for somebody else.');
  else await t.says('ashby', 'There is an empty one in the back. He can have it. No charge.');
  if (lost !== 'nick') await t.says('nick', 'Forty thousand dollars, and do you know what I saved? The sack.');
  if (craneIsHere) {
    stage.camera('crane', 1.7);
    await t.tell('Mr. Crane had lost his hat, his glasses and his bandage in the fire. He looked well. He looked better than any of us.');
  }
  sound.bed('static', 1);
  stage.camera('wide');
  await t.says('radio', 'Good morning, travellers. Asleep at this hour, on the pass road: nobody.');
  const awake = heads - (craneIsHere ? 1 : 0) - (night.nap ? 1 : 0);
  await t.says('radio', `Awake at this hour, on the pass road: ${NUMBERS[awake]}.`);
  sound.bed('static', 0);

  const all = capital(NUMBERS[heads] ?? '');
  if (awake === heads) {
    await t.tell(`I count things. I counted us. ${all}. I counted again, to be sure.`);
    await t.tell(`${all}.`);
    return paid(t);
  }

  await t.tell(`I count things. I counted us. ${all}.`);
  sound.dread();
  if (night.nap) return restingYourEyes(t, 'hearse');
  if (night.shells > 0) {
    stage.armed(true);
    const options: Option<Who | 'nobody'>[] = [
      ...SUSPECTS.filter((s) => s.id !== 'dale'),
      { id: 'nobody', label: 'Nobody', note: 'put the gun down' },
    ];
    const pick = await t.choose('One shell left. Who isn’t here?', options, 25);
    if (pick === 'crane') {
      stage.camera('crane', 1.7);
      await t.says('jo', 'Mr. Crane. How’s the ear?');
      stage.hearse([...alive], true);
      await t.tell('He smiled, and put his hand up to it.');
      stage.camera('crane', 2.1, 260);
      await t.tell('It was the wrong ear.');
      night.shells--;
      night.fired++;
      night.dead.add('crane');
      stage.recoil();
      bang(t);
      stage.hearse(alive.filter((who) => who !== 'crane'));
      stage.armed(false);
      stage.closeup('snow in crane');
      await t.tell('It snowed in the hearse for a while.');
      stage.closeup(null);
      return paid(t);
    }
    stage.armed(false);
    if (pick !== null && pick !== 'nobody') {
      stage.camera(pick);
      await t.tell(`I looked at ${NAMES[pick]}. ${NAMES[pick]} looked at me. You could see both of us breathing. I put the gun down.`);
    }
  } else {
    await t.tell('The gun was empty. So was I.');
  }
  await t.tell('Mr. Crane tucked the blanket in around me.');
  await t.says('crane', 'You look tired, Jo. Get some sleep.', { zoom: 2 });
  await closeEyes(t);
  return 'sleep';
}

async function paid(t: Teller): Promise<Ending> {
  t.sound.band('slow');
  await t.tell('The plough got through at eight. They found the real Mr. Crane in the spring, when the snow went.');
  await t.tell('I wrote one bill that morning. One coffee, five sugars. Paid.');
  t.sound.band(null);
  return 'paid';
}

async function three(t: Teller): Promise<Ending> {
  const { stage, sound, night } = t;
  t.chapter = 'The bill';
  stage.diner(standoff());
  stage.lights('cold');
  stage.camera('wide', 1, 0);
  stage.armed(true);
  sound.bed('hum', 0);
  sound.bed('wind', 0.8);
  sound.bed('clock', 0.8);
  // Two of them have no breath. One has a scarf over his mouth, so it might be nothing.
  stage.breath(['ashby', 'nick', 'halvorsen']);
  await t.tell('The heater had just quit. In ten seconds it was as cold in there as it was on the road.');
  stage.camera('nick', 2);
  await t.tell('Nick’s mouth was already making the next word.');
  stage.camera('wide');
  await t.tell('Nothing good ever happens on three.');

  let seconds = 20;
  for (;;) {
    const pick = await t.choose(
      seconds === 20 ? 'Who do you shoot?' : 'One shell left. Who do you shoot?',
      SUSPECTS.filter((s) => !night.dead.has(s.id)),
      seconds,
    );
    if (night.nap) return restingYourEyes(t, 'counter');
    if (pick === null) return keepTheChange(t, !night.dead.has('nick'));

    night.shells--;
    night.fired++;
    stage.recoil();
    bang(t);
    stage.camera(pick, 1.7, 200);

    if (pick === 'dale') {
      await t.tell('I didn’t wait for three. It hit Dale square in the chest. He looked down at the hole, and so did I.');
      sound.dread();
      stage.closeup('snow in dale');
      await t.tell('There wasn’t any blood. It was snowing in there.');
      stage.closeup(null);
      break;
    }

    if (pick === 'crane') {
      await t.tell('I didn’t wait for three. I shot the man with the alarm clock.');
      sound.dread();
      stage.closeup('snow in crane');
      await t.tell('There wasn’t any blood. It was snowing in there.');
      stage.closeup(null);
      night.dead.add('crane');
      if (night.shells === 0) return keepTheChange(t, false);
      const { crane: _, ...others } = STOOLS;
      stage.change({ stools: others });
      stage.breath(['ashby', 'nick', 'halvorsen']);
      stage.camera('dale', 1.8);
      await t.tell('Somebody started clapping. It was Dale. Both hands.');
      await t.says('dale', 'How did you know, Jo?', { zoom: 1.8 });
      await t.says('jo', 'He shut his eyes at ten past two. You shut yours at ten.');
      night.shells--;
      night.fired++;
      stage.recoil();
      bang(t);
      await t.tell('That was the second shell.');
      stage.closeup('snow in dale');
      await t.tell('It was snowing in him too.');
      stage.closeup(null);
      break;
    }

    // Anybody else bleeds.
    night.dead.add(pick);
    await t.tell(`I didn’t wait for three. I shot ${NAMES[pick]}.`);
    await t.tell('There was blood. It steamed in the cold.');
    if (pick === 'nick') await t.says('nick', 'I only got to two.');
    if (pick === 'halvorsen') await t.says('halvorsen', 'Still me.');
    if (pick === 'ashby') await t.says('ashby', 'Oh, for heaven’s sake. The paperwork.');
    if (night.shells === 0) return keepTheChange(t, false);
    const stools = Object.fromEntries(Object.entries(STOOLS).filter(([who]) => !night.dead.has(who as Who)));
    stage.change({ stools });
    stage.breath((['ashby', 'nick', 'halvorsen'] as const).filter((who) => !night.dead.has(who)));
    stage.camera('wide');
    seconds = 10;
  }

  stage.armed(false);
  if ((await fight(t)) === 'asleep') return restingYourEyes(t, 'floor');
  return theHearse(t);
}

/** Tells the night, all of it or only the end, and resolves with how it ended. */
export async function tellNight(t: Teller, from: 'the top' | 'three'): Promise<Ending> {
  if (from === 'the top') {
    await theBill(t);
    await sixCups(t);
    await theRadio(t);
    await snowedIn(t);
    await inOrder(t);
  }
  return three(t);
}
