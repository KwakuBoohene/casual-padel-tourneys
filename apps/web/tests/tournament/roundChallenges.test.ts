import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { challengeForRound } from "@padel/shared";

import { ChallengeCallout } from "../../app/tournament/[id]/components/ChallengeCallout";
import { RoundSection } from "../../app/tournament/[id]/components/RoundSection";
import { kohVisibleChallenge } from "../../app/tournament/[id]/kohTypes";

test("round callout renders when a challenge exists and stays out otherwise", () => {
  const withChallenge = renderToStaticMarkup(
    createElement(RoundSection, { title: "Round 2", matchCount: 1, challenge: "Lobs only", children: null })
  );
  assert.match(withChallenge, /Lobs only/);
  const without = renderToStaticMarkup(
    createElement(RoundSection, { title: "Round 2", matchCount: 1, challenge: null, children: null })
  );
  assert.doesNotMatch(without, /Challenge/);
});

test("challenge text is escaped, never interpreted as HTML", () => {
  const html = renderToStaticMarkup(
    createElement(ChallengeCallout, { variant: "banner", label: "Now", text: "<img src=x onerror=alert(1)>" })
  );
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /&lt;img/);
});

test("viewer hides challenges when the organizer turns the feature off", () => {
  const roundChallenges = [{ roundNumber: 1, text: "Non-dominant hand" }];
  assert.equal(challengeForRound({ challengesEnabled: true, roundChallenges }, 1), "Non-dominant hand");
  assert.equal(challengeForRound({ challengesEnabled: false, roundChallenges }, 1), null);
  assert.equal(kohVisibleChallenge({ challengesEnabled: true, currentChallenge: "Underhand serves" }), "Underhand serves");
  assert.equal(kohVisibleChallenge({ challengesEnabled: false, currentChallenge: "Underhand serves" }), null);
  assert.equal(kohVisibleChallenge({ challengesEnabled: true, currentChallenge: null }), null);
});
