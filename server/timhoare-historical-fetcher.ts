import * as fs from 'fs';
import * as path from 'path';
import { TransfermarktPlayer, ClubStats } from './transfermarkt-api-client';
import { normalizeTeamName } from './club-normalization';

// CSV file paths (handle both root and server/ cwd)
const getCsvPath = (filename: string): string => {
  const rootPath = path.join(process.cwd(), 'server', 'data', 'timhoare', filename);
  const serverPath = path.join(process.cwd(), 'data', 'timhoare', filename);
  
  // Try root path first, fall back to server path
  if (fs.existsSync(rootPath)) return rootPath;
  if (fs.existsSync(serverPath)) return serverPath;
  return rootPath; // Return root path as default
};

const TEAMS_CSV = getCsvPath('teams.csv');
const EVENTS_CSV = getCsvPath('events.csv');
const MATCHES_CSV_URL = 'https://raw.githubusercontent.com/TimHoare/Premier_League_Data/master/data/matches.csv';

interface TeamRow {
  match_id: string;
  team_id: string;
  field: string;
  type: string;
  player_id: string;
  player_name: string;
  position: string;
  shirt_no: string;
  captain: string;
  nationality: string;
  birth_date: string;
}

interface EventRow {
  match_id: string;
  half: string;
  event_type: string;
  event_desc: string;
  team_id: string;
  player_id: string;
  player_name: string;
  assist_id: string;
  assist_name: string;
  minute: string;
  seconds: string;
}

interface MatchRow {
  match_id: string;
  season: string;
  game_week: string;
  kickoff: string;
  home: string;
  home_id: string;
  home_score: string;
  home_ht_score: string;
  away: string;
  away_id: string;
  away_score: string;
  away_ht_score: string;
  ground_id: string;
  ground_name: string;
  ground_city: string;
  referee_id: string;
  referee_name: string;
  behind_closed_doors: string;
}

interface PlayerData {
  id: string;
  name: string;
  nationality: string;
  clubStatsMap: Map<string, { goals: number; appearances: number }>;
}

// Parse CSV line handling quoted fields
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

// Parse CSV file into array of objects
function parseCSV<T>(filepath: string, skipHeader = true): T[] {
  try {
    const content = fs.readFileSync(filepath, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim());
    
    if (lines.length === 0) return [];
    
    const headers = parseCSVLine(lines[0]);
    const startIdx = skipHeader ? 1 : 0;
    
    return lines.slice(startIdx).map(line => {
      const values = parseCSVLine(line);
      const obj: any = {};
      headers.forEach((header, i) => {
        obj[header] = values[i] || '';
      });
      return obj as T;
    });
  } catch (error) {
    console.error(`[TimHoare] Error parsing ${filepath}:`, error);
    return [];
  }
}

// Fetch and cache team ID to name mapping
let teamIdToNameCache: Map<string, string> | null = null;

async function getTeamIdMapping(): Promise<Map<string, string>> {
  if (teamIdToNameCache) return teamIdToNameCache;
  
  try {
    console.log('[TimHoare] Fetching team ID mapping from matches.csv...');
    const response = await fetch(MATCHES_CSV_URL);
    const csvText = await response.text();
    
    const lines = csvText.split('\n').filter(line => line.trim());
    const mapping = new Map<string, string>();
    
    // Skip header, parse each match row
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      if (values.length >= 10) {
        const homeTeam = values[4]; // home team name
        const homeId = values[5];   // home_id
        const awayTeam = values[8]; // away team name
        const awayId = values[9];   // away_id
        
        if (homeId && homeTeam) {
          mapping.set(homeId, normalizeTeamName(homeTeam));
        }
        if (awayId && awayTeam) {
          mapping.set(awayId, normalizeTeamName(awayTeam));
        }
      }
    }
    
    console.log(`[TimHoare] Mapped ${mapping.size} team IDs to names`);
    teamIdToNameCache = mapping;
    return mapping;
  } catch (error) {
    console.error('[TimHoare] Error fetching team mapping:', error);
    return new Map();
  }
}

