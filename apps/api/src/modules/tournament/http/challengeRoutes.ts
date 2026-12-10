import { organizerId } from "../../organizerAccess/infrastructure/access.js";
import type { FastifyInstance } from "fastify";
import { setChallengesEnabledSchema, setRoundChallengeSchema } from "@padel/shared";

import { requireOrganizerAccess } from "../../../lib/auth.js";
import { mapAppError } from "../../../shared/http/mapAppError.js";
import { setChallengesEnabled, setRoundChallenge } from "../application/roundChallenges.js";
import type { TournamentModuleDeps } from "../application/ports.js";

export function registerTournamentChallengeRoutes(server: FastifyInstance, deps: TournamentModuleDeps): void {
  server.post(
    "/tournaments/challenges/enabled",
    { preHandler: requireOrganizerAccess },
    async (request, reply) => {
      const parsed = setChallengesEnabledSchema.safeParse(request.body);
      if (!parsed.success) {
        reply.status(400);
        return { errors: parsed.error.flatten() };
      }
      try {
        const tournament = await setChallengesEnabled(deps, {
          tournamentId: parsed.data.tournamentId,
          organizerId: organizerId(request),
          enabled: parsed.data.enabled
        });
        return { data: tournament };
      } catch (error) {
        return mapAppError(reply, error);
      }
    }
  );

  server.post(
    "/tournaments/challenges/round",
    { preHandler: requireOrganizerAccess },
    async (request, reply) => {
      const parsed = setRoundChallengeSchema.safeParse(request.body);
      if (!parsed.success) {
        reply.status(400);
        return { errors: parsed.error.flatten() };
      }
      try {
        const tournament = await setRoundChallenge(deps, {
          tournamentId: parsed.data.tournamentId,
          organizerId: organizerId(request),
          roundNumber: parsed.data.roundNumber,
          text: parsed.data.text
        });
        return { data: tournament };
      } catch (error) {
        return mapAppError(reply, error);
      }
    }
  );
}
