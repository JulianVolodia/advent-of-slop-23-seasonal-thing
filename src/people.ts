// The five customers. Every figure stands at (0, 0), on the line of the counter, and faces us.

import { INK, at, dot, flat, limb, shape, stroke } from './ink';

export type Who = 'ashby' | 'dale' | 'nick' | 'halvorsen' | 'crane';

export const NAMES: Record<Who, string> = {
  ashby: 'Miss Ashby',
  dale: 'Dale',
  nick: 'Nick',
  halvorsen: 'Halvorsen',
  crane: 'Mr. Crane',
};

export interface Pose {
  /** Pointing something at somebody. */
  armed?: boolean;
  /** Dale, shuffling. */
  cards?: boolean;
  /** Dale, drinking with the hand that was in the fire. */
  burnt?: boolean;
  /** Crane, once the bullet has been through. */
  bandage?: boolean;
  /** Crane, with his mouth covered. */
  scarf?: boolean;
  /** Crane, without hat, glasses or bandage. */
  bare?: boolean;
  /** Nick, once Dale has been at his wrist. */
  splint?: boolean;
  /** Nick, with a fork through his sleeve. */
  pinned?: boolean;
  /** Dale, with both hands on somebody's collar. */
  grip?: boolean;
  /** Crane, touching an ear. */
  ear?: boolean;
  asleep?: boolean;
  /** Halvorsen, showing his right hand. */
  hand?: boolean;
  /** Never blinks. */
  still?: boolean;
}

const eyes = (y: number, gap: number, iris: string, brow: { y: number; width: number; color: string }): string => {
  const eye = (x: number): string =>
    flat(`M${x - 13} ${y}q13-16 26 0q-13 12-26 0Z`, '#fbf5e2') +
    `<circle cx="${x + 1}" cy="${y - 1}" r="6" fill="${iris}"/><circle cx="${x + 1}" cy="${y - 1}" r="3" fill="${INK}"/>` +
    stroke(`M${x - 15} ${y}q15-18 30 0`, 5);
  return (
    `<g class="eyes">${eye(-gap)}${eye(gap)}</g>` +
    `<g class="brow left">${stroke(`M${-gap - 17} ${y - brow.y + 3}q15-10 32 1`, brow.width, brow.color)}</g>` +
    `<g class="brow right">${stroke(`M${gap - 15} ${y - brow.y + 1}q17-11 32-1`, brow.width, brow.color)}</g>`
  );
};

const mouth = (shut: string, open: string): string =>
  `<g class="mouth"><g class="shut">${shut}</g><g class="open">${open}</g></g>`;

/** Dots on the side away from the lamp. */
const shade = (who: Who, outline: string): string =>
  `<clipPath id="lit-${who}"><path d="${outline}"/></clipPath>` +
  `<path clip-path="url(#lit-${who})" d="M20-360H230V90H58L30-40L46-140L14-184L32-246Z" fill="url(#tone)"/>`;

const fist = (x: number, y: number, color: string): string =>
  shape(`M${x - 23} ${y - 14}c6-14 38-16 46-2c6 14 2 32-10 36c-14 4-32 2-38-8c-4-8-2-18 2-26Z`, color, 5) +
  stroke(`M${x - 4} ${y - 18}v14M${x + 9} ${y - 18}v14`, 3);

// What they point at each other. Everything points right; `at` can turn it round.
const revolver =
  shape('M4-30H112V-12H4Z', '#b6c4bd', 5) +
  shape('M16-36H54V-4H16Z', '#8c9e97', 5) +
  stroke('M28-34V-6M41-34V-6', 3) +
  stroke('M10-6C12 14 36 14 40-4M106-36V-30', 5);
const smallPistol =
  shape('M0-30H88V-12H0Z', '#cfd8cf', 5) +
  shape('M10-36H42V-6H10Z', '#fbf1d2', 5) +
  stroke('M4-4C6 14 28 14 30-2M82-36V-30', 5);
const flareGun =
  shape('M0-38H84V-4H0Z', '#ef7d2c', 5) + shape('M76-44H92V2H76Z', '#c9561a', 5) + stroke('M8-2C10 16 32 16 34-2', 5);
const carvingKnife =
  shape('M-11 0L-13-128C-8-150 6-164 19-172L17 0Z', '#e6efe8', 5) + stroke('M9-150L8-8', 3, '#9fb3ab');
