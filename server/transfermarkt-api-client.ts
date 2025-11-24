import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const FPL_API_BASE = 'https://fantasy.premierleague.com/api';

// FPL Region code to nationality mapping (derived from API player data)
const FPL_REGION_TO_NATIONALITY: Record<number, string> = {
  2: 'Albania',
  3: 'Algeria',
  6: 'Angola',
  10: 'Argentina',
  13: 'Australia',
  14: 'Austria',
  21: 'Belgium',
  30: 'Brazil',
  34: 'Burkina Faso',
  35: 'Cameroon',
  38: 'Chile',
  39: 'China',
  48: 'Colombia',
  50: 'Costa Rica',
  54: 'Croatia',
  57: 'Czech Republic',
  58: 'Denmark',
  62: 'Ecuador',
  63: 'Egypt',
  67: 'England',
  73: 'France',
  78: 'Gabon',
  79: 'Gambia',
  80: 'Georgia',
  81: 'Germany',
  83: 'Ghana',
  90: 'Greece',
  92: 'Guinea',
  97: 'Iceland',
  98: 'India',
  99: 'Indonesia',
  104: 'Republic of Ireland',
  105: 'Israel',
  106: 'Italy',
  107: 'Ivory Coast',
  108: 'Jamaica',
  114: 'Japan',
  132: 'Mali',
  139: 'Mexico',
  145: 'Morocco',
  146: 'Netherlands',
  152: 'Netherlands',
  154: 'New Zealand',
  157: 'Nigeria',
  161: 'Norway',
  168: 'Paraguay',
  169: 'Peru',
  172: 'Poland',
  173: 'Portugal',
  200: 'Spain',
  241: 'England',
  243: 'Scotland',
  244: 'Wales',
  // Additional common codes can be added as discovered
};

// Handle cache file path for both root and server/ cwd
const getCacheFilePath = (): string => {
  const rootPath = path.join(process.cwd(), 'server', 'pl-players-cache.json');
  const serverPath = path.join(process.cwd(), 'pl-players-cache.json');
  
  // If running from server/, use current dir; otherwise use server/ subdir
  if (fs.existsSync(path.join(process.cwd(), 'transfermarkt-api-client.ts'))) {
    return serverPath;
  }
  return rootPath;
};

const CACHE_FILE = getCacheFilePath();

export interface ClubStats {
  club: string;
  goals: number;
  appearances: number;
}

export interface TransfermarktPlayer {
  id: string;
  name: string;
  clubStats: ClubStats[];
  nationality: string;
}

// Helper functions for club-specific stats
export function getTotalGoals(player: TransfermarktPlayer): number {
  return player.clubStats.reduce((sum, cs) => sum + cs.goals, 0);
}

export function getTotalAppearances(player: TransfermarktPlayer): number {
  return player.clubStats.reduce((sum, cs) => sum + cs.appearances, 0);
}

export function getClubGoals(player: TransfermarktPlayer, club: string): number {
  const normalizedClub = normalizeTeamNameUtil(club);
  const clubStat = player.clubStats.find(cs => normalizeTeamNameUtil(cs.club) === normalizedClub);
  return clubStat?.goals || 0;
}

export function getClubAppearances(player: TransfermarktPlayer, club: string): number {
  const normalizedClub = normalizeTeamNameUtil(club);
  const clubStat = player.clubStats.find(cs => normalizeTeamNameUtil(cs.club) === normalizedClub);
  return clubStat?.appearances || 0;
}

export function getClubs(player: TransfermarktPlayer): string[] {
  return player.clubStats.map(cs => cs.club);
}

// Data source imports
import { fallbackPlayers } from './football-data-historical';
import { fetchAllHistoricalPlayers, FPLHistoricalPlayer } from './fpl-historical-fetcher';
import { fetchTimHoareHistoricalPlayers } from './timhoare-historical-fetcher';
import { normalizeTeamName as normalizeTeamNameUtil } from './club-normalization';
import { statCorrections } from './stat-corrections';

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

