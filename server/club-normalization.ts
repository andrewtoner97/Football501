// Comprehensive club name normalization for all Premier League teams (1992-2025)
// Handles abbreviations, FPL names, historical names, and common variations

export const CLUB_NORMALIZATION_MAP: Record<string, string> = {
  // Current teams (2024-25)
  'Arsenal': 'Arsenal',
  'Aston Villa': 'Aston Villa',
  'Bournemouth': 'Bournemouth',
  'AFC Bournemouth': 'Bournemouth',
  'Brentford': 'Brentford',
  'Brighton': 'Brighton and Hove Albion',
  'Brighton & Hove Albion': 'Brighton and Hove Albion',
  'Brighton and Hove Albion': 'Brighton and Hove Albion',
  'Chelsea': 'Chelsea',
  'Crystal Palace': 'Crystal Palace',
  'Everton': 'Everton',
  'Fulham': 'Fulham',
  'Ipswich': 'Ipswich Town',
  'Ipswich Town': 'Ipswich Town',
  'Leicester': 'Leicester City',
  'Leicester City': 'Leicester City',
  'Liverpool': 'Liverpool',
  'Man City': 'Manchester City',
  'Manchester City': 'Manchester City',
  'Man Utd': 'Manchester United',
  'Man United': 'Manchester United',
  'Manchester Utd': 'Manchester United',
  'Manchester United': 'Manchester United',
  'Newcastle': 'Newcastle United',
  'Newcastle United': 'Newcastle United',
  'Nott\'m Forest': 'Nottingham Forest',
  'Nottingham Forest': 'Nottingham Forest',
  'Southampton': 'Southampton',
  'Spurs': 'Tottenham Hotspur',
  'Tottenham': 'Tottenham Hotspur',
  'Tottenham Hotspur': 'Tottenham Hotspur',
  'West Ham': 'West Ham United',
  'West Ham United': 'West Ham United',
  'Wolves': 'Wolverhampton Wanderers',
  'Wolverhampton': 'Wolverhampton Wanderers',
  'Wolverhampton Wanderers': 'Wolverhampton Wanderers',
  
  // Recently promoted/relegated teams
  'Burnley': 'Burnley',
  'Luton': 'Luton Town',
  'Luton Town': 'Luton Town',
  'Sheffield Utd': 'Sheffield United',
  'Sheffield United': 'Sheffield United',
  'Leeds': 'Leeds United',
  'Leeds United': 'Leeds United',
  'Norwich': 'Norwich City',
  'Norwich City': 'Norwich City',
  'Watford': 'Watford',
  'Huddersfield': 'Huddersfield Town',
  'Huddersfield Town': 'Huddersfield Town',
  'Swansea': 'Swansea City',
  'Swansea City': 'Swansea City',
  'Stoke': 'Stoke City',
  'Stoke City': 'Stoke City',
  'West Brom': 'West Bromwich Albion',
  'West Bromwich Albion': 'West Bromwich Albion',
  'Cardiff': 'Cardiff City',
  'Cardiff City': 'Cardiff City',
  'Hull': 'Hull City',
  'Hull City': 'Hull City',
  
  // Historical teams (1992-2010s)
  'Middlesbrough': 'Middlesbrough',
  'Portsmouth': 'Portsmouth',
  'Sunderland': 'Sunderland',
  'Wigan': 'Wigan Athletic',
  'Wigan Athletic': 'Wigan Athletic',
  'Bolton': 'Bolton Wanderers',
  'Bolton Wanderers': 'Bolton Wanderers',
  'Blackburn': 'Blackburn Rovers',
  'Blackburn Rovers': 'Blackburn Rovers',
  'Reading': 'Reading',
  'QPR': 'Queens Park Rangers',
  'Queens Park Rangers': 'Queens Park Rangers',
  'Birmingham': 'Birmingham City',
  'Birmingham City': 'Birmingham City',
  'Derby': 'Derby County',
  'Derby County': 'Derby County',
  'Charlton': 'Charlton Athletic',
  'Charlton Athletic': 'Charlton Athletic',
  
  // 1990s-2000s teams
  'Coventry': 'Coventry City',
  'Coventry City': 'Coventry City',
  'Sheffield Wed': 'Sheffield Wednesday',
  'Sheffield Wednesday': 'Sheffield Wednesday',
  'Wimbledon': 'Wimbledon',
  'Oldham': 'Oldham Athletic',
  'Oldham Athletic': 'Oldham Athletic',
  'Swindon': 'Swindon Town',
  'Swindon Town': 'Swindon Town',
  'Barnsley': 'Barnsley',
  'Bradford': 'Bradford City',
  'Bradford City': 'Bradford City',
  'Blackpool': 'Blackpool',
};

// Normalize team name to canonical form
export function normalizeTeamName(teamName: string): string {
  const trimmed = teamName.trim();
  return CLUB_NORMALIZATION_MAP[trimmed] || trimmed;
}

// Get all unique canonical team names (for filtering, stats)
export function getAllCanonicalTeamNames(): string[] {
  const uniqueTeams = new Set(Object.values(CLUB_NORMALIZATION_MAP));
  return Array.from(uniqueTeams).sort();
}

// Check if a team name is valid (exists in our mapping)
export function isValidTeamName(teamName: string): boolean {
  const canonical = normalizeTeamName(teamName);
  return Object.values(CLUB_NORMALIZATION_MAP).includes(canonical);
}
