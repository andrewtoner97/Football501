import * as fs from 'fs';
import * as path from 'path';
import { TransfermarktPlayer } from './transfermarkt-api-client';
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
  appearances: number;
  goals: number;
  clubs: Set<string>;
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
  
  // Parse events.csv for goals
  console.log('[TimHoare] Parsing events.csv...');
  const eventRows = parseCSV<EventRow>(EVENTS_CSV);
  console.log(`[TimHoare] Found ${eventRows.length} event entries`);
  
  // Build player data map
  const playerMap = new Map<string, PlayerData>();
  const matchAppearances = new Map<string, Set<string>>(); // player_id -> Set<match_id>
  
  // Process team sheets for appearances and metadata
  for (const row of teamRows) {
    if (!row.player_id || !row.player_name || row.type !== 'starting11') continue;
    
    const playerId = row.player_id;
    const matchId = row.match_id;
    
    // Track appearances (only starting11 count as appearances)
    if (!matchAppearances.has(playerId)) {
      matchAppearances.set(playerId, new Set());
    }
    matchAppearances.get(playerId)!.add(matchId);
    
    // Create or update player entry
    if (!playerMap.has(playerId)) {
      playerMap.set(playerId, {
        id: playerId,
        name: row.player_name,
        nationality: row.nationality || 'Unknown',
        appearances: 0,
        goals: 0,
        clubs: new Set(),
      });
    }
    
    // Add club from team_id
    const teamName = teamMapping.get(row.team_id);
    if (teamName) {
      playerMap.get(playerId)!.clubs.add(teamName);
    }
  }
  
  // Calculate appearance counts
  matchAppearances.forEach((matchIds, playerId) => {
    const player = playerMap.get(playerId);
    if (player) {
      player.appearances = matchIds.size;
    }
  });
  
  // Process events for goals
  const goalCounts = new Map<string, number>();
  for (const row of eventRows) {
    if (row.event_type === 'Goal' && row.player_id && row.player_id !== 'NA') {
      goalCounts.set(row.player_id, (goalCounts.get(row.player_id) || 0) + 1);
    }
  }
  
  // Apply goal counts to players
  goalCounts.forEach((count, playerId) => {
    const player = playerMap.get(playerId);
    if (player) {
      player.goals = count;
    }
  });
  
  // Convert to TransfermarktPlayer format
  const players: TransfermarktPlayer[] = Array.from(playerMap.values())
    .filter(p => p.appearances > 0) // Only include players with appearances
    .map(p => ({
      id: `timhoare-${p.id}`,
      name: p.name,
      goals: p.goals,
      appearances: p.appearances,
      nationality: p.nationality,
      clubs: Array.from(p.clubs).sort(),
    }));
  
  console.log(`[TimHoare] Processed ${players.length} players from 1992-2020 data`);
  console.log(`[TimHoare] Sample stats:`, {
    totalPlayers: players.length,
    withGoals: players.filter(p => p.goals > 0).length,
    avgGoals: (players.reduce((sum, p) => sum + p.goals, 0) / players.length).toFixed(2),
    avgAppearances: (players.reduce((sum, p) => sum + p.appearances, 0) / players.length).toFixed(2),
  });
  
  return players;
}

// For debugging: export top scorers
export async function getTopScorersTimHoare(limit = 20): Promise<TransfermarktPlayer[]> {
  const players = await fetchTimHoareHistoricalPlayers();
  return players
    .sort((a, b) => b.goals - a.goals)
    .slice(0, limit);
}