export const alarmClock =
  stroke('M-22 34l-10 14M22 34l10 14', 7) +
  dot(-24, -36, 15, '#f0a92e') +
  dot(24, -36, 15, '#f0a92e') +
  dot(0, 0, 40, '#d8321f', 6) +
  dot(0, 0, 28, '#fbf1d2', 4) +
  stroke('M0 0V-18M0 0L12 8', 5);

const ashby = (o: Pose): { body: string; front: string } => {
  const coat = 'M-124 90C-122-56-96-102-42-116H42C96-102 122-56 124 90Z';
  const head = 'M-44-246C-50-190-36-150 0-138C36-150 50-190 44-246C40-294-40-294-44-246Z';
  return {
    body:
      shape(coat, '#cf962c') +
      stroke('M0-14V90M-84 90C-84 34-80 4-68-22M84 90C84 34 80 4 68-22', 4) +
      dot(14, 14, 7, INK, 0) +
      dot(14, 52, 7, INK, 0) +
      shape('M-18-158H18V-108L0-88L-18-108Z', '#d8a684') +
      shape(
        'M-44-126C-78-116-84-84-62-64C-42-46-14-40 0-10C14-40 42-46 62-64C84-84 78-116 44-126C38-100 18-80 0-76C-18-80-38-100-44-126Z',
        '#1d1b1f',
      ) +
      dot(0, -42, 9, '#f0a92e', 4) +
      shape('M-31-318C-33-362 33-362 31-318C31-292-31-292-31-318Z', '#1d1b1f') +
      stroke('M-18-338Q0-348 18-338', 3, '#5d5a63') +
      shape(head, '#f0cdab') +
      shade('ashby', `${head}${coat}`) +
      shape('M-52-204C-72-294-34-314 0-314C34-314 72-294 52-204C50-240 36-262 6-270C-20-264-46-246-52-204Z', '#1d1b1f') +
      flat('M-16-311C-34-296-44-274-48-240L-35-254C-28-276-18-294-2-309Z', '#efeadb') +
      dot(-48, -184, 7, '#fbf1d2', 3) +
      dot(48, -184, 7, '#fbf1d2', 3) +
      eyes(-214, 19, '#4c7a63', { y: 25, width: 5, color: INK }) +
      stroke('M2-210C4-198 11-188 8-182C4-178-4-178-7-181', 4) +
      stroke('M-32-184Q-29-172-20-166M32-184Q29-172 20-166', 3) +
      mouth(
        flat('M-15-161Q-7-169 0-165Q7-169 15-161Q0-151-15-161Z', '#b3231a') + stroke('M-14-161Q0-157 14-161', 2.5),
        flat('M-14-163Q-7-171 0-167Q7-171 14-163Q11-143 0-143Q-11-143-14-163Z', '#b3231a') +
          flat('M-8-161Q0-164 8-161Q6-150 0-150Q-6-150-8-161Z', '#3a0b08'),
      ),
    front: o.armed
      ? limb('M84-58L128-20L186-58', '#cf962c', 42) +
        stroke('M172-48L190-60', 40, '#1d1b1f') +
        at(214, -60, smallPistol) +
        fist(206, -66, '#f0cdab')
      : limb('M-96 78V-40C-96-76-58-76-58-46', '#5d3a20', 9),
  };
};

