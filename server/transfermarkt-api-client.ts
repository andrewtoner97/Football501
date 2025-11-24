import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const FPL_API_BASE = 'https://fantasy.premierleague.com/api';
const CACHE_FILE = path.join(process.cwd(), 'server', 'pl-players-cache.json');

export interface TransfermarktPlayer {
  id: string;
  name: string;
  goals: number;
  appearances: number;
  nationality: string;
  clubs: string[];
}

// Historical players with comprehensive club data
// This data is used as the base layer, then enriched with live FPL stats
import { fallbackPlayers } from './football-data-historical';

interface APIPlayerSearchResult {
  id: string;
  name: string;
  position?: string;
  club?: {
    name: string;
  };
  country?: {
    name: string;
  };
}

interface APIPlayerStats {
  stats: Array<{
    competition_name: string;
    season_id: string;
    appearances: number;
    goals: number;
  }>;
}

interface APIClub {
  id: string;
  name: string;
}

interface APIClubPlayer {
  id: string;
  name: string;
  nationality?: string;
}

let cachedPlayers: TransfermarktPlayer[] = [];
let isInitialized = false;

// Rate limiting to avoid overwhelming the API
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function searchCompetition(name: string): Promise<any> {
  try {
    const response = await axios.get(`${API_BASE}/competitions/search/${encodeURIComponent(name)}`);
    return response.data;
  } catch (error) {
    console.error('[Transfermarkt API] Competition search failed:', error);
    return null;
  }
}

export async function getCompetitionClubs(competitionId: string): Promise<APIClub[]> {
  try {
    const response = await axios.get(`${API_BASE}/competitions/${competitionId}/clubs`);
    return response.data.clubs || [];
  } catch (error) {
    console.error(`[Transfermarkt API] Failed to get clubs for competition ${competitionId}:`, error);
    return [];
  }
}

export async function getClubPlayers(clubId: string): Promise<APIClubPlayer[]> {
  try {
    const response = await axios.get(`${API_BASE}/clubs/${clubId}/players`);
    return response.data.players || [];
  } catch (error) {
    console.error(`[Transfermarkt API] Failed to get players for club ${clubId}:`, error);
    return [];
  }
}

export async function getPlayerStats(playerId: string): Promise<APIPlayerStats | null> {
  try {
    const response = await axios.get(`${API_BASE}/players/${playerId}/stats`);
    return response.data;
  } catch (error) {
    console.error(`[Transfermarkt API] Failed to get stats for player ${playerId}:`, error);
    return null;
  }
}

// Normalize name for deduplication
function normalizeName(name: string): string {
  return name.toLowerCase().trim().replace(/[^\w\s]/g, '');
}