// Normalize name for deduplication (removes accents/diacritics)
function normalizeName(name: string): string {
  // Normalize to NFD (decomposed form), remove diacritical marks, lowercase, trim
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritical marks (é→e, ü→u, etc.)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, ''); // Remove remaining non-word chars
}

// Check if name has accented characters (prefer for display)
function hasAccents(name: string): boolean {
  return name.normalize('NFD') !== name.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Helper: Merge club stats from two players, adding stats for same clubs
function mergeClubStats(existingStats: ClubStats[], incomingStats: ClubStats[]): ClubStats[] {
  const clubStatsMap = new Map<string, ClubStats>();
  
  // Add existing stats to map
  existingStats.forEach(cs => {
    const normalizedClub = normalizeTeamNameUtil(cs.club);
    clubStatsMap.set(normalizedClub, { ...cs });
  });
  
  // Merge or add incoming stats
  incomingStats.forEach(cs => {
    const normalizedClub = normalizeTeamNameUtil(cs.club);
    if (clubStatsMap.has(normalizedClub)) {
      // Same club: ADD stats together
      const existing = clubStatsMap.get(normalizedClub)!;
      existing.goals += cs.goals;
      existing.appearances += cs.appearances;
    } else {
      // New club: Add new entry
      clubStatsMap.set(normalizedClub, { ...cs });
    }
  });
  
  return Array.from(clubStatsMap.values());
}

// Helper: Convert flat stats to clubStats structure
function createClubStatsFromFlat(goals: number, appearances: number, clubs: string[]): ClubStats[] {
  if (clubs.length === 0) {
    return [];
  }
  
  if (clubs.length === 1) {
    // Single club: all stats go to that club
    return [{
      club: clubs[0],
      goals,
      appearances
    }];
  }
  
  // Multiple clubs: distribute stats evenly (best guess without club-specific data)
  const goalsPerClub = Math.floor(goals / clubs.length);
  const appsPerClub = Math.floor(appearances / clubs.length);
  const remainingGoals = goals % clubs.length;
  const remainingApps = appearances % clubs.length;
  
  return clubs.map((club, i) => ({
    club,
    goals: goalsPerClub + (i < remainingGoals ? 1 : 0),
    appearances: appsPerClub + (i < remainingApps ? 1 : 0)
  }));
}

// Use comprehensive club normalization
function normalizeTeamName(teamName: string): string {
  return normalizeTeamNameUtil(teamName);
}

export async function fetchAllPremierLeaguePlayers(): Promise<TransfermarktPlayer[]> {
  console.log('[Player Database] Starting comprehensive Premier League player fetch (4 data sources)...');
  
  const playerMap = new Map<string, TransfermarktPlayer>();
  
  // Step 1: Load TimHoare historical data (1992-2020) - AUTHORITATIVE SOURCE
  try {
    console.log('[Player Database] Fetching TimHoare historical archive (1992-2020)...');
    const timhoarePlayers = await fetchTimHoareHistoricalPlayers();
    console.log(`[Player Database] Found ${timhoarePlayers.length} players from TimHoare archive`);
    
    timhoarePlayers.forEach(p => {
      const normalizedKey = normalizeName(p.name);
      playerMap.set(normalizedKey, {
        id: p.id,
        name: p.name,
        clubStats: p.clubStats,
        nationality: p.nationality,
      });
    });
    
    console.log(`[Player Database] Loaded ${playerMap.size} players from TimHoare (1992-2020)`);
  } catch (error) {
    console.log(`[Player Database] TimHoare fetch failed (continuing without):`, (error as any).message || error);
  }
  
  // Step 2: Load curated historical players (supplement with legends/detailed club data)
  // IMPORTANT: Curated players have flat totals, not per-club breakdowns
  // NEVER overwrite TimHoare club-specific data with synthetic evenly-split data
  console.log(`[Player Database] Loading ${fallbackPlayers.length} curated historical players...`);
  let curatedMergedCount = 0;
  let curatedNewCount = 0;
  
  fallbackPlayers.forEach(p => {
    const normalizedKey = normalizeName(p.name);
    
    if (playerMap.has(normalizedKey)) {
      // Player already exists in TimHoare data (which has accurate club-specific stats)
      // Only update the name if curated has accents (preserve player identity)
      // DO NOT overwrite clubStats - TimHoare data is authoritative for club breakdowns
      const existing = playerMap.get(normalizedKey)!;
      
      const merged: TransfermarktPlayer = {
        ...existing,
        name: hasAccents(p.name) ? p.name : existing.name,
        // Keep existing clubStats from TimHoare - it's more accurate than flat totals
      };
      
      playerMap.set(normalizedKey, merged);
      curatedMergedCount++;
    } else {
      // New player from curated data (pre-1992 or missing from TimHoare)
      // For these players only, split stats evenly across clubs as a best guess
      const clubStats = createClubStatsFromFlat(p.goals, p.appearances, p.clubs);
      
      playerMap.set(normalizedKey, {
        id: `hist-${normalizedKey}`,
        name: p.name,
        clubStats,
        nationality: p.nationality,
      });
      curatedNewCount++;
    }
  });
  
  console.log(`[Player Database] Merged ${curatedMergedCount} curated players, added ${curatedNewCount} new legends`);
  console.log(`[Player Database] Total after curated merge: ${playerMap.size} players`);
  
  // Step 3: Load FPL historical archive (2021-2025 only, no overlap with TimHoare)
  try {
    console.log('[Player Database] Fetching FPL historical archive (2021-2025)...');
    const fplHistoricalPlayers = await fetchAllHistoricalPlayers();
    console.log(`[Player Database] Found ${fplHistoricalPlayers.length} players from FPL archive (2021-2025)`);
    
    let mergedCount = 0;
    let newCount = 0;
    
    fplHistoricalPlayers.forEach(p => {
      const normalizedKey = normalizeName(p.name);
      
      if (playerMap.has(normalizedKey)) {
        // Player exists in TimHoare or curated data
        // ADD recent season stats (2021-2025) to their career totals
        const existing = playerMap.get(normalizedKey)!;
        
        // Prefer accented name for display
        if (hasAccents(p.name) && !hasAccents(existing.name)) {
          existing.name = p.name;
        }
        
        // FPL data already has clubStats, just need to normalize team names
        const incomingClubStats = p.clubStats.map(cs => ({
          club: normalizeTeamName(cs.club),
          goals: cs.goals,
          appearances: cs.appearances
        }));
        
        // Merge club stats (ADD stats for same clubs, create new entries for new clubs)
        existing.clubStats = mergeClubStats(existing.clubStats, incomingClubStats);
        
        mergedCount++;
      } else {
        // New player from FPL archive (only played 2021-2025)
        const clubStats = p.clubStats.map(cs => ({
          club: normalizeTeamName(cs.club),
          goals: cs.goals,
          appearances: cs.appearances
        }));
        
        playerMap.set(normalizedKey, {
          id: `fpl-${normalizedKey}`,
          name: p.name,
          clubStats,
          nationality: p.nationality,
        });
        newCount++;
      }
    });
    
    console.log(`[Player Database] Added 2021-2025 stats to ${mergedCount} existing players`);
    console.log(`[Player Database] Added ${newCount} new recent players (2021-2025 only)`);
  } catch (error) {
    console.log(`[Player Database] FPL archive fetch failed (continuing):`, (error as any).message || error);
  }
  
  console.log(`[Player Database] Total after FPL archive merge: ${playerMap.size} players`);
  
  // Step 4: Fetch current season (2024-25) data from live FPL API
  try {
    console.log('[Player Database] Fetching current season players from live FPL API (2024-25)...');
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
        const rawTeamName = teamMap.get(player.team) || 'Unknown';
        const teamName = normalizeTeamName(rawTeamName);
        
        // Extract nationality from region code
        const regionCode = player.region;
        const nationality = (regionCode && FPL_REGION_TO_NATIONALITY[regionCode]) || 'Unknown';
        
        const currentSeasonGoals = player.goals_scored || 0;
        const currentSeasonApps = player.starts || player.minutes > 0 ? Math.ceil(player.minutes / 90) : 0;
        
        if (playerMap.has(normalizedKey)) {
          // Player exists in historical data
          // Current season (2024-25) stats should already be in FPL archive
          // Just update club if they transferred mid-season
          const existing = playerMap.get(normalizedKey)!;
          
          // Prefer accented name for display
          if (hasAccents(fullName) && !hasAccents(existing.name)) {
            existing.name = fullName;
          }
          
          // Update nationality if we have it and existing is Unknown
          if (nationality !== 'Unknown' && existing.nationality === 'Unknown') {
            existing.nationality = nationality;
          }
          
          // Check if player has this club in their clubStats
          const clubs = getClubs(existing);
          const hasClub = clubs.some(c => normalizeTeamName(c) === teamName);
          
          // Add new club if needed (transfers)
          if (!hasClub && teamName !== 'Unknown') {
            existing.clubStats.push({
              club: teamName,
              goals: 0,
              appearances: 0
            });
          }
          
          // NOTE: Not adding stats here since FPL archive (2024-25) already includes current season
          // Live API is only used for latest club updates, not stat updates
          updatedCount++;
        } else {
          // New player not in historical data or archive
          const clubStats: ClubStats[] = teamName !== 'Unknown' ? [{
            club: teamName,
            goals: currentSeasonGoals,
            appearances: currentSeasonApps
          }] : [];
          
          playerMap.set(normalizedKey, {
            id: player.id.toString(),
            name: fullName,
            clubStats,
            nationality,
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
  
  // Step 5: Apply stat corrections for players with incomplete TimHoare data
  console.log('[Player Database] Applying stat corrections for players with data gaps...');
  let correctionsApplied = 0;
  
  statCorrections.forEach(correction => {
    const normalizedKey = normalizeName(correction.name);
    
    if (playerMap.has(normalizedKey)) {
      const existing = playerMap.get(normalizedKey)!;
      
      // Replace with authoritative stats from corrections file
      existing.clubStats = correction.clubStats.map(cs => ({
        club: normalizeTeamName(cs.club),
        goals: cs.goals,
        appearances: cs.appearances
      }));
      
      // Update nationality if provided
      if (correction.nationality && correction.nationality !== 'Unknown') {
        existing.nationality = correction.nationality;
      }
      
      correctionsApplied++;
      console.log(`[Player Database] ✓ Corrected ${correction.name}: ${correction.reason}`);
    } else {
      console.log(`[Player Database] ⚠ Correction target not found: ${correction.name}`);
    }
  });
  
  console.log(`[Player Database] Applied ${correctionsApplied} stat corrections`);
  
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
          .then(async (players) => {
            if (players.length > 0) {
              cachedPlayers = players;
              console.log(`[Player Database] Background refresh complete: ${players.length} players`);
              
              // Clear question filter cache so whitelists recompute with fresh data
              try {
                const { clearQuestionFilterCache } = await import('./football-data.js');
                clearQuestionFilterCache();
              } catch (err) {
                console.warn('[Player Database] Could not clear question filter cache:', err);
              }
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
    } else {
      // Clear question filter cache so whitelists compute with fresh data
      try {
        const { clearQuestionFilterCache } = await import('./football-data.js');
        clearQuestionFilterCache();
      } catch (err) {
        console.warn('[Player Database] Could not clear question filter cache:', err);
      }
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
  const normalized = normalizeName(query);
  if (normalized.length < 1) return [];
  
  return cachedPlayers
    .filter(p => normalizeName(p.name).includes(normalized))
    .slice(0, 15);
}

export function findPlayerByName(name: string): TransfermarktPlayer | undefined {
  const normalized = normalizeName(name);
  return cachedPlayers.find(p => normalizeName(p.name) === normalized);
}
