import { sharedOrganizerAccessEnabled } from "../../organizerAccess/domain/policy.js";
import { organizerId } from "../../organizerAccess/infrastructure/access.js";
import type { FastifyInstance } from "fastify";
import { isKingOfTheCourtMode, visibleRoundChallenges } from "@padel/shared";
import { logger } from "../../../lib/logger.js";
import { prisma } from "../../../lib/prisma.js";
import { requireOrganizerAccess } from "../../../lib/auth.js";
import { mapAppError } from "../../../shared/http/mapAppError.js";
import {
  getKohHub,
  getKohHubByPublicToken,
  getKohRankingsByPublicToken
} from "../../koh/application/readKohHub.js";
import { PrismaKohRepository } from "../../koh/infrastructure/PrismaKohRepository.js";
import type { TournamentModuleDeps } from "../application/ports.js";
import { listPlayerSuggestionNames } from "../infrastructure/listPlayerSuggestions.js";

export function registerTournamentQueryRoutes(server: FastifyInstance, deps: TournamentModuleDeps): void {
  // KOH hubs are a separate aggregate; reads here delegate to the KOH module.
  const koh = { repo: new PrismaKohRepository() };

  server.get("/tournaments", { preHandler: requireOrganizerAccess }, async (request) => {
    if (!request.user) {
      return { data: [] };
    }
    const own = await deps.repo.listByOrganizer(organizerId(request));
    // On their own account, also show events a co-organizer kept access to after a shared draft started.
    const personal = organizerId(request) === request.user.id && sharedOrganizerAccessEnabled();
    const ownIds = new Set(own.map((row) => row.id));
    const shared = personal
      ? (await deps.repo.listCollaborating(request.user.id))
          .filter((row) => !ownIds.has(row.id))
          .map((row) => ({ ...row, accessRole: "EDITOR" as const }))
      : [];
    const data = [...own, ...shared];
    request.log.info({ count: data.length }, "GET /tournaments");
    logger.debug("GET /tournaments", { organizerId: organizerId(request), count: data.length });
    return { data };
  });

  server.get("/tournaments/:id", { preHandler: requireOrganizerAccess }, async (request, reply) => {
    const params = request.params as { id: string };
    if (!request.user) {
      reply.status(401);
      return { message: "Unauthorized" };
    }

    try {
      const row = await prisma.tournament.findUnique({
        where: { id: params.id },
        select: { mode: true }
      });
      if (isKingOfTheCourtMode(row?.mode)) {
        logger.debug("GET /tournaments/:id King of the Court hub", { id: params.id });
        const data = await getKohHub(koh, {
          tournamentId: params.id,
          organizerId: organizerId(request)
        });
        request.log.info({ id: params.id }, "GET /tournaments/:id KOH hub");
        return { data };
      }
      logger.debug("GET /tournaments/:id americano/mexicano", { id: params.id, mode: row?.mode });
      const data = await deps.repo.getById(params.id);
      if (!data || data.organizerId !== organizerId(request)) {
        reply.status(404);
        return { message: "Tournament not found." };
      }
      request.log.info({ id: params.id }, "GET /tournaments/:id");
      return { data };
    } catch (error) {
      return mapAppError(reply, error);
    }
  });

  server.get("/public/:token", async (request, reply) => {
    const params = request.params as { token: string };

    const meta = await prisma.tournament.findUnique({
      where: { publicToken: params.token },
      select: { id: true, mode: true }
    });
    if (!meta) {
      reply.status(404);
      return { message: "Public tournament not found." };
    }

    if (isKingOfTheCourtMode(meta.mode)) {
      const hub = await getKohHubByPublicToken(koh, params.token);
      if (!hub) {
        reply.status(404);
        return { message: "Public tournament not found." };
      }
      const { organizerId: _organizerId, ...rest } = hub;
      const publicData = rest.challengesEnabled ? rest : { ...rest, currentChallenge: null };
      return { data: publicData };
    }

    const state = await deps.repo.getByPublicToken(params.token);
    if (!state) {
      reply.status(404);
      return { message: "Public tournament not found." };
    }
    const { organizerId: _organizerId, ...rest } = state;
    const publicData = { ...rest, roundChallenges: visibleRoundChallenges(state) };
    request.log.info({ token: params.token }, "GET /public/:token");
    return { data: publicData };
  });

  server.get("/public/:token/rankings", async (request, reply) => {
    const params = request.params as { token: string };
    const query = request.query as { courtNumber?: string };
    let courtNumber: number | undefined;
    if (query.courtNumber !== undefined && query.courtNumber !== "") {
      courtNumber = Number(query.courtNumber);
      if (!Number.isInteger(courtNumber) || courtNumber < 1) {
        reply.status(400);
        return { message: "courtNumber must be a positive integer." };
      }
    }
    try {
      const data = await getKohRankingsByPublicToken(koh, params.token, courtNumber);
      if (!data) {
        reply.status(404);
        return { message: "Public tournament not found." };
      }
      return { data };
    } catch (error) {
      reply.status(400);
      return { message: (error as Error).message || "Rankings failed." };
    }
  });

  server.get("/players/suggestions", { preHandler: requireOrganizerAccess }, async (request, reply) => {
    if (!request.user) {
      reply.status(401);
      return { names: [] };
    }
    const names = await listPlayerSuggestionNames(organizerId(request));
    return { names };
  });
}
