import test from "node:test";
import assert from "node:assert/strict";

import { roundProgressKey } from "../../../src/utilities/organizer/roundProgressKey";

const rounds = [
  { id: "r1", roundNumber: 1, isLocked: false, matches: [{ completed: false }, { completed: false }] },
  { id: "r2", roundNumber: 2, isLocked: false, matches: [{ completed: false }, { completed: false }] }
];

test("label-only updates (fresh objects, same progress) keep the same key", () => {
  assert.equal(roundProgressKey(structuredClone(rounds)), roundProgressKey(rounds));
});

test("completing a match, locking a round or adding a round changes the key", () => {
  const scored = structuredClone(rounds);
  scored[0].matches[0].completed = true;
  assert.notEqual(roundProgressKey(scored), roundProgressKey(rounds));
  const locked = structuredClone(rounds);
  locked[0].isLocked = true;
  assert.notEqual(roundProgressKey(locked), roundProgressKey(rounds));
  const added = [...rounds, { id: "r3", roundNumber: 3, isLocked: false, matches: [{ completed: false }] }];
  assert.notEqual(roundProgressKey(added), roundProgressKey(rounds));
});

test("rebuilt rounds (new ids after a court change) change the key", () => {
  const rebuilt = rounds.map((round) => ({ ...round, id: `${round.id}-new` }));
  assert.notEqual(roundProgressKey(rebuilt), roundProgressKey(rounds));
});
