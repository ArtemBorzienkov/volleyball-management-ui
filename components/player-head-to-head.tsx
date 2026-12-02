"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SelectInput } from "@/components/ui/select-input";
import { playerDisplayName } from "@/lib/player-name";
import { recordFor, relationsInRole, winRate, type RelationRole } from "@/lib/player-relations";
import { cn } from "@/lib/utils";
import API from "@/lib/api";
import type { PlayerRelation } from "@/lib/types";

interface PlayerHeadToHeadProps {
  playerId: string;
}

/**
 * The profile player's record against one chosen opponent, and with one chosen partner. Each select
 * lists only players there is history with, most games first, and starts on the first of them.
 */
export function PlayerHeadToHead({ playerId }: PlayerHeadToHeadProps) {
  const { t } = useTranslation();

  const { data: relations = [], isLoading } = useQuery<PlayerRelation[]>({
    queryKey: ["player-relations", playerId],
    queryFn: async () => {
      const response = await fetch(API.GET_PLAYER_RELATIONS(playerId));
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    },
  });

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="text-lg" suppressHydrationWarning>
          {t("rating.headToHead.title")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="py-6 text-center text-sm text-muted-foreground" suppressHydrationWarning>
            {t("rating.headToHead.loading")}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <RelationPicker role="opponent" relations={relations} />
            <RelationPicker role="partner" relations={relations} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface RelationPickerProps {
  role: RelationRole;
  relations: PlayerRelation[];
}

function RelationPicker({ role, relations }: RelationPickerProps) {
  const { t } = useTranslation();
  const options = relationsInRole(relations, role);
  // Nothing picked yet means the most-played one; a pick that is no longer listed falls back too.
  const [pickedId, setPickedId] = useState("");
  const selected = options.find((relation) => relation.player.id === pickedId) ?? options[0];

  if (!selected) {
    return (
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium" suppressHydrationWarning>
          {t(`rating.headToHead.${role}Label`)}
        </span>
        <p className="text-sm text-muted-foreground" suppressHydrationWarning>
          {t(`rating.headToHead.${role}None`)}
        </p>
      </div>
    );
  }

  const record = recordFor(selected, role);
  const rate = winRate(record);

  return (
    <div className="flex flex-col gap-3">
      <SelectInput
        name={`head-to-head-${role}`}
        label={t(`rating.headToHead.${role}Label`)}
        value={selected.player.id}
        onChange={setPickedId}
        options={options.map((relation) => ({
          value: relation.player.id,
          label: playerDisplayName(relation.player),
          subtitle: t("rating.headToHead.gamesCount", { count: recordFor(relation, role).games }),
        }))}
      />

      <dl className="grid grid-cols-3 gap-3 text-center" aria-label={t(`rating.headToHead.${role}Stats`)}>
        <Stat label={t("rating.headToHead.wins")} value={record.wins} tone="positive" />
        <Stat label={t("rating.headToHead.losses")} value={record.losses} tone="negative" />
        <Stat label={t("rating.headToHead.winRate")} value={rate === null ? "—" : `${rate}%`} />
      </dl>

      <p className="text-xs text-muted-foreground" suppressHydrationWarning>
        {t("rating.headToHead.summary", {
          games: record.games,
          pointsFor: record.pointsFor,
          pointsAgainst: record.pointsAgainst,
        })}
        {record.draws > 0 && ` · ${t("rating.headToHead.draws", { count: record.draws })}`}
      </p>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number | string; tone?: "positive" | "negative" }) {
  const toneClass = tone === "positive" ? "text-success" : tone === "negative" ? "text-destructive" : "";
  return (
    <div className="rounded-md bg-secondary/50 p-3">
      <dt className="text-xs text-muted-foreground" suppressHydrationWarning>
        {label}
      </dt>
      <dd className={cn("mt-1 text-2xl font-semibold tabular-nums", toneClass)}>{value}</dd>
    </div>
  );
}
