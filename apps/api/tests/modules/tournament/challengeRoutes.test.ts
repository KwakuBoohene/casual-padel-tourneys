import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";

import { createApp } from "../../../src/app.js";
import { prisma } from "../../../src/lib/prisma.js";

const JWT_SECRET = "test-secret-key-for-unit-tests";
type App = Awaited<ReturnType<typeof createApp>>;

function signUser(id: string): string {
  return jwt.sign(
    { sub: id, email: `${id}@example.com`, name: "Test User", emailVerified: true, isGuest: false },
    JWT_SECRET,
    { expiresIn: "1h" }
  );
}

async function ensureUser(id: string): Promise<void> {
  await prisma.user.upsert({
    where: { id },
    create: { id, email: `${id}@example.com`, name: "Test User", isGuest: false, emailVerifiedAt: new Date() },
    update: {}
  });
}

async function withApp(fn: (app: App, owner: string, stranger: string) => Promise<void>): Promise<void> {
  const owner = `challenge-owner-${randomUUID()}`;
  const stranger = `challenge-stranger-${randomUUID()}`;
  const originalSecret = process.env.JWT_SECRET;
  const originalRedis = process.env.REDIS_URL;
  process.env.JWT_SECRET = JWT_SECRET;
  delete process.env.REDIS_URL;
  const app = await createApp();
  try {
    await ensureUser(owner);
    await ensureUser(stranger);
    await fn(app, owner, stranger);
  } finally {
    await app.close();
    await prisma.tournament.deleteMany({ where: { organizerId: owner } });
    await prisma.user.deleteMany({ where: { id: { in: [owner, stranger] } } });
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
    if (originalRedis === undefined) delete process.env.REDIS_URL;
    else process.env.REDIS_URL = originalRedis;
  }
}

function post(app: App, token: string, url: string, payload: Record<string, unknown>) {
  return app.inject({ method: "POST", url, headers: { authorization: `Bearer ${token}` }, payload });
}

async function createAmericano(app: App, token: string) {
  const res = await post(app, token, "/tournaments", {
    name: "Challenge Americano",
    mode: "AMERICANO",
    variant: "CLASSIC",
    schedulingMode: "TARGET_GAMES",
    players: ["Ana", "Ben", "Cam", "Dee", "Eve", "Fay", "Gus", "Hal"].map((name) => ({ name })),
    courts: 1,
    pointsPerMatch: 24,
    targetGamesPerPlayer: 3
  });
  assert.equal(res.statusCode, 200);
  return res.json().data;
}

test("organizer toggles and edits round challenges; public read hides them when off", async () => {
  await withApp(async (app, owner) => {
    const token = signUser(owner);
    const created = await createAmericano(app, token);
    assert.equal(created.challengesEnabled, false);
    assert.deepEqual(created.roundChallenges, []);

    const set = await post(app, token, "/tournaments/challenges/round", {
      tournamentId: created.id,
      roundNumber: 1,
      text: "  Non-dominant hand  "
    });
    assert.equal(set.statusCode, 200);
    assert.deepEqual(set.json().data.roundChallenges, [{ roundNumber: 1, text: "Non-dominant hand" }]);
    assert.equal(set.json().data.version, created.version, "challenge edits never bump version");

    const hidden = await app.inject({ method: "GET", url: `/public/${created.publicToken}` });
    assert.deepEqual(hidden.json().data.roundChallenges, []);

    const on = await post(app, token, "/tournaments/challenges/enabled", { tournamentId: created.id, enabled: true });
    assert.equal(on.json().data.challengesEnabled, true);
    const visible = await app.inject({ method: "GET", url: `/public/${created.publicToken}` });
    assert.deepEqual(visible.json().data.roundChallenges, [{ roundNumber: 1, text: "Non-dominant hand" }]);
    assert.equal(visible.json().data.organizerId, undefined);

    const removed = await post(app, token, "/tournaments/challenges/round", {
      tournamentId: created.id,
      roundNumber: 1,
      text: ""
    });
    assert.deepEqual(removed.json().data.roundChallenges, []);
  });
});

