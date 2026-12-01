import { isEventToday } from '@/lib/ongoing-date'

/**
 * Whether the Results tab — a tournament's final places — is worth showing.
 *
 * Both conditions have to hold: a schedule has to exist, and the tournament has to be happening
 * today. Before then there are no places to show, and the tab is an empty shell.
 */
export function shouldShowPlayDayTabs(event: { games: unknown[]; date: string }): boolean {
  return event.games.length > 0 && isEventToday(event.date)
}

/**
 * The fixtures tab — Rotation for a full rotation; Matches for the other schemes is never gated —
 * appears as soon as a schedule exists, whatever the date: the organiser generates it ahead of the
 * day and needs to see what was generated.
 */
export function hasSchedule(event: { games: unknown[] }): boolean {
  return event.games.length > 0
}
