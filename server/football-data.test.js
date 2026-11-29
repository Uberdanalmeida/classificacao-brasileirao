import assert from 'node:assert/strict'
import test from 'node:test'
import { mapCompetitionData } from './football-data.js'

test('maps official standings, fixtures, and kickoff times to Brazil time', () => {
  const data = mapCompetitionData(
    {
      standings: [{
        type: 'TOTAL',
        table: [{
          position: 1,
          team: { id: 100, name: 'Clube da Casa', shortName: 'Casa', tla: 'CAS' },
          playedGames: 2,
          won: 1,
          draw: 1,
          lost: 0,
          points: 4,
          goalsFor: 3,
          goalsAgainst: 1,
          goalDifference: 2,
        }],
      }],
    },
    {
      matches: [{
        id: 501,
        matchday: 1,
        utcDate: '2026-11-25T18:30:00Z',
        status: 'FINISHED',
        homeTeam: { id: 100 },
        awayTeam: { id: 200 },
        score: { fullTime: { home: 2, away: 1 } },
      }],
    },
    '2026-11-25T19:00:00.000Z',
  )

  assert.equal(data.standings[0].position, 1)
  assert.equal(data.standings[0].points, 4)
  assert.equal(data.teams[0].id, '100')
  assert.deepEqual(data.fixtures[0], {
    id: '501',
    round: 1,
    date: '2026-11-25',
    time: '15:30',
    homeTeamId: '100',
    awayTeamId: '200',
    status: 'FINISHED',
    homeScore: 2,
    awayScore: 1,
  })
  assert.equal(data.updatedAt, '2026-11-25T19:00:00.000Z')
})

test('rejects incomplete provider responses instead of serving invalid data', () => {
  assert.throws(
    () => mapCompetitionData({ standings: [] }, { matches: [] }),
    /classificação ou lista de partidas ausente/,
  )
})
