import { describe, expect, it } from 'vitest'
import { computeRotationPlacements } from './ongoing-placements'
import type { OngoingEvent } from './types'

const row = (id: string, place: number, overallPlace?: number) => ({
  place,
  player: { id, name: id },
  rating: 1000,
  played: 3,
  wins: 1,
  losses: 2,
  pointsFor: 50,
  pointsAgainst: 55,
  pointsDiff: -5,
  ...(overallPlace === undefined ? {} : { overallPlace }),
})

const withRound = (isBalanced: boolean) =>
  ({
    rotation: {
      totalRounds: 3,
      currentRound: 1,
      isFinished: false,
      finalStandings: [],
      rounds: [
        {
          round: 1,
          isComplete: true,
          isBalanced,
          groups: [
            { groupIndex: 0, standings: [row('a1', 1, 1), row('a2', 2, 4), row('a3', 3, 5), row('a4', 4, 8)] },
            { groupIndex: 1, standings: [row('b1', 1, 2), row('b2', 2, 3), row('b3', 3, 6), row('b4', 4, 7)] },
          ],
        },
      ],
    },
  }) as unknown as OngoingEvent

// Finishing mid-event takes its places from the latest round; for a balanced round that is the
// overall order, since no group is the strongest.
describe('computeRotationPlacements — mid-event fallback', () => {
  it('orders a balanced round by overall place', () => {
    expect(computeRotationPlacements(withRound(true)).map((p) => p.player.id)).toEqual([
      'a1', 'b1', 'b2', 'a2', 'a3', 'b3', 'b4', 'a4',
    ])
  })

  it('still reads a ladder round group by group', () => {
    expect(computeRotationPlacements(withRound(false)).map((p) => p.player.id)).toEqual([
      'a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4',
    ])
  })

  it('numbers the places 1..N', () => {
    expect(computeRotationPlacements(withRound(true)).map((p) => p.place)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })
})