const dale = (o: Pose): { body: string; front: string } => {
  const coat = 'M-180 90C-178-58-134-104-62-122H62C134-104 178-58 180 90Z';
  const head = 'M-54-264C-58-196-48-146 0-138C48-146 58-196 54-264Z';
  const glove = '#b98246';
  const deck = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    const x = -92 + t * 184;
    const y = -34 - Math.sin(t * Math.PI) * 62;
    return `<g class="card" style="animation-delay:${(-t * 0.7).toFixed(2)}s"><g transform="translate(${x} ${y}) rotate(${-50 + t * 100})">${shape('M-15-22H15V22H-15Z', '#fbf1d2', 4)}${flat('M0-10L8 0L0 10L-8 0Z', i % 2 ? '#d8321f' : INK)}</g></g>`;
  }).join('');
  return {
    body:
      shape('M-54-236C-74-246-76-204-54-198Z', '#d88f60') +
      shape('M54-236C74-246 76-204 54-198Z', '#d88f60') +
      shape(coat, '#66743a') +
      stroke('M-120 90C-118 20-114-16-104-42M120 90C118 20 114-16 104-42', 4) +
      shape('M-36-130H36L28-30H-28Z', '#c2442f') +
      stroke('M-16-120V-34M0-124V-32M16-120V-34M-32-96H32M-30-64H30', 3, '#701c12') +
      shape('M-66-126C-88-112-90-90-80-74L-28-24L-10-82L-36-136Z', '#f1e6c8') +
      shape('M66-126C88-112 90-90 80-74L28-24L10-82L36-136Z', '#f1e6c8') +
      shape(head, '#e6a373') +
      shade('dale', `${head}${coat}`) +
      flat('M-44-206q14-8 22 2q-8 10-22-2ZM44-206q-14-8-22 2q8 10 22-2Z', '#d8703f') +
      shape(
        'M-58-232C-66-160-44-110 0-106C44-110 66-160 58-232C52-206 42-198 28-196C12-206-12-206-28-196C-42-198-52-206-58-232Z',
        '#6a4123',
      ) +
      stroke('M-34-150Q-30-132-18-124M34-150Q30-132 18-124M0-130V-116', 3, '#4a2b15') +
      mouth(
        stroke('M-17-167Q0-155 17-167', 5, '#2b0d08'),
        flat('M-19-170Q0-164 19-170Q15-144 0-144Q-15-144-19-170Z', '#3a0b08') +
          flat('M-14-168Q0-163 14-168L12-161Q0-158-12-161Z', '#fbf5e2'),
      ) +
      shape(
        'M-36-182C-24-200-8-200 0-190C8-200 24-200 36-182C22-172 8-174 0-180C-8-174-22-172-36-182Z',
        '#4f2f18',
        4,
      ) +
      eyes(-230, 22, '#5a7d3c', { y: 21, width: 8, color: '#4f2f18' }) +
      stroke('M-3-228C-2-216 13-206 11-198C5-192-7-192-11-198', 4) +
      shape('M-61-254C-68-326-34-348 0-348C34-348 68-326 61-254Z', '#d8321f') +
      stroke('M-34-338C-40-310-40-286-38-262M34-338C40-310 40-286 38-262', 3) +
      shape('M-27-322H27V-274H-27Z', '#fbf1d2', 4) +
      flat('M0-318L6-304L20-298L6-292L0-278L-6-292L-20-298L-6-304Z', '#d8321f') +
      shape(
        'M-72-258C-42-282 46-282 82-252C88-242 78-236 64-240C32-252-34-252-60-242C-76-238-82-248-72-258Z',
        '#9c2013',
      ),
    front: o.armed
      ? at(-118, -8, fist(0, 0, glove)) +
        limb('M126-54L178-14L160-98', '#66743a', 50) +
        at(154, -128, carvingKnife) +
        fist(156, -116, glove)
      : o.cards
        ? limb('M-140-40L-150 4L-104-12', '#66743a', 46) +
          limb('M140-40L150 4L104-12', '#66743a', 46) +
          deck +
          fist(-98, -20, '#e6a373') +
          fist(98, -20, '#e6a373')
        : o.burnt
          ? limb('M132-44L142 0L64-10', '#66743a', 46) + fist(40, -16, '#2b2320') + stroke('M28-22l10 8M44-6l10 4', 5, '#c2442f')
          : o.grip
            ? limb('M-122-40L-62 58L22 66', '#66743a', 48) +
              limb('M112-48L112 6L140 34', '#66743a', 48) +
              fist(46, 66, '#e6a373') +
              fist(156, 50, '#e6a373')
            : '',
  };
};

