import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import type { OngoingEvent } from '@/lib/types'

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }))
vi.mock('@tanstack/react-query', () => ({
  useMutation: (options: { mutationFn?: () => unknown }) => ({
    mutate: () => options.mutationFn?.(),
    isPending: false,
    isError: false,
    error: null,
  }),
  useQuery: () => ({ data: [] }),
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}))
vi.mock('@/components/ongoing/ongoing-roster-section', () => ({
  OngoingRosterSection: () => null,
  rosterSignature: () => '',
}))
// The Radix dropdown cannot be driven reliably in jsdom; a button stands in so the tab's own save
// logic — what it asks and what it sends — is what these tests exercise.
vi.mock('@/components/ongoing/rotation-seeding-select', () => ({
  RotationSeedingSelect: ({ value, onChange }: { value: string; onChange: (next: string) => void }) => (
    <button type="button" onClick={() => onChange(value === 'tiered' ? 'balanced' : 'tiered')}>
      switch seeding
    </button>
  ),
}))

import { OngoingConfigTab } from './ongoing-config-tab'

const event = (withRoundOne: boolean): OngoingEvent =>
  ({
    id: 'e1',
    name: 'Cup',
    date: '2026-12-20T00:00:00.000Z',
    startTime: null,
    location: null,
    finishedAt: null,
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-01T00:00:00.000Z',
    createdByUserId: 'u1',
    config: {
      gamesPerPair: 1,
      courts: [{ label: '1', fromRound: 1, toRound: null }],
      maxTeams: null,
      scheme: 'fullRotation',
      groupCount: 2,
      qualifiersPerGroup: null,
      rotationRounds: 3,
      rotationSeeding: 'tiered',
      visibility: 'public',
      allowSoloRegistration: true,
    },
    teams: [],
    soloPlayers: [],
    games: [],
    rotation: withRoundOne
      ? { totalRounds: 3, currentRound: 1, isFinished: false, rounds: [], finalStandings: [] }
      : { totalRounds: 3, currentRound: 0, isFinished: false, rounds: [], finalStandings: [] },
  }) as OngoingEvent

const stubFetch = () => {
  const stub = vi.fn<(url: string, init?: RequestInit) => Promise<{ ok: boolean; json: () => Promise<object> }>>(
    async () => ({ ok: true, json: async () => ({}) }),
  )
  vi.stubGlobal('fetch', stub)
  return stub
}

const switchAndSave = () => {
  fireEvent.click(screen.getByText('switch seeding'))
  fireEvent.click(screen.getByText('ongoing.config.save'))
}

describe('OngoingConfigTab — changing the first-round seeding', () => {
  afterEach(() => vi.restoreAllMocks())

  it('asks before rebuilding an existing round 1, and sends nothing if declined', () => {
    const fetchStub = stubFetch()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<OngoingConfigTab event={event(true)} />)

    switchAndSave()

    expect(confirm).toHaveBeenCalledWith('ongoing.config.rotationSeedingRebuildConfirm')
    expect(fetchStub).not.toHaveBeenCalled()
  })

  it('sends the new seeding once confirmed', () => {
    const fetchStub = stubFetch()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<OngoingConfigTab event={event(true)} />)

    switchAndSave()

    expect(JSON.parse(String(fetchStub.mock.calls[0][1]?.body)).rotationSeeding).toBe('balanced')
  })

  // Before round 1 exists there is nothing to rebuild.
  it('does not ask when no round has been generated', () => {
    const fetchStub = stubFetch()
    const confirm = vi.spyOn(window, 'confirm')
    render(<OngoingConfigTab event={event(false)} />)

    switchAndSave()

    expect(confirm).not.toHaveBeenCalled()
    expect(JSON.parse(String(fetchStub.mock.calls[0][1]?.body)).rotationSeeding).toBe('balanced')
  })
})
