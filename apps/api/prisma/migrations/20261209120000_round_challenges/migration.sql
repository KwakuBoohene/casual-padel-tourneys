-- AlterTable
ALTER TABLE "Tournament" ADD COLUMN "challengesEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "kohCurrentChallenge" TEXT;

-- AlterTable
ALTER TABLE "KohMatch" ADD COLUMN "challengeText" TEXT;

-- CreateTable
CREATE TABLE "RoundChallenge" (
    "id" TEXT NOT NULL,
    "tournamentId" TEXT NOT NULL,
    "roundNumber" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RoundChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RoundChallenge_tournamentId_roundNumber_key" ON "RoundChallenge"("tournamentId", "roundNumber");

-- AddForeignKey
ALTER TABLE "RoundChallenge" ADD CONSTRAINT "RoundChallenge_tournamentId_fkey" FOREIGN KEY ("tournamentId") REFERENCES "Tournament"("id") ON DELETE CASCADE ON UPDATE CASCADE;