test("challenges survive a court change that rebuilds rounds", async () => {
  await withApp(async (app, owner) => {
    const token = signUser(owner);
    const created = await createAmericano(app, token);
    const last = created.rounds.at(-1).roundNumber;
    await post(app, token, "/tournaments/challenges/round", { tournamentId: created.id, roundNumber: last, text: "Lobs only" });
    const adjusted = await post(app, token, "/tournaments/adjust-courts", {
      tournamentId: created.id,
      expectedVersion: created.version,
      courts: 2
    });
    assert.equal(adjusted.statusCode, 200);
    assert.deepEqual(adjusted.json().data.roundChallenges, [{ roundNumber: last, text: "Lobs only" }]);
  });
});

test("challenge routes reject strangers, out-of-range rounds and long text", async () => {
  await withApp(async (app, owner, stranger) => {
    const token = signUser(owner);
    const created = await createAmericano(app, token);
    const foreign = await post(app, signUser(stranger), "/tournaments/challenges/round", {
      tournamentId: created.id,
      roundNumber: 1,
      text: "Sneaky"
    });
    assert.ok([403, 404].includes(foreign.statusCode), `stranger got ${foreign.statusCode}`);
    const beyond = await post(app, token, "/tournaments/challenges/round", {
      tournamentId: created.id,
      roundNumber: created.rounds.length + 1,
      text: "Too far"
    });
    assert.equal(beyond.statusCode, 400);
    const long = await post(app, token, "/tournaments/challenges/round", {
      tournamentId: created.id,
      roundNumber: 1,
      text: "x".repeat(141)
    });
    assert.equal(long.statusCode, 400);
  });
});

test("KOH current challenge is stamped on new matches and hidden publicly when off", async () => {
  await withApp(async (app, owner) => {
    const token = signUser(owner);
    const create = await post(app, token, "/tournaments", {
      name: "Challenge KOH",
      mode: "KING_OF_THE_COURT",
      courts: 1,
      regularScoring: { setFormat: "FULL_SET", gameWinBy: 2, setsToWin: 1, setTiebreakTo: 7 }
    });
    const id = create.json().data.id;
    const assign = await app.inject({
      method: "PUT",
      url: `/koh/tournaments/${id}/assignment`,
      headers: { authorization: `Bearer ${token}` },
      payload: {
        courts: [
          {
            courtNumber: 1,
            units: [
              { playerA: { name: "Paul" }, playerB: { name: "George" } },
              { playerA: { name: "Sam" }, playerB: { name: "Jordan" } }
            ]
          }
        ]
      }
    });
    const hub = assign.json().data;

    await post(app, token, `/koh/tournaments/${id}/challenges/enabled`, { enabled: true });
    const set = await post(app, token, `/koh/tournaments/${id}/challenge`, { text: "Underhand serves" });
    assert.equal(set.statusCode, 200);
    assert.equal(set.json().data.currentChallenge, "Underhand serves");

    const draft = await post(app, token, `/koh/tournaments/${id}/courts/${hub.courts[0].id}/score`, {
      expectedVersion: hub.version,
      status: "DRAFT",
      sets: [{ setNumber: 1, gamesA: 2, gamesB: 1 }]
    });
    assert.equal(draft.statusCode, 200);
    assert.equal(draft.json().data.courts[0].activeMatch.challengeText, "Underhand serves");

    const changed = await post(app, token, `/koh/tournaments/${id}/challenge`, { text: "Lobs only" });
    assert.equal(changed.json().data.courts[0].activeMatch.challengeText, "Lobs only", "in-progress match re-stamped");

    const publicToken = create.json().data.publicToken;
    const pub = await app.inject({ method: "GET", url: `/public/${publicToken}` });
    assert.equal(pub.json().data.currentChallenge, "Lobs only");
    await post(app, token, `/koh/tournaments/${id}/challenges/enabled`, { enabled: false });
    const pubOff = await app.inject({ method: "GET", url: `/public/${publicToken}` });
    assert.equal(pubOff.json().data.currentChallenge, null);
    const stored = await prisma.kohMatch.findFirst({ where: { court: { tournamentId: id } } });
    assert.equal(stored?.challengeText, null, "turning off clears the in-progress stamp");
  });
});
