import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import type { PlayerRelation, PlayerRelationRecord } from '@/lib/types'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, vars?: Record<string, unknown>) => (vars ? `${key} ${JSON.stringify(vars)}` : key),
  }),
}))

const query = vi.hoisted(() => ({ data: [] as PlayerRelation[], isLoading: false }))
vi.mock('@tanstack/react-query', () => ({ useQuery: () => query }))

import { PlayerHeadToHead } from './player-head-to-head'

const rec = (games: number, wins: number, draws = 0, pointsFor = 0, pointsAgainst = 0): PlayerRelationRecord => ({
  games,
  wins,
  losses: games - wins - draws,
  draws,
  pointsFor,
  pointsAgainst,
})
const none = rec(0, 0)

const relation = (name: string, asPartner: PlayerRelationRecord, asOpponent: PlayerRelationRecord, isAnonymous = false) => ({
  player: { id: name.toLowerCase().replace(/ /g, '-'), name, isAnonymous },
  asPartner,
  asOpponent,
})

const statsFor = (role: 'opponent' | 'partner') => screen.getByLabelText(`rating.headToHead.${role}Stats`)

describe('PlayerHeadToHead', () => {
  // The default is the most-played one, so the card says something useful without a click.
  it('starts each picker on the player with the most games in that role', () => {
    query.data = [
      relation('Ann', rec(2, 2, 0, 42, 30), rec(1, 0)),
      relation('Bob', rec(1, 0), rec(4, 3, 0, 80, 70)),
    ]
    render(<PlayerHeadToHead playerId="me" />)

    const [opponentPicker, partnerPicker] = screen.getAllByRole('combobox') as HTMLInputElement[]
    expect(opponentPicker.value).toBe('Bob')
    expect(partnerPicker.value).toBe('Ann')

    const opponent = within(statsFor('opponent'))
    expect(opponent.getByText('3')).toBeInTheDocument() // wins against Bob
    expect(opponent.getByText('1')).toBeInTheDocument() // losses
    expect(opponent.getByText('75%')).toBeInTheDocument()

    const partner = within(statsFor('partner'))
    expect(partner.getByText('2')).toBeInTheDocument() // wins with Ann
    expect(partner.getByText('100%')).toBeInTheDocument()
  })

  it('summarises games and points, and mentions draws only when there are some', () => {
    query.data = [relation('Ann', none, rec(3, 1, 1, 55, 57))]
    render(<PlayerHeadToHead playerId="me" />)

    expect(screen.getByText(/rating\.headToHead\.summary \{"games":3,"pointsFor":55,"pointsAgainst":57\}/)).toBeInTheDocument()
    expect(screen.getByText(/rating\.headToHead\.draws \{"count":1\}/)).toBeInTheDocument()
  })

  it('says so when there is nobody in a role', () => {
    query.data = [relation('Ann', none, rec(1, 1))]
    render(<PlayerHeadToHead playerId="me" />)

    expect(screen.getByText('rating.headToHead.partnerNone')).toBeInTheDocument()
    expect(screen.queryByText('rating.headToHead.opponentNone')).not.toBeInTheDocument()
  })

  // The select is a person-picker on a public page — still masked, like every other name here.
  it('masks an anonymous player in the picker', () => {
    query.data = [relation('Artem Borzienkov', none, rec(1, 1), true)]
    render(<PlayerHeadToHead playerId="me" />)

    const picker = screen.getAllByRole('combobox')[0] as HTMLInputElement
    expect(picker.value).toBe('Ar*** Bo***')
    expect(document.body.textContent).not.toMatch(/Borzienkov/)
  })

  it('shows a loading line while the records load', () => {
    query.data = []
    query.isLoading = true
    render(<PlayerHeadToHead playerId="me" />)

    expect(screen.getByText('rating.headToHead.loading')).toBeInTheDocument()
    query.isLoading = false
  })
})
