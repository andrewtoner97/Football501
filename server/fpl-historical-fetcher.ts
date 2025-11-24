import fetch from 'node-fetch';
import { ClubStats } from './transfermarkt-api-client';

interface FPLPlayerRaw {
  name: string;
  team: string;
  position: string;
  goals_scored: number;
  assists: number;
  minutes: number;
  total_points: number;
}

export interface FPLHistoricalPlayer {
  name: string;
  clubStats: ClubStats[];
  nationality: string;
  seasons: string[];
}

const GITHUB_BASE_URL = 'https://raw.githubusercontent.com/vaastav/Fantasy-Premier-League/master/data';

// NOTE: Only using 2021-2025 to avoid overlap with TimHoare historical data (1992-2020)
// TimHoare data is more accurate for 1992-2020 (match-based stats vs FPL fantasy scoring)
const SEASONS = [
  '2021-22',
  '2022-23',
  '2023-24',
  '2024-25'
];

// Map FPL team codes to full team names
const TEAM_NAME_MAP: Record<string, string> = {
  'ARS': 'Arsenal',
  'AVL': 'Aston Villa',
  'BOU': 'Bournemouth',
  'BRE': 'Brentford',
  'BHA': 'Brighton and Hove Albion',
  'BUR': 'Burnley',
  'CHE': 'Chelsea',
  'CRY': 'Crystal Palace',
  'EVE': 'Everton',
  'FUL': 'Fulham',
  'IPS': 'Ipswich Town',
  'LEI': 'Leicester City',
  'LIV': 'Liverpool',
  'MCI': 'Manchester City',
  'MUN': 'Manchester United',
  'NEW': 'Newcastle United',
  'NFO': 'Nottingham Forest',
  'SOU': 'Southampton',
  'TOT': 'Tottenham Hotspur',
  'WHU': 'West Ham United',
  'WOL': 'Wolverhampton Wanderers',
  'SUN': 'Sunderland',
  'SWA': 'Swansea City',
  'STK': 'Stoke City',
  'WBA': 'West Bromwich Albion',
  'WAT': 'Watford',
  'HUD': 'Huddersfield Town',
  'CAR': 'Cardiff City',
  'NOR': 'Norwich City',
  'SHU': 'Sheffield United',
  'LEE': 'Leeds United'
};

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

function csvToObjects(csvText: string): Record<string, string>[] {
  const lines = csvText.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];
  
  const headers = parseCSVLine(lines[0]);
  const objects: Record<string, string>[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const obj: Record<string, string> = {};
    
    headers.forEach((header, index) => {
      obj[header] = values[index] || '';
    });
    
    objects.push(obj);
  }
  
  return objects;
}

async function fetchSeasonTeams(season: string): Promise<Map<string, string>> {
  const url = `${GITHUB_BASE_URL}/${season}/teams.csv`;
  const teamMap = new Map<string, string>();
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return teamMap;
    }
    
    const csvText = await response.text();
    const rows = csvToObjects(csvText);
    
    rows.forEach(row => {
      const teamId = row.id || row.code || '';
      const teamName = row.name || '';
      if (teamId && teamName) {
        teamMap.set(teamId, teamName);
      }
    });
    
    return teamMap;
  } catch (error) {
    return teamMap;
  }
}

async function fetchSeasonData(season: string): Promise<FPLPlayerRaw[]> {
  const playersUrl = `${GITHUB_BASE_URL}/${season}/players_raw.csv`;
  
  try {
    const teamMap = await fetchSeasonTeams(season);
    
    const response = await fetch(playersUrl);
    if (!response.ok) {
      console.log(`Failed to fetch ${season}: ${response.status}`);
      return [];
    }
    
    const csvText = await response.text();
    const rows = csvToObjects(csvText);
    
    return rows.map(row => {
      const teamId = row.team || row.team_code || '';
      const teamName = teamMap.get(teamId) || TEAM_NAME_MAP[teamId] || '';
      
      return {
        name: row.name || (row.first_name && row.second_name ? `${row.first_name} ${row.second_name}` : ''),
        team: teamName,
        position: row.position || row.element_type || '',
        goals_scored: parseInt(row.goals_scored || '0'),
        assists: parseInt(row.assists || '0'),
        minutes: parseInt(row.minutes || '0'),
        total_points: parseInt(row.total_points || '0')
      };
    }).filter(p => p.name && p.minutes > 0);
  } catch (error) {
    console.error(`Error fetching season ${season}:`, error);
    return [];
  }
}