const nick = (o: Pose): { body: string; front: string } => {
  const coat = 'M-140 90C-138-58-104-104-46-120H46C104-104 138-58 140 90Z';
  const head = 'M-46-258C-50-196-40-150 0-136C40-150 50-196 46-258Z';
  const splint =
    limb('M-104-56L-92 2L-10-30', '#cf2f1e', 42) +
    stroke('M-34-22L-4-34', 40, '#fbf5e2') +
    fist(18, -40, '#e0a67c') +
    limb('M-74 10L34-34', '#c99a5b', 9) +
    stroke('M-62-14l10 26l8-32l12 26l8-32l12 26l8-30l10 22', 5, '#3f9a68') +
    stroke('M-58-8l12 14l6-22l14 16l8-22l12 14', 3, '#e6efe8');
  return {
    body:
      shape('M-46-232C-64-240-64-200-46-196Z', '#d3946a') +
      shape('M46-232C64-240 64-200 46-196Z', '#d3946a') +
      shape(coat, '#cf2f1e') +
      stroke('M-92 90C-92 30-88 0-78-30M92 90C92 30 88 0 78-30', 4) +
      shape('M-20-50H20V90H-20Z', '#fbf5e2') +
      dot(0, 0, 8, INK, 0) +
      dot(0, 42, 8, INK, 0) +
      shape('M-19-156H19V-110H-19Z', '#c98a60') +
      shape(head, '#e6ad84') +
      shade('nick', `${head}${coat}`) +
      flat('M-44-192C-40-156-22-142 0-137C22-142 40-156 44-192C30-176 18-182 0-182C-18-182-30-176-44-192Z', '#8d6a57', 'opacity=".55"') +
      stroke('M-32-206q10 7 22 1M32-206q-10 7-22 1', 3, '#a5603f') +
      eyes(-222, 20, '#6b4a2f', { y: 20, width: 7, color: '#3b2416' }) +
      stroke('M-2-222L6-208L-1-200L10-186C4-180-6-180-11-184', 4) +
      mouth(
        stroke('M-15-163Q-2-160 17-168', 5),
        flat('M-17-167Q0-172 17-167Q14-146 0-146Q-14-146-17-167Z', '#3a0b08') +
          flat('M-12-165Q0-168 12-165L10-159Q0-161-10-159Z', '#fbf5e2'),
      ) +
      // The beard is rented. He wears it under his chin.
      shape(
        'M-60-140C-90-122-86-88-58-76C-50-50-20-50 0-34C20-50 50-50 58-76C86-88 90-122 60-140C44-122 22-116 0-116C-22-116-44-122-60-140Z',
        '#fbf5e2',
      ) +
      stroke('M-46-104q12 14 28 4M46-104q-12 14-28 4M-14-72q14 10 28 0', 3, '#b9b4a2') +
      shape('M-54-250C-52-326 0-352 54-332C88-318 110-284 112-236L92-232C84-262 72-276 58-276L54-250Z', '#d8321f') +
      stroke('M20-330C44-320 66-300 76-276', 3) +
      dot(102, -226, 19, '#fbf5e2') +
      shape(
        'M-62-262C-68-276-50-284-42-276C-32-288-14-286-8-278C2-288 20-286 24-277C36-286 58-282 60-268C68-256 58-240 46-244C34-236 20-240 14-244C2-236-14-238-20-244C-32-236-46-240-50-246C-62-242-70-252-62-262Z',
        '#fbf5e2',
      ),
    front:
      (o.splint ? splint : '') +
      (o.pinned
        ? limb('M98-62L146-24L206-2', '#cf2f1e', 44) +
          stroke('M196-6L214 0', 46, '#fbf5e2') +
          fist(236, 2, '#e6ad84') +
          // The fork.
          stroke('M176 4V-96', 17) +
          stroke('M176 4V-96', 7, '#cfd8cf') +
          stroke('M158-98V-118C158-90 194-90 194-118V-98M176-96V-122', 15) +
          stroke('M158-98V-118C158-90 194-90 194-118V-98M176-96V-122', 6, '#cfd8cf')
        : '') +
      (o.armed
        ? limb('M94-64L156-104L226-176', '#cf2f1e', 44) +
          stroke('M214-162L230-180', 46, '#fbf5e2') +
          at(250, -188, revolver) +
          fist(246, -196, '#e6ad84')
        : ''),
  };
};