export async function fetchAllPremierLeaguePlayers(): Promise<TransfermarktPlayer[]> {
  console.log('[Player Database] Starting comprehensive Premier League player fetch...');
  
  // Step 1: Load historical players with club data
  console.log(`[Player Database] Loading ${fallbackPlayers.length} historical players...`);
  const playerMap = new Map<string, TransfermarktPlayer>();
  
  fallbackPlayers.forEach(p => {
    const normalizedKey = normalizeName(p.name);
    playerMap.set(normalizedKey, {
      id: `hist-${normalizedKey}`,
      name: p.name,
      goals: p.goals,
      appearances: p.appearances,
      nationality: p.nationality,
      clubs: p.clubs, // Preserve historical club data
    });
  });
  
  console.log(`[Player Database] Loaded ${playerMap.size} historical players with club data`);
  
  // Step 2: Fetch current season data from FPL API
  try {
    console.log('[Player Database] Fetching current season players from FPL API...');
    const response = await axios.get(`${FPL_API_BASE}/bootstrap-static/`, {
      timeout: 10000,
    });
    
    if (response.data && response.data.elements) {
      const fplPlayers = response.data.elements;
      const fplTeams = response.data.teams || [];
      
      // Create team ID to name mapping
      const teamMap = new Map<number, string>();
      fplTeams.forEach((team: any) => {
        teamMap.set(team.id, team.name);
      });
      
      console.log(`[Player Database] Found ${fplPlayers.length} current season players from FPL`);
      
      // Merge FPL players (prefer live stats for current players)
      let updatedCount = 0;
      let newCount = 0;
      
      fplPlayers.forEach((player: any) => {
        const fullName = `${player.first_name} ${player.second_name}`;
        const normalizedKey = normalizeName(fullName);
        const teamName = teamMap.get(player.team) || 'Unknown';
        
        const currentSeasonGoals = player.goals_scored || 0;
        const currentSeasonApps = player.starts || player.minutes > 0 ? Math.ceil(player.minutes / 90) : 0;
        
        if (playerMap.has(normalizedKey)) {
          // Player exists historically - update with current season stats
          const existing = playerMap.get(normalizedKey)!;
          existing.goals += currentSeasonGoals;
          existing.appearances += currentSeasonApps;
          // Preserve historical clubs and add current team if not already present
          if (!existing.clubs.includes(teamName) && teamName !== 'Unknown') {
            existing.clubs.push(teamName);
          }
          updatedCount++;
        } else {
          // New player not in historical data
          playerMap.set(normalizedKey, {
            id: player.id.toString(),
            name: fullName,
            goals: currentSeasonGoals,
            appearances: currentSeasonApps,
            nationality: 'Unknown',
            clubs: [teamName],
          });
          newCount++;
        }
      });
      
      console.log(`[Player Database] Updated ${updatedCount} historical players with current season stats`);
      console.log(`[Player Database] Added ${newCount} new current season players`);
    }
  } catch (error) {
    console.log(`[Player Database] FPL API fetch failed (using historical data only):`, (error as any).message || error);
  }
  
  const allPlayers = Array.from(playerMap.values());
  console.log(`[Player Database] ✅ Total comprehensive database: ${allPlayers.length} Premier League players`);
  
  // Save to cache file
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(allPlayers, null, 2));
    console.log(`[Player Database] Saved player data to cache file`);
  } catch (error) {
    console.error('[Player Database] Failed to save cache file:', error);
  }
  
  return allPlayers;
}

export async function initializePlayerDatabase(): Promise<void> {
  if (isInitialized) {
    console.log('[Player Database] Already initialized');
    return;
  }
  
  console.log('[Player Database] Initializing comprehensive player database...');
  
  // Try to load from cache first
  try {
    if (fs.existsSync(CACHE_FILE)) {
      console.log('[Player Database] Loading from cache file...');
      const cacheData = fs.readFileSync(CACHE_FILE, 'utf-8');
      cachedPlayers = JSON.parse(cacheData);
      console.log(`[Player Database] Loaded ${cachedPlayers.length} players from cache`);
      isInitialized = true;
      
      // Optional: Refresh in background after initial load
      setTimeout(() => {
        console.log('[Player Database] Starting background refresh...');
        fetchAllPremierLeaguePlayers()
          .then(players => {
            if (players.length > 0) {
              cachedPlayers = players;
              console.log(`[Player Database] Background refresh complete: ${players.length} players`);
            }
          })
          .catch(err => console.error('[Player Database] Background refresh failed:', err));
      }, 60000); // Start refresh after 60 seconds
      
      return;
    }
  } catch (error) {
    console.log('[Player Database] Cache load failed, will fetch fresh data:', error);
  }
  
  // Fetch fresh data (historical + live)
  try {
    cachedPlayers = await fetchAllPremierLeaguePlayers();
    isInitialized = true;
    
    if (cachedPlayers.length === 0) {
      console.error('[Player Database] No players fetched! Using empty database.');
    }
  } catch (error) {
    console.error('[Player Database] Initialization failed:', error);
    cachedPlayers = [];
    isInitialized = true;
  }
}

export function getPlayers(): TransfermarktPlayer[] {
  return cachedPlayers;
}

export function searchPlayers(query: string): TransfermarktPlayer[] {
  const normalized = query.toLowerCase().trim();
  if (normalized.length < 1) return [];
  
  return cachedPlayers
    .filter(p => p.name.toLowerCase().includes(normalized))
    .slice(0, 15);
}

export function findPlayerByName(name: string): TransfermarktPlayer | undefined {
  const normalized = name.toLowerCase().trim();
  return cachedPlayers.find(p => p.name.toLowerCase() === normalized);
}
