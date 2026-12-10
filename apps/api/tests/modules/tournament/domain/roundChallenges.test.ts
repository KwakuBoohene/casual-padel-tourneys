import assert from "node:assert/strict";
import test from "node:test";
import {
  buildTournamentMatchesSection,
  challengeForRound,
  maxChallengeRound,
  setRoundChallengeSchema,
  toCsv,
  visibleRoundChallenges
} from "@padel/shared";

import { assertChallengeRoundInRange } from "../../../../src/modules/tournament/domain/roundChallenges.js";
import type { TournamentState } from "../../../../src/types/state.js";

const challenges = [
  { roundNumber: 3, text: "Lobs only" },
  { roundNumber: 1, text: "Non-dominant hand" }
];

test("challenge lookups respect the toggle", () => {
  assert.equal(challengeForRound({ challengesEnabled: true, roundChallenges: challenges }, 1), "Non-dominant hand");
  assert.equal(challengeForRound({ challengesEnabled: true, roundChallenges: challenges }, 2), null);
  assert.equal(challengeForRound({ challengesEnabled: false, roundChallenges: challenges }, 1), null);
  assert.deepEqual(
    visibleRoundChallenges({ challengesEnabled: true, roundChallenges: challenges }).map((c) => c.roundNumber),
    [1, 3]
  );
  assert.deepEqual(visibleRoundChallenges({ challengesEnabled: false, roundChallenges: challenges }), []);
});

test("Mexicano allows the next, not-yet-generated round; Americano stops at the last", () => {
  assert.equal(maxChallengeRound({ mode: "MEXICANO", roundNumbers: [1, 2] }), 3);
  assert.equal(maxChallengeRound({ mode: "AMERICANO", roundNumbers: [1, 2, 3, 4] }), 4);
  assert.equal(maxChallengeRound({ mode: "AMERICANO", roundNumbers: [] }), 1);
});

test("schema trims, caps at 140 and treats blank as remove", () => {
  const base = { tournamentId: "t1", roundNumber: 1 };
  assert.equal(setRoundChallengeSchema.parse({ ...base, text: "  Lobs only  " }).text, "Lobs only");
  assert.equal(setRoundChallengeSchema.parse({ ...base, text: "   " }).text, null);
  assert.equal(setRoundChallengeSchema.parse({ ...base, text: null }).text, null);
  assert.equal(setRoundChallengeSchema.safeParse({ ...base, text: "x".repeat(141) }).success, false);
  assert.equal(setRoundChallengeSchema.safeParse({ ...base, roundNumber: 0, text: "a" }).success, false);
});

test("round range check rejects rounds past the schedule", () => {
  const state = {
    config: { mode: "AMERICANO" },
    rounds: [{ roundNumber: 1 }, { roundNumber: 2 }]
  } as unknown as TournamentState;
  assert.doesNotThrow(() => assertChallengeRoundInRange(state, 2));
  assert.throws(() => assertChallengeRoundInRange(state, 3), /out of range/);
});

test("match export adds a Challenge column only when challenges exist", () => {
  const rounds = [
    { roundNumber: 1, matches: [{ court: 1, teamA: ["a", "b"], teamB: ["c", "d"], completed: true, scoreA: 14, scoreB: 10 }] },
    { roundNumber: 2, matches: [{ court: 1, teamA: ["a", "c"], teamB: ["b", "d"], completed: false }] }
  ] as Parameters<typeof buildTournamentMatchesSection>[0]["rounds"];
  const names = new Map([["a", "Ana"], ["b", "Ben"], ["c", "Cam"], ["d", "Dee"]]);
  const plain = buildTournamentMatchesSection({ rounds, playerNameById: names, challengeByRound: new Map() });
  assert.equal(plain.headers.includes("Challenge"), false);
  const withChallenge = buildTournamentMatchesSection({
    rounds,
    playerNameById: names,
    challengeByRound: new Map([[1, 'Say "vamos", then serve']])
  });
  assert.equal(withChallenge.headers.at(-1), "Challenge");
  assert.equal(withChallenge.rows[0].at(-1), 'Say "vamos", then serve');
  assert.equal(withChallenge.rows[1].at(-1), "");
  const csv = toCsv({ title: "T", sections: [withChallenge] });
  assert.ok(csv.includes('"Say ""vamos"", then serve"'));
});