const halvorsen = (o: Pose): { body: string; front: string } => {
  const coat = 'M-160 90C-158-58-124-104-58-120H58C124-104 158-58 160 90Z';
  const head = 'M-50-256C-54-192-44-148 0-138C44-148 54-192 50-256Z';
  const zigzag = (y: number, color: string): string => stroke(`M-46 ${y}${'l11.5-12 11.5 12'.repeat(4)}`, 5, color);
  const parka = '#2f5674';
  return {
    body:
      shape(coat, parka) +
      shape('M-46-124H46L56 90H-56Z', '#f1e6c8') +
      zigzag(-60, '#c2341f') +
      zigzag(-42, INK) +
      zigzag(-24, '#c2341f') +
      stroke('M-44-4H44', 5, '#2f5674') +
      stroke('M-46-120L-58 90M46-120L58 90', 8) +
      stroke('M-116 90C-114 24-110-10-98-36M116 90C114 24 110-10 98-36', 4) +
      shape('M-32-148H32V-108C12-98-12-98-32-108Z', '#f1e6c8') +
      stroke('M-18-140V-106M0-140V-102M18-140V-106', 3, '#b7a67c') +
      shape(head, '#dd9d76') +
      shade('halvorsen', `${head}${coat}`) +
      shape(
        'M-53-216C-58-160-42-116 0-110C42-116 58-160 53-216C46-194 32-186 0-190C-32-186-46-194-53-216Z',
        '#f0ecdf',
      ) +
      stroke('M-30-150Q-26-134-16-126M30-150Q26-134 16-126', 3, '#b9b4a2') +
      mouth(
        stroke('M-15-164Q0-168 15-164', 5, '#4a1a10'),
        flat('M-16-167Q0-172 16-167Q13-147 0-147Q-13-147-16-167Z', '#3a0b08'),
      ) +
      shape('M-34-178C-22-196-8-194 0-186C8-194 22-196 34-178C20-168 8-171 0-176C-8-171-20-168-34-178Z', '#fffaf0', 4) +
      eyes(-222, 21, '#5b9cc0', { y: 20, width: 10, color: '#f0ecdf' }) +
      stroke('M-3-220C-2-208 13-200 10-192C4-187-6-187-10-192', 4) +
      stroke('M-44-214l-8-4M-44-208l-8 2M44-214l8-4M44-208l8 2', 3) +
      shape('M-56-276C-80-268-86-190-70-154C-58-146-44-160-46-180L-46-268Z', '#7b6147') +
      shape('M56-276C80-268 86-190 70-154C58-146 44-160 46-180L46-268Z', '#7b6147') +
      shape('M-64-262C-70-342-34-358 0-358C34-358 70-342 64-262Z', '#5f4a35') +
      shape('M-60-312C-32-326 32-326 60-312L64-256C32-268-32-268-64-256Z', '#93775a') +
      stroke('M-44-304l-4 22M-24-308l-2 22M-4-310v22M16-309l2 22M36-306l4 22M-66-240l6 24M66-240l-6 24', 3, '#5f4a35'),
    front: o.armed
      ? limb('M-100-62L-160-58L-222-124', parka, 46) +
        stroke('M-210-112L-226-128', 48, '#93775a') +
        at(-246, -134, flareGun, 1, true) +
        fist(-242, -140, '#dd9d76')
      : o.hand
        ? limb('M-104-52L-162-30L-158-150', parka, 46) +
          stroke('M-158-138V-150', 48, '#93775a') +
          // Three fingers. The other two stayed on Bear Island.
          limb('M-172-196L-178-262', '#dd9d76', 17) +
          limb('M-190-186L-216-214', '#dd9d76', 17) +
          limb('M-150-198L-148-268', '#dd9d76', 17) +
          shape('M-188-176C-190-206-128-206-126-176C-126-160-184-158-188-176Z', '#dd9d76', 5) +
          stroke('M-133-198q6-6 9 4', 5, '#a85f3c')
        : '',
  };
};

