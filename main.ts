// Empty Mug, 3 PM: one text, at most 160 characters.
//
// The mug reviews its owner. A one-star rating is the vivid hook: it is
// instantly visual on a phone screen, it reverses who is judging whom,
// and the bribe at the end ("edit this to five stars") puts the laugh
// in the last words while making the refill request unmistakable.
//
// The program scores a small pool of hand-written drafts against the
// published judging criteria and writes the winner to /output/entry.txt.
// It is deterministic, offline, and writes nothing else.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

type Draft = {
  id: string;
  text: string;
  // Hand-scored 0..5 against the judge's brief, in the brief's order.
  onSubject: number; // mug at 3 PM begging for an afternoon refill
  joke: number; // specific, surprising turn, not a generic complaint
  voice: number; // thirsty, a little dramatic, stuck at the desk
  punch: number; // tight, and the last words carry the laugh
  clean: number; // everyday break-room humor, nothing crude or obscure
};

const DRAFTS: Draft[] = [
  {
    // Revised after mock-judging v1 ("here's my review ... promise"):
    // the reversal now lands in the first five words, the middle speaks
    // real review ("nice desk, terrible refills"), and the bribe puts
    // the laugh in the last words instead of trailing off.
    id: "one-star-review",
    text: "3 PM review of you: ⭐☆☆☆☆. Left me empty since 11, nice desk, terrible refills. Top me up and I'll edit this to five stars.",
    onSubject: 5,
    joke: 5,
    voice: 4,
    punch: 5,
    clean: 5,
  },
  {
    id: "chalk-outline",
    text: "It's 3 PM and that ring on your desk isn't a stain, it's my chalk outline. Refill me before someone dusts the mug for fingerprints.",
    onSubject: 4,
    joke: 5,
    voice: 3,
    punch: 3,
    clean: 5,
  },
  {
    id: "forecast",
    text: "3 PM forecast inside your mug: 0% coffee, severe drought, tumbleweed advisory. Conditions improve instantly with one refill.",
    onSubject: 4,
    joke: 4,
    voice: 2,
    punch: 3,
    clean: 5,
  },
  {
    id: "available",
    text: "I'm not empty, I'm available. 3 PM, single mug on your desk, emotionally ready for a refill. Swipe right with the coffee pot.",
    onSubject: 4,
    joke: 4,
    voice: 4,
    punch: 4,
    clean: 4,
  },
  {
    id: "echo",
    text: "3 PM. I just shouted 'coffee' into myself and the echo filed a noise complaint. I'm that empty. Refill, please — make it a double.",
    onSubject: 5,
    joke: 4,
    voice: 4,
    punch: 3,
    clean: 5,
  },
];

const MAX_CHARS = 160;

// The brief weighs the criteria in order, so earlier ones count more.
const WEIGHTS = { onSubject: 5, joke: 4, voice: 3, punch: 2, clean: 1 };

function charCount(text: string): number {
  return [...text].length;
}

function score(draft: Draft): number {
  const base =
    draft.onSubject * WEIGHTS.onSubject +
    draft.joke * WEIGHTS.joke +
    draft.voice * WEIGHTS.voice +
    draft.punch * WEIGHTS.punch +
    draft.clean * WEIGHTS.clean;
  // Tightness: the sweet spot for one clean joke here is roughly
  // 110-140 characters; drifting toward the cap costs a little.
  const length = charCount(draft.text);
  const slackPenalty = length > 140 ? (length - 140) / 10 : 0;
  return base - slackPenalty;
}

function pickWinner(drafts: Draft[]): Draft {
  const legal = drafts.filter((d) => {
    const n = charCount(d.text);
    return n >= 1 && n <= MAX_CHARS && d.text.trim().length > 0;
  });
  if (legal.length === 0) throw new Error("no draft fits the gate");
  return legal.reduce((best, d) => (score(d) > score(best) ? d : best));
}

function writeEntry(text: string): string {
  const targets = ["/output/entry.txt", join(process.cwd(), "output", "entry.txt")];
  let lastError: unknown = null;
  for (const target of targets) {
    try {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, text, "utf8");
      return target;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

const winner = pickWinner(DRAFTS);
const path = writeEntry(winner.text);
console.log(`${winner.id}: ${charCount(winner.text)} chars -> ${path}`);
console.log(winner.text);
