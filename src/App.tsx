import { useEffect, useState } from 'react'
import { FixturesSection } from './components/FixturesSection'
import { StandingsTable } from './components/StandingsTable'
import { teams } from './data/teams'
import { fixtures as fallbackFixtures } from './data/fixtures'
import type { Fixture, StandingTeam, Team } from './types/standings'
import { getStandings } from './utils/standings'
import './App.css'

interface CompetitionData {
  teams: Team[]
  standings: StandingTeam[]
  fixtures: Fixture[]
  stale: boolean
  warning: string | null
}

const defaultTeamColors: [string, string] = ['#536157', '#ffffff']
const teamDisplayNames: Record<string, string> = {
  flamengo: 'Flamengo',
  'atletico-mg': 'Atlético-MG',
  'athletico-pr': 'Athletico-PR',
  bragantino: 'Bragantino',
  vasco: 'Vasco',
  remo: 'Remo',
}

function cleanTeamName(name: string) {
  return name
    .replace(/\s+(?:Futebol\s+Clube|FC|Esporte\s+Clube|EC|Clube\s+de\s+Regatas|CR)$/i, '')
    .trim()
}

function addTeamColors<T extends Team>(team: T): T & { colors: [string, string] } {
  const knownTeam = teams.find((item) =>
    item.abbreviation === team.abbreviation ||
    item.shortName === team.shortName ||
    item.name === team.name,
  )
  const normalizedNames = `${team.name} ${team.shortName}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  const displayName = normalizedNames.includes('flamengo')
    ? 'Flamengo'
    : normalizedNames.includes('atletico mineiro') || normalizedNames.includes('atletico-mg')
      ? 'Atlético-MG'
      : normalizedNames.includes('athletico paranaense') || normalizedNames.includes('athletico-pr')
        ? 'Athletico-PR'
        : normalizedNames.includes('vasco')
          ? 'Vasco'
          : normalizedNames.includes('remo')
            ? 'Remo'
            : knownTeam
            ? teamDisplayNames[knownTeam.id] ?? knownTeam.shortName
          : cleanTeamName(team.shortName || team.name)

  return {
    ...team,
    name: displayName,
    shortName: displayName,
    colors: knownTeam?.colors ?? defaultTeamColors,
  }
}

function App() {
  const [liveTeams, setLiveTeams] = useState<Team[]>(teams)
  const [standings, setStandings] = useState<StandingTeam[]>(() => getStandings(teams))
  const [fixtures, setFixtures] = useState<Fixture[]>(fallbackFixtures)
  const [syncError, setSyncError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function refreshData() {
      try {
        const response = await fetch('/api/data')
        const body = await response.json() as CompetitionData | { error?: string }

        if (!response.ok) {
          throw new Error('error' in body && body.error ? body.error : 'Não foi possível carregar os dados.')
        }

        const data = body as CompetitionData
        if (!active) return

        setLiveTeams(data.teams.map(addTeamColors))
        setStandings(data.standings.map(addTeamColors))
        setFixtures(data.fixtures)
        setSyncError(data.warning)
      } catch (error) {
        if (!active) return
        setSyncError(error instanceof Error ? error.message : 'Falha inesperada ao atualizar os dados.')
      }
    }

    void refreshData()
    const intervalId = window.setInterval(() => void refreshData(), 60_000)

    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [])

  return (
    <div className="app-shell">
      <main id="inicio" className="app-main">
        <h1 className="page-title">Brasileirão <span>Série A</span></h1>
        {syncError && (
          <p className="data-sync-status data-sync-warning" role="status">
            Atualização indisponível: {syncError}
          </p>
        )}
        <div className="competition-layout">
          <section className="standings-section" id="classificacao">
            <StandingsTable standings={standings} />
          </section>
          <FixturesSection fixtures={fixtures} teams={liveTeams} />
        </div>
      </main>
    </div>
  )
}

export default App
