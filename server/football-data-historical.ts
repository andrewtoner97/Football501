// Emergency Fallback Players (Pre-1992 Era Only)
// CRITICAL: This list should ONLY contain players not covered by TimHoare (1992-2020) or FPL (2021+)
// TimHoare + FPL provides comprehensive coverage (1992-present), so this fallback is rarely needed
// DO NOT include post-1992 players here - they have accurate club-specific data from authoritative sources

export interface LegacyFootballPlayer {
  name: string;
  goals: number;
  appearances: number;
  clubs: string[];
  nationality: string;
}

// EMPTY: All Premier League players since 1992 are covered by TimHoare/FPL data sources
// This fallback only serves as a safety net if authoritative data completely fails to load
// Premier League started in 1992, so no pre-1992 players exist
export const fallbackPlayers: LegacyFootballPlayer[] = [];
