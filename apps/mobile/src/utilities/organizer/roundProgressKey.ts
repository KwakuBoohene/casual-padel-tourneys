type RoundProgress = {
  id: string;
  roundNumber: number;
  isLocked: boolean;
  matches: { completed: boolean }[];
};

/**
 * Changes only when the round structure or progress changes: rounds added/rebuilt, a round
 * locked, or a match completed. Label-only updates (challenges, renames) keep the same key, so
 * the live screen stays on the round the organizer is viewing instead of jumping back.
 */
export function roundProgressKey(rounds: readonly RoundProgress[]): string {
  return [...rounds]
    .sort((a, b) => a.roundNumber - b.roundNumber)
    .map((round) => `${round.id}:${round.isLocked ? 1 : 0}:${round.matches.map((m) => (m.completed ? 1 : 0)).join("")}`)
    .join("|");
}
