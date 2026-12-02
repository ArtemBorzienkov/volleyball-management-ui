import { describe, expect, it } from 'vitest'
import { recordFor, relationsInRole, winRate } from './player-relations'
import type { PlayerRelation, PlayerRelationRecord } from './types'

const rec = (games: number, wins = 0, losses = games - wins): PlayerRelationRecord => ({
  games,
  wins,
  losses,
  draws: games - wins - losses,
  pointsFor: 0,
  pointsAgainst: 0,
})

const relation = (name: string, asPartner: PlayerRelationRecord, asOpponent: PlayerRelationRecord): PlayerRelation => ({
  player: { id: name.toLowerCase(), name },
  asPartner,
  asOpponent,
})

const RELATIONS = [
  relation('Ann', rec(0), rec(2)),
  relation('Bob', rec(3), rec(0)),
  relation('Cid', rec(1), rec(5)),
  relation('Dee', rec(3), rec(2)),
]

describe('relationsInRole', () => {
  it('lists only players met in that role, most games first', () => {
    expect(relationsInRole(RELATIONS, 'opponent').map((r) => r.player.name)).toEqual(['Cid', 'Ann', 'Dee'])
    expect(relationsInRole(RELATIONS, 'partner').map((r) => r.player.name)).toEqual(['Bob', 'Dee', 'Cid'])
  })

  it('breaks a tie in games by name', () => {
    // Ann and Dee both have 2 opponent games; Bob and Dee both 3 partner games.
    expect(relationsInRole(RELATIONS, 'opponent').slice(1).map((r) => r.player.name)).toEqual(['Ann', 'Dee'])
  })

  it('does not reorder the caller’s array', () => {
    const before = RELATIONS.map((r) => r.player.name)
    relationsInRole(RELATIONS, 'opponent')

    expect(RELATIONS.map((r) => r.player.name)).toEqual(before)
  })
})

describe('recordFor', () => {
  it('reads the record for the role', () => {
    expect(recordFor(RELATIONS[2], 'opponent').games).toBe(5)
    expect(recordFor(RELATIONS[2], 'partner').games).toBe(1)
  })
})

describe('winRate', () => {
  it('is wins over games as a whole percentage', () => {
    expect(winRate(rec(3, 2))).toBe(67)
    expect(winRate(rec(4, 4))).toBe(100)
    expect(winRate(rec(5, 0))).toBe(0)
  })

  it('counts a draw as a game that was not won', () => {
    expect(winRate(rec(4, 1, 1))).toBe(25)
  })

  it('is null with no games rather than dividing by zero', () => {
    expect(winRate(rec(0))).toBeNull()
  })
})
