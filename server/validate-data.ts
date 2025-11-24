import { readFileSync } from 'fs';
import type { TransfermarktPlayer, ClubStats } from './transfermarkt-api-client';

interface ValidationResult {
  player: string;
  dbGoals: number;
  dbAppearances: number;
  officialGoals: number | null;
  officialAppearances: number | null;
  goalsDelta: number | null;
  appearancesDelta: number | null;
  goalsAcceptable: boolean | null;
  appearancesAcceptable: boolean | null;
  overall: 'acceptable' | 'outside_margin' | 'pending_validation';
  category: string;
}

// Load all players from cache
const MARGIN = 3;

function loadPlayers(): TransfermarktPlayer[] {
  const data = readFileSync('server/pl-players-cache.json', 'utf-8');
  return JSON.parse(data);
}

function getTotalGoals(player: TransfermarktPlayer): number {
  return player.clubStats.reduce((sum: number, club: ClubStats) => sum + club.goals, 0);
}

function getTotalAppearances(player: TransfermarktPlayer): number {
  return player.clubStats.reduce((sum: number, club: ClubStats) => sum + club.appearances, 0);
}

// Strategic sampling: select 40 players across different categories
function selectSample(players: TransfermarktPlayer[]): { category: string; players: TransfermarktPlayer[] }[] {
  // Sort by total goals
  const byGoals = [...players].sort((a, b) => getTotalGoals(b) - getTotalGoals(a));
  
  // Top 10 scorers
  const topScorers = byGoals.slice(0, 10);
  
  // Recent players (2020+) - players who appear in FPL data
  // For simplicity, we'll identify them by having certain clubs or being in top recent scorers
  const recentPlayers = byGoals
    .filter(p => p.id.startsWith('fpl-') || p.id.startsWith('live-'))
    .slice(0, 10);
  
  // Mid-career (2010-2020) - mix of TimHoare players with moderate stats
  const midCareer = byGoals
    .filter(p => p.id.startsWith('timhoare-'))
    .filter(p => getTotalGoals(p) >= 20 && getTotalGoals(p) <= 80)
    .slice(0, 10);
  
  // Retired legends (well-known pre-2010 players)
  const retired = byGoals
    .filter(p => p.id.startsWith('timhoare-'))
    .filter(p => getTotalGoals(p) > 100)
    .slice(0, 10);
  
  return [
    { category: 'Top Scorers', players: topScorers },
    { category: 'Recent (2020+)', players: recentPlayers },
    { category: 'Mid-career (2010-2020)', players: midCareer },
    { category: 'Retired Legends', players: retired },
  ];
}

function main() {
  const players = loadPlayers();
  console.log(`Total players in database: ${players.length}`);
  
  const samples = selectSample(players);
  
  console.log('\n=== SAMPLE SELECTION ===\n');
  
  const validationTemplate: ValidationResult[] = [];
  
  for (const { category, players: categoryPlayers } of samples) {
    console.log(`${category}:`);
    for (const player of categoryPlayers) {
      const goals = getTotalGoals(player);
      const appearances = getTotalAppearances(player);
      console.log(`  - ${player.name}: ${goals} goals, ${appearances} appearances`);
      
      validationTemplate.push({
        player: player.name,
        dbGoals: goals,
        dbAppearances: appearances,
        officialGoals: null,
        officialAppearances: null,
        goalsDelta: null,
        appearancesDelta: null,
        goalsAcceptable: null,
        appearancesAcceptable: null,
        overall: 'pending_validation',
        category,
      });
    }
    console.log('');
  }
  
  // Output validation template as JSON for manual validation
  console.log('\n=== VALIDATION TEMPLATE (copy to validation-results.json) ===\n');
  console.log(JSON.stringify(validationTemplate, null, 2));
}

main();