function normalizePlayerName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[áàâãä]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[íìîï]/g, 'i')
    .replace(/[óòôõö]/g, 'o')
    .replace(/[úùûü]/g, 'u')
    .replace(/[ñ]/g, 'n')
    .replace(/[ç]/g, 'c')
    .replace(/[^a-z0-9\s]/g, '')
    .trim();
}

function minutesToAppearances(minutes: number): number {
  return Math.round(minutes / 90);
}

export async function fetchAllHistoricalPlayers(): Promise<FPLHistoricalPlayer[]> {
  console.log('Fetching FPL historical data from GitHub...');
  
  const playerMap = new Map<string, {
    name: string;
    clubStatsMap: Map<string, { goals: number; minutes: number }>;
    seasons: Set<string>;
  }>();
  
  for (const season of SEASONS) {
    console.log(`Fetching ${season}...`);
    const seasonPlayers = await fetchSeasonData(season);
    
    for (const player of seasonPlayers) {
      const normalizedName = normalizePlayerName(player.name);
      
      if (!playerMap.has(normalizedName)) {
        playerMap.set(normalizedName, {
          name: player.name,
          clubStatsMap: new Map(),
          seasons: new Set()
        });
      }
      
      const data = playerMap.get(normalizedName)!;
      data.seasons.add(season);
      
      const teamName = TEAM_NAME_MAP[player.team] || player.team;
      if (teamName) {
        if (!data.clubStatsMap.has(teamName)) {
          data.clubStatsMap.set(teamName, { goals: 0, minutes: 0 });
        }
        
        const clubData = data.clubStatsMap.get(teamName)!;
        clubData.goals += player.goals_scored;
        clubData.minutes += player.minutes;
      }
    }
  }
  
  console.log(`Processed ${playerMap.size} unique players from FPL archive`);
  
  const result: FPLHistoricalPlayer[] = Array.from(playerMap.values()).map(data => {
    const clubStats: ClubStats[] = Array.from(data.clubStatsMap.entries()).map(([club, stats]) => ({
      club,
      goals: stats.goals,
      appearances: minutesToAppearances(stats.minutes)
    }));
    
    return {
      name: data.name,
      clubStats,
      nationality: 'Unknown',
      seasons: Array.from(data.seasons).sort()
    };
  });
  
  return result.filter(p => {
    const totalAppearances = p.clubStats.reduce((sum, cs) => sum + cs.appearances, 0);
    return totalAppearances > 0;
  });
}

export async function testFetcher() {
  console.log('Testing FPL historical fetcher...');
  const players = await fetchAllHistoricalPlayers();
  
  console.log(`\nTotal players: ${players.length}`);
  console.log('\nSample players:');
  
  const samples = players
    .sort((a, b) => {
      const aGoals = a.clubStats.reduce((sum, cs) => sum + cs.goals, 0);
      const bGoals = b.clubStats.reduce((sum, cs) => sum + cs.goals, 0);
      return bGoals - aGoals;
    })
    .slice(0, 10);
  
  samples.forEach(p => {
    const totalGoals = p.clubStats.reduce((sum, cs) => sum + cs.goals, 0);
    const totalApps = p.clubStats.reduce((sum, cs) => sum + cs.appearances, 0);
    const clubs = p.clubStats.map(cs => cs.club).join(', ');
    console.log(`${p.name}: ${totalGoals} goals, ${totalApps} apps, clubs: ${clubs}`);
    p.clubStats.forEach(cs => {
      console.log(`  - ${cs.club}: ${cs.goals} goals, ${cs.appearances} apps`);
    });
  });
  
  const wiganPlayers = players.filter(p => 
    p.clubStats.some(cs => cs.club.toLowerCase().includes('wigan'))
  );
  console.log(`\nWigan Athletic players: ${wiganPlayers.length}`);
  wiganPlayers.forEach(p => {
    const totalGoals = p.clubStats.reduce((sum, cs) => sum + cs.goals, 0);
    const totalApps = p.clubStats.reduce((sum, cs) => sum + cs.appearances, 0);
    console.log(`  ${p.name}: ${totalGoals} goals, ${totalApps} apps`);
    p.clubStats.forEach(cs => {
      console.log(`    - ${cs.club}: ${cs.goals} goals, ${cs.appearances} apps`);
    });
  });
}