const crane = (o: Pose): { body: string; front: string } => {
  const coat = 'M-130 90C-128-56-98-102-44-118H44C98-102 128-56 130 90Z';
  const head = 'M-43-256C-47-190-35-140 0-130C35-140 47-190 43-256Z';
  const suit = '#7a5439';
  const hat =
    shape('M-52-262C-55-322-42-342-21-334C-8-327 8-327 21-334C42-342 55-322 52-262C20-274-20-274-52-262Z', '#43322a') +
    shape('M-53-284C-20-296 20-296 53-284L52-260C20-272-20-272-52-260Z', '#c2341f', 4) +
    shape('M-92-250C-54-284 54-284 92-250C52-238-52-238-92-250Z', '#43322a');
  const hair = shape(
    'M-48-226C-60-298-26-312 8-312C42-312 60-290 48-226C44-252 34-268 14-272C-8-262-36-262-48-226Z',
    '#4a2d18',
  );
  const glasses =
    `<g fill="#e2f1ea" fill-opacity=".5" stroke="${INK}" stroke-width="5"><circle cx="-21" cy="-216" r="20"/><circle cx="21" cy="-216" r="20"/></g>` +
    stroke('M-2-218Q0-222 2-218M-41-220l-8-4M41-220l8-4', 5) +
    stroke('M-32-220l10-12M10-220l10-12', 4, '#ffffff');
  const shutEyes = stroke('M-34-214q13 9 26 0M8-214q13 9 26 0', 5);
  return {
    body:
      shape(coat, suit) +
      shape('M-32-124H32L14 0H-14Z', '#fbf5e2') +
      shape('M-46-120L-6 34L-30 90H-66C-76 0-70-74-46-120Z', '#64422c') +
      shape('M46-120L6 34L30 90H66C76 0 70-74 46-120Z', '#64422c') +
      shape('M-17-156H17V-114H-17Z', '#cf9a72') +
      shape('M0-104L-32-122V-84Z', '#3f9a68', 5) +
      shape('M0-104L32-122V-84Z', '#3f9a68', 5) +
      dot(0, -104, 7, '#2a6a4b', 4) +
      shape('M-42-236C-64-248-66-196-42-190Z', '#e0a980') +
      shape('M42-236C64-248 66-196 42-190Z', '#e0a980') +
      shape(head, '#efc09a') +
      shade('crane', `${head}${coat}`) +
      (o.asleep
        ? shutEyes
        : `<g class="${o.bare ? 'wide' : ''}">${eyes(-216, 21, '#7a5a34', { y: 27, width: 5, color: '#3b2416' })}</g>`) +
      stroke('M-1-214C1-200 10-190 7-184C3-180-5-180-8-183', 4) +
      (o.bare ? '' : stroke('M-19-171Q-9-179 0-173Q9-179 19-171', 5, '#3b2416')) +
      mouth(
        o.asleep || o.bare ? stroke('M-17-160Q0-146 17-160', 5) : stroke('M-12-157Q0-160 12-157', 5),
        flat('M-13-161Q0-165 13-161Q10-143 0-143Q-10-143-13-161Z', '#3a0b08'),
      ) +
      (o.bare ? hair : glasses + hat) +
      (o.bandage
        ? shape('M-44-252H44V-236H-44Z', '#fbf5e2', 4) +
          shape('M-72-240C-78-212-72-188-54-182L-36-188V-246Z', '#fbf5e2', 5) +
          flat('M-62-216q8-10 14 0q2 12-8 12q-10-2-6-12Z', '#d8321f')
        : '') +
      (o.scarf
        ? shape('M-56-192C-30-178 30-178 56-192C64-160 66-140 62-116C30-94-30-94-62-116C-66-140-64-160-56-192Z', '#3f7f5b') +
          stroke('M-52-168C-20-152 20-152 56-168M-60-138C-24-120 24-120 62-138', 5, '#d9cf6a') +
          stroke('M-28-178L-32-104M6-176L6-100M36-182L42-108', 4, '#1f4a35')
        : ''),
    front: o.armed
      ? limb('M-82-58L-128-26L-176-88', suit, 38) +
        stroke('M-168-78L-180-92', 40, '#fbf5e2') +
        `<g class="tick">${at(-186, -138, alarmClock, 1.05)}</g>` +
        fist(-178, -100, '#efc09a')
      : o.ear
        ? limb('M100-60L138-108L78-184', suit, 40) + stroke('M90-168L76-188', 42, '#fbf5e2') + fist(62, -206, '#efc09a')
        : '',
  };
};

const drawings: Record<Who, (o: Pose) => { body: string; front: string }> = { ashby, dale, nick, halvorsen, crane };

/** The body goes behind the counter, the arms in front of it. */
export const figure = (who: Who, pose: Pose, x: number, y: number, scale = 1): { body: string; front: string } => {
  const { body, front } = drawings[who](pose);
  const place = `transform="translate(${x} ${y}) scale(${scale})"`;
  const lean = pose.asleep ? 'transform="translate(4 66) rotate(19)"' : '';
  const rest = pose.still || pose.asleep ? ' still' : '';
  return {
    body: `<g ${place}><g class="who${rest}" data-who="${who}"><g ${lean}>${body}</g></g></g>`,
    front: `<g ${place}><g data-who="${who}">${front}</g></g>`,
  };
};
