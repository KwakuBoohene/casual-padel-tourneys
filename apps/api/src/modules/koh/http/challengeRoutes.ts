import { organizerId } from "../../organizerAccess/infrastructure/access.js";
import type { FastifyInstance } from "fastify";
import { setKohChallengeSchema, setKohChallengesEnabledSchema } from "@padel/shared";

import { requireOrganizerAccess } from "../../../lib/auth.js";
import { setKohChallenge, setKohChallengesEnabled } from "../application/kohChallenge.js";
import type { KohModuleDeps } from "../application/ports.js";
import { mapKohError } from "./mapKohError.js";

export function registerKohChallengeRoutes(server: FastifyInstance, deps: KohModuleDeps): void {
  server.post(
    "/koh/tournaments/:id/challenge",
    { preHandler: requireOrganizerAccess },
    async (request, reply) => {
      const params = request.params as { id: string };
      const parsed = setKohChallengeSchema.safeParse(request.body);
      if (!parsed.success) {
        reply.status(400);
        return { errors: parsed.error.flatten() };
      }
      try {
        const data = await setKohChallenge(deps, {
          tournamentId: params.id,
          organizerId: organizerId(request),
          text: parsed.data.text
        });
        return { data };
      } catch (error) {
        return mapKohError(reply, error, "Set challenge failed.");
      }
    }
  );

  server.post(
    "/koh/tournaments/:id/challenges/enabled",
    { preHandler: requireOrganizerAccess },
    async (request, reply) => {
      const params = request.params as { id: string };
      const parsed = setKohChallengesEnabledSchema.safeParse(request.body);
      if (!parsed.success) {
        reply.status(400);
        return { errors: parsed.error.flatten() };
      }
      try {
        const data = await setKohChallengesEnabled(deps, {
          tournamentId: params.id,
          organizerId: organizerId(request),
          enabled: parsed.data.enabled
        });
        return { data };
      } catch (error) {
        return mapKohError(reply, error, "Toggle challenges failed.");
      }
    }
  );
}