export async function fetchTimHoareHistoricalPlayers(): Promise<TransfermarktPlayer[]> {
  console.log('[TimHoare] Starting historical player fetch (1992-2020)...');
  
  // Check if CSV files exist
  if (!fs.existsSync(TEAMS_CSV)) {
    console.warn('[TimHoare] teams.csv not found, skipping historical data');
    return [];
  }
  if (!fs.existsSync(EVENTS_CSV)) {
    console.warn('[TimHoare] events.csv not found, skipping historical data');
    return [];
  }
  
  // Load team ID mapping
  const teamMapping = await getTeamIdMapping();
  
  // Parse teams.csv for appearances and player metadata
  console.log('[TimHoare] Parsing teams.csv...');
  const teamRows = parseCSV<TeamRow>(TEAMS_CSV);
  console.log(`[TimHoare] Found ${teamRows.length} team sheet entries`);
  
  // Parse events.csv for goals AND substitution events
  console.log('[TimHoare] Parsing events.csv...');
  const eventRows = parseCSV<EventRow>(EVENTS_CSV);
  console.log(`[TimHoare] Found ${eventRows.length} event entries`);
  
  // Build set of players who actually came on as substitutes (player_id + match_id)
  const subbedOnPlayers = new Set<string>();
  for (const row of eventRows) {
    if (row.event_type === 'Substitution' && row.event_desc === 'Subbed-on' && row.player_id && row.player_id !== 'NA') {
      subbedOnPlayers.add(`${row.player_id}-${row.match_id}`);
    }
  }
  console.log(`[TimHoare] Found ${subbedOnPlayers.size} actual substitute appearances`);
  
  // Build player data map with club-specific stats
  const playerMap = new Map<string, PlayerData>();
  const playerMatchTeams = new Map<string, Map<string, string>>(); // player_id -> Map<match_id, team_id>
  
  // Process team sheets for appearances and metadata
  for (const row of teamRows) {
    if (!row.player_id || !row.player_name) continue;
    
    const playerId = row.player_id;
    const matchId = row.match_id;
    const teamId = row.team_id;
    
    // Create or update player entry (for all players: starters, subs, bench)
    if (!playerMap.has(playerId)) {
      playerMap.set(playerId, {
        id: playerId,
        name: row.player_name,
        nationality: row.nationality || 'Unknown',
        clubStatsMap: new Map(),
      });
    }
    
    // Track which team the player was with for this match
    if (!playerMatchTeams.has(playerId)) {
      playerMatchTeams.set(playerId, new Map());
    }
    playerMatchTeams.get(playerId)!.set(matchId, teamId);
    
    // Count actual appearances: starters + substitutes who actually came on
    let countAsAppearance = false;
    if (row.type === 'starting11') {
      countAsAppearance = true;
    } else if (row.type === 'substitute') {
      // Only count if they actually came on (have Subbed-on event)
      countAsAppearance = subbedOnPlayers.has(`${playerId}-${matchId}`);
    }
    
    if (countAsAppearance) {
      const teamName = teamMapping.get(teamId);
      if (teamName) {
        const player = playerMap.get(playerId)!;
        if (!player.clubStatsMap.has(teamName)) {
          player.clubStatsMap.set(teamName, { goals: 0, appearances: 0 });
        }
        player.clubStatsMap.get(teamName)!.appearances += 1;
      }
    }
  }
  
  // Process events for goals (track per club)
  // Count both regular goals AND penalties as goals
  const goalEventTypes = ['Goal', 'Penalty Scored'];
  
  for (const row of eventRows) {
    if (goalEventTypes.includes(row.event_type) && row.player_id && row.player_id !== 'NA') {
      const playerId = row.player_id;
      const matchId = row.match_id;
      const teamId = row.team_id;
      
      const teamName = teamMapping.get(teamId);
      if (!teamName) continue;
      
      const player = playerMap.get(playerId);
      if (player) {
        // Initialize club stats if needed
        if (!player.clubStatsMap.has(teamName)) {
          player.clubStatsMap.set(teamName, { goals: 0, appearances: 0 });
        }
        player.clubStatsMap.get(teamName)!.goals += 1;
      }
    }
  }
  
  // Convert to TransfermarktPlayer format with club-specific stats
  const players: TransfermarktPlayer[] = Array.from(playerMap.values())
    .filter(p => p.clubStatsMap.size > 0) // Only include players with club stats
    .map(p => {
      const clubStats: ClubStats[] = Array.from(p.clubStatsMap.entries()).map(([club, stats]) => ({
        club,
        goals: stats.goals,
        appearances: stats.appearances,
      }));
      
      return {
        id: `timhoare-${p.id}`,
        name: p.name,
        clubStats,
        nationality: p.nationality,
      };
    });
  
  console.log(`[TimHoare] Processed ${players.length} players from 1992-2020 data`);
  
  // Calculate stats for logging
  const totalGoals = players.reduce((sum, p) => sum + p.clubStats.reduce((s, cs) => s + cs.goals, 0), 0);
  const totalApps = players.reduce((sum, p) => sum + p.clubStats.reduce((s, cs) => s + cs.appearances, 0), 0);
  const playersWithGoals = players.filter(p => p.clubStats.some(cs => cs.goals > 0)).length;
  
  console.log(`[TimHoare] Sample stats:`, {
    totalPlayers: players.length,
    withGoals: playersWithGoals,
    avgGoals: (totalGoals / players.length).toFixed(2),
    avgAppearances: (totalApps / players.length).toFixed(2),
  });
  
  return players;
}

// For debugging: export top scorers
export async function getTopScorersTimHoare(limit = 20): Promise<TransfermarktPlayer[]> {
  const players = await fetchTimHoareHistoricalPlayers();
  return players
    .sort((a, b) => {
      const aGoals = a.clubStats.reduce((sum, cs) => sum + cs.goals, 0);
      const bGoals = b.clubStats.reduce((sum, cs) => sum + cs.goals, 0);
      return bGoals - aGoals;
    })
    .slice(0, limit);
}
