import type { PlayerRelation, PlayerRelationRecord } from "@/lib/types";

export type RelationRole = "opponent" | "partner";

export function recordFor(relation: PlayerRelation, role: RelationRole): PlayerRelationRecord {
  return role === "opponent" ? relation.asOpponent : relation.asPartner;
}

/**
 * Everyone the player has met in this role, most games first — the order a select lists them in, so
 * the default (the first) is the one with the most history. Ties fall back to the name.
 */
export function relationsInRole(relations: PlayerRelation[], role: RelationRole): PlayerRelation[] {
  return relations
    .filter((relation) => recordFor(relation, role).games > 0)
    .sort(
      (one, two) =>
        recordFor(two, role).games - recordFor(one, role).games || one.player.name.localeCompare(two.player.name),
    );
}


/** Wins as a whole percentage of games, or null when there are none to divide by. */
export function winRate(record: PlayerRelationRecord): number | null {
  if (!record.games) return null;
  return Math.round((record.wins / record.games) * 100);
}
