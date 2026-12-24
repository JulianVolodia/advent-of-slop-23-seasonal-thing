# Seasonal Thing

Day 23 of [Advent of AI Slop](https://advent-of-slop.quesma.com): a winter horror. Pure fiction, told as pulp fiction.

A visual novel of about ten minutes. One December night in a snowed-in diner, in four chapters and in the wrong order.
Five customers, six cups of coffee, and somebody at the counter who isn't who they were at ten o'clock. You have two
shells and there are four endings. A reader who sits still for too long falls asleep, and the story remembers it.
"Make it strong" on the first screen turns that off.

Click, tap or press Space to read on. The number keys choose. "Read back" shows everything said so far, and "Skip"
jumps to the next choice or chapter.

## Sources

- Fonts: [Baskervville](https://fonts.google.com/specimen/Baskervville) and
  [Anton](https://fonts.google.com/specimen/Anton), both under the SIL Open Font License, from the npm packages
  `@fontsource/baskervville` and `@fontsource/anton`.
- Music: the tune is "Shchedryk" by Mykola Leontovych (1916), in the public domain and known in English as
  [Carol of the Bells](https://en.wikipedia.org/wiki/Carol_of_the_Bells). The page plays it itself, as a surf band.
  No recording is used.
- The story, the drawings and all other sounds were made for this page. There is no external data.

## How it was made

- Model: Claude Opus 5.6, working in Claude Code, in one session, with no subagents.
- The drawings are SVG written in code (`src/ink.ts`, `src/people.ts`, `src/sets.ts`), the sound is made with the Web
  Audio API (`src/sound.ts`), and the script is in `src/story.ts`, spoilers included. It was checked by playing to every
  ending in a headless browser, at several window sizes.
- Tokens: about 340,000 output tokens, 570,000 written to the prompt cache and 21 million read from it, counted when
  this README was written.

## Running it

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```
