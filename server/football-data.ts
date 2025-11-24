import { 
  getPlayers as getTransfermarktPlayers, 
  searchPlayers as tmSearchPlayers, 
  findPlayerByName as tmFindPlayerByName,
  TransfermarktPlayer,
  ClubStats,
  getTotalGoals,
  getTotalAppearances,
  getClubs
} from './transfermarkt-api-client';
import { normalizeTeamName } from './club-normalization';

// Legacy format for fallback players (only used if Transfermarkt API is unavailable)
interface LegacyFootballPlayer {
  name: string;
  goals: number;
  appearances: number;
  clubs: string[];
  nationality: string;
}

// Convert legacy flat format to TransfermarktPlayer with clubStats structure
function convertLegacyToTransfermarkt(legacy: LegacyFootballPlayer): TransfermarktPlayer {
  // Distribute stats evenly across clubs if multiple clubs
  const clubStats: ClubStats[] = legacy.clubs.length === 0 
    ? []
    : legacy.clubs.length === 1
    ? [{
        club: legacy.clubs[0],
        goals: legacy.goals,
        appearances: legacy.appearances
      }]
    : legacy.clubs.map((club, i) => {
        const goalsPerClub = Math.floor(legacy.goals / legacy.clubs.length);
        const appsPerClub = Math.floor(legacy.appearances / legacy.clubs.length);
        const remainingGoals = legacy.goals % legacy.clubs.length;
        const remainingApps = legacy.appearances % legacy.clubs.length;
        
        return {
          club,
          goals: goalsPerClub + (i < remainingGoals ? 1 : 0),
          appearances: appsPerClub + (i < remainingApps ? 1 : 0)
        };
      });
  
  return {
    id: `legacy-${legacy.name.toLowerCase().replace(/\s+/g, '-')}`,
    name: legacy.name,
    clubStats,
    nationality: legacy.nationality
  };
}

// Fallback players if Transfermarkt API is unavailable
const fallbackPlayers: LegacyFootballPlayer[] = [
  // Historic Greats (1990s-2000s)
  { name: "Alan Shearer", goals: 260, appearances: 441, clubs: ["Blackburn Rovers", "Newcastle United"], nationality: "England" },
  { name: "Wayne Rooney", goals: 208, appearances: 491, clubs: ["Everton", "Manchester United"], nationality: "England" },
  { name: "Harry Kane", goals: 213, appearances: 320, clubs: ["Tottenham Hotspur"], nationality: "England" },
  { name: "Andy Cole", goals: 187, appearances: 414, clubs: ["Newcastle United", "Manchester United", "Blackburn Rovers", "Fulham", "Manchester City", "Portsmouth", "Sunderland"], nationality: "England" },
  { name: "Sergio Aguero", goals: 184, appearances: 275, clubs: ["Manchester City"], nationality: "Argentina" },
  { name: "Frank Lampard", goals: 177, appearances: 609, clubs: ["West Ham United", "Chelsea", "Manchester City"], nationality: "England" },
  { name: "Thierry Henry", goals: 175, appearances: 258, clubs: ["Arsenal"], nationality: "France" },
  { name: "Robbie Fowler", goals: 163, appearances: 379, clubs: ["Liverpool", "Leeds United", "Manchester City", "Blackburn Rovers"], nationality: "England" },
  { name: "Jermain Defoe", goals: 162, appearances: 496, clubs: ["West Ham United", "Tottenham Hotspur", "Portsmouth", "Sunderland", "Bournemouth"], nationality: "England" },
  { name: "Michael Owen", goals: 150, appearances: 326, clubs: ["Liverpool", "Newcastle United", "Manchester United", "Stoke City"], nationality: "England" },
  { name: "Olivier Giroud", goals: 73, appearances: 251, clubs: ["Arsenal", "Chelsea"], nationality: "France" },
  { name: "Les Ferdinand", goals: 149, appearances: 351, clubs: ["Queens Park Rangers", "Newcastle United", "Tottenham Hotspur", "West Ham United", "Leicester City", "Bolton Wanderers"], nationality: "England" },
  { name: "Teddy Sheringham", goals: 146, appearances: 418, clubs: ["Nottingham Forest", "Tottenham Hotspur", "Manchester United", "Portsmouth", "West Ham United"], nationality: "England" },
  { name: "Robin van Persie", goals: 144, appearances: 280, clubs: ["Arsenal", "Manchester United"], nationality: "Netherlands" },
  { name: "Jamie Vardy", goals: 142, appearances: 349, clubs: ["Leicester City"], nationality: "England" },
  { name: "Jimmy Floyd Hasselbaink", goals: 127, appearances: 288, clubs: ["Leeds United", "Chelsea", "Middlesbrough", "Charlton Athletic"], nationality: "Netherlands" },
  { name: "Robbie Keane", goals: 126, appearances: 349, clubs: ["Coventry City", "Leeds United", "Tottenham Hotspur", "Liverpool", "West Ham United", "Aston Villa"], nationality: "Ireland" },
  { name: "Nicolas Anelka", goals: 125, appearances: 364, clubs: ["Arsenal", "Liverpool", "Manchester City", "Bolton Wanderers", "Chelsea", "West Bromwich Albion"], nationality: "France" },
  { name: "Dwight Yorke", goals: 123, appearances: 375, clubs: ["Aston Villa", "Manchester United", "Blackburn Rovers", "Birmingham City", "Sunderland"], nationality: "Trinidad and Tobago" },
  { name: "Steven Gerrard", goals: 120, appearances: 504, clubs: ["Liverpool"], nationality: "England" },
  { name: "Romelu Lukaku", goals: 121, appearances: 278, clubs: ["Chelsea", "West Bromwich Albion", "Everton", "Manchester United"], nationality: "Belgium" },
  { name: "Mohamed Salah", goals: 164, appearances: 269, clubs: ["Chelsea", "Liverpool"], nationality: "Egypt" },
  { name: "Didier Drogba", goals: 104, appearances: 254, clubs: ["Chelsea"], nationality: "Ivory Coast" },
  { name: "Raheem Sterling", goals: 123, appearances: 379, clubs: ["Liverpool", "Manchester City", "Chelsea"], nationality: "England" },
  { name: "Ryan Giggs", goals: 109, appearances: 632, clubs: ["Manchester United"], nationality: "Wales" },
  { name: "Paul Scholes", goals: 107, appearances: 499, clubs: ["Manchester United"], nationality: "England" },
  { name: "David Silva", goals: 77, appearances: 309, clubs: ["Manchester City"], nationality: "Spain" },
  { name: "Eden Hazard", goals: 85, appearances: 245, clubs: ["Chelsea"], nationality: "Belgium" },
  { name: "Yaya Toure", goals: 59, appearances: 316, clubs: ["Manchester City"], nationality: "Ivory Coast" },
  { name: "Kevin De Bruyne", goals: 72, appearances: 267, clubs: ["Chelsea", "Manchester City"], nationality: "Belgium" },
  { name: "Sadio Mane", goals: 111, appearances: 269, clubs: ["Southampton", "Liverpool"], nationality: "Senegal" },
  { name: "Heung-Min Son", goals: 121, appearances: 314, clubs: ["Tottenham Hotspur"], nationality: "South Korea" },
  { name: "Erling Haaland", goals: 75, appearances: 77, clubs: ["Manchester City"], nationality: "Norway" },
  { name: "Dennis Bergkamp", goals: 87, appearances: 315, clubs: ["Arsenal"], nationality: "Netherlands" },
  { name: "Cristiano Ronaldo", goals: 103, appearances: 236, clubs: ["Manchester United"], nationality: "Portugal" },
  { name: "Eric Cantona", goals: 64, appearances: 156, clubs: ["Leeds United", "Manchester United"], nationality: "France" },

  // Defenders & Midfielders
  { name: "Gareth Barry", goals: 53, appearances: 653, clubs: ["Aston Villa", "Manchester City", "Everton", "West Bromwich Albion"], nationality: "England" },
  { name: "James Milner", goals: 60, appearances: 637, clubs: ["Leeds United", "Newcastle United", "Aston Villa", "Manchester City", "Liverpool"], nationality: "England" },
  { name: "Jamie Carragher", goals: 5, appearances: 508, clubs: ["Liverpool"], nationality: "England" },
  { name: "John Terry", goals: 41, appearances: 492, clubs: ["Chelsea"], nationality: "England" },
  { name: "Rio Ferdinand", goals: 8, appearances: 504, clubs: ["West Ham United", "Leeds United", "Manchester United", "Queens Park Rangers"], nationality: "England" },
  { name: "Patrick Vieira", goals: 33, appearances: 307, clubs: ["Arsenal", "Manchester City"], nationality: "France" },
  { name: "Roy Keane", goals: 33, appearances: 366, clubs: ["Nottingham Forest", "Manchester United"], nationality: "Ireland" },
  { name: "Ian Wright", goals: 113, appearances: 213, clubs: ["Arsenal", "West Ham United"], nationality: "England" },
  { name: "Dion Dublin", goals: 111, appearances: 312, clubs: ["Manchester United", "Coventry City", "Aston Villa"], nationality: "England" },
  { name: "Emile Heskey", goals: 110, appearances: 516, clubs: ["Leicester City", "Liverpool", "Birmingham City", "Wigan Athletic", "Aston Villa"], nationality: "England" },
  { name: "Peter Crouch", goals: 108, appearances: 468, clubs: ["Aston Villa", "Southampton", "Liverpool", "Portsmouth", "Tottenham Hotspur", "Stoke City"], nationality: "England" },
  { name: "Darren Bent", goals: 106, appearances: 276, clubs: ["Ipswich Town", "Charlton Athletic", "Tottenham Hotspur", "Sunderland", "Aston Villa", "Fulham"], nationality: "England" },
  { name: "Wilfried Zaha", goals: 70, appearances: 371, clubs: ["Crystal Palace"], nationality: "Ivory Coast" },
  { name: "Willian", goals: 48, appearances: 322, clubs: ["Chelsea", "Arsenal"], nationality: "Brazil" },
  { name: "Cesc Fabregas", goals: 39, appearances: 455, clubs: ["Arsenal", "Chelsea"], nationality: "Spain" },
  { name: "Santi Cazorla", goals: 29, appearances: 380, clubs: ["Arsenal", "Villarreal"], nationality: "Spain" },
  { name: "Jack Wilshere", goals: 10, appearances: 198, clubs: ["Arsenal"], nationality: "England" },
  { name: "Aaron Ramsey", goals: 64, appearances: 365, clubs: ["Arsenal", "Juventus", "Cardiff City"], nationality: "Wales" },
  { name: "Granit Xhaka", goals: 12, appearances: 318, clubs: ["Arsenal"], nationality: "Switzerland" },
  { name: "Thomas Partey", goals: 7, appearances: 108, clubs: ["Arsenal", "Atletico Madrid"], nationality: "Ghana" },
  { name: "Jesse Lingard", goals: 33, appearances: 232, clubs: ["Manchester United"], nationality: "England" },
  { name: "Paul Pogba", goals: 32, appearances: 226, clubs: ["Manchester United"], nationality: "France" },
  { name: "Scott McTominay", goals: 7, appearances: 186, clubs: ["Manchester United"], nationality: "Scotland" },
  { name: "Nemanja Matic", goals: 11, appearances: 304, clubs: ["Chelsea", "Manchester United"], nationality: "Serbia" },
  { name: "Jadon Sancho", goals: 16, appearances: 73, clubs: ["Borussia Dortmund", "Manchester United"], nationality: "England" },
  { name: "Thiago Alcantara", goals: 7, appearances: 131, clubs: ["Liverpool"], nationality: "Spain" },
  { name: "Fabinho", goals: 9, appearances: 239, clubs: ["Liverpool"], nationality: "Brazil" },
  { name: "Van Dijk", goals: 12, appearances: 266, clubs: ["Liverpool"], nationality: "Netherlands" },
  { name: "Kyle Walker", goals: 6, appearances: 502, clubs: ["Manchester City", "Sheffield United"], nationality: "England" },
  { name: "Joao Cancelo", goals: 8, appearances: 181, clubs: ["Manchester City", "Bayern Munich"], nationality: "Portugal" },
  { name: "Ruben Dias", goals: 5, appearances: 141, clubs: ["Manchester City"], nationality: "Portugal" },
  { name: "Emi Martinez", goals: 0, appearances: 292, clubs: ["Arsenal", "Aston Villa"], nationality: "Argentina" },
  { name: "Jordan Henderson", goals: 19, appearances: 510, clubs: ["Liverpool", "Sunderland"], nationality: "England" },

  // Modern Era & Current Stars
  { name: "Leandro Trossard", goals: 36, appearances: 115, clubs: ["Brighton and Hove Albion", "Arsenal"], nationality: "Belgium" },
  { name: "Bukayo Saka", goals: 47, appearances: 184, clubs: ["Arsenal"], nationality: "England" },
  { name: "Martin Odegaard", goals: 19, appearances: 102, clubs: ["Arsenal"], nationality: "Norway" },
  { name: "Antony", goals: 13, appearances: 63, clubs: ["Manchester United"], nationality: "Brazil" },
  { name: "Gabriel Jesus", goals: 60, appearances: 180, clubs: ["Arsenal", "Manchester City"], nationality: "Brazil" },
  { name: "Leroy Sane", goals: 39, appearances: 135, clubs: ["Manchester City", "Chelsea"], nationality: "Germany" },
  { name: "Michy Batshuayi", goals: 21, appearances: 73, clubs: ["Chelsea"], nationality: "Belgium" },
  { name: "Marouane Fellaini", goals: 11, appearances: 108, clubs: ["Everton", "Manchester United"], nationality: "Belgium" },
  { name: "Adnan Januzaj", goals: 6, appearances: 58, clubs: ["Manchester United"], nationality: "Belgium" },
  { name: "Youri Tielemans", goals: 19, appearances: 198, clubs: ["Leicester City"], nationality: "Belgium" },
  { name: "Moussa Sissoko", goals: 11, appearances: 240, clubs: ["Newcastle United", "Tottenham Hotspur"], nationality: "France" },
  { name: "Kalvin Phillips", goals: 1, appearances: 38, clubs: ["Leeds United", "Manchester City"], nationality: "England" },
  { name: "Julian Alvarez", goals: 28, appearances: 73, clubs: ["Manchester City"], nationality: "Argentina" },
  { name: "Phil Foden", goals: 68, appearances: 201, clubs: ["Manchester City"], nationality: "England" },
  { name: "Bruno Fernandes", goals: 55, appearances: 182, clubs: ["Manchester United"], nationality: "Portugal" },
  { name: "Mason Mount", goals: 25, appearances: 195, clubs: ["Chelsea", "Manchester United"], nationality: "England" },
  { name: "Declan Rice", goals: 5, appearances: 168, clubs: ["West Ham United", "Arsenal"], nationality: "England" },
  { name: "Reece James", goals: 6, appearances: 132, clubs: ["Chelsea"], nationality: "England" },
  { name: "Luke Shaw", goals: 2, appearances: 237, clubs: ["Southampton", "Manchester United"], nationality: "England" },
  { name: "Jorginho", goals: 10, appearances: 281, clubs: ["Chelsea", "Arsenal"], nationality: "Italy" },
  { name: "N'Golo Kante", goals: 8, appearances: 226, clubs: ["Chelsea"], nationality: "France" },
  { name: "Antonio Rudiger", goals: 8, appearances: 204, clubs: ["Chelsea", "Real Madrid"], nationality: "Germany" },
  { name: "Trent Alexander-Arnold", goals: 5, appearances: 247, clubs: ["Liverpool"], nationality: "England" },
  { name: "Joe Gomez", goals: 1, appearances: 138, clubs: ["Liverpool"], nationality: "England" },
  { name: "Ben White", goals: 2, appearances: 121, clubs: ["Arsenal", "Brighton and Hove Albion"], nationality: "England" },
  { name: "Lewis Dunk", goals: 7, appearances: 413, clubs: ["Brighton and Hove Albion"], nationality: "England" },
  { name: "Harry Maguire", goals: 5, appearances: 303, clubs: ["Manchester United", "Leicester City", "Sheffield United"], nationality: "England" },
  { name: "Lisandro Martinez", goals: 4, appearances: 76, clubs: ["Manchester United"], nationality: "Argentina" },
  { name: "Kurt Zouma", goals: 7, appearances: 278, clubs: ["Chelsea", "Everton", "West Ham United"], nationality: "France" },
  { name: "Conor Coady", goals: 1, appearances: 251, clubs: ["Wolverhampton Wanderers"], nationality: "England" },

  // Recent/Current Talents
  { name: "Dominic Solanke", goals: 43, appearances: 175, clubs: ["Bournemouth", "Liverpool", "Vitesse", "Chelsea"], nationality: "England" },
  { name: "Alexander Isak", goals: 27, appearances: 90, clubs: ["Newcastle United"], nationality: "Sweden" },
  { name: "Ollie Watkins", goals: 47, appearances: 147, clubs: ["Aston Villa", "Brentford"], nationality: "England" },
  { name: "Danny Ings", goals: 64, appearances: 286, clubs: ["Southampton", "Liverpool", "Aston Villa"], nationality: "England" },
  { name: "Callum Wilson", goals: 79, appearances: 261, clubs: ["Bournemouth", "Newcastle United", "Coventry City"], nationality: "England" },
  { name: "Raul Jimenez", goals: 37, appearances: 147, clubs: ["Wolverhampton Wanderers"], nationality: "Mexico" },
  { name: "Tanguy Ndombele", goals: 5, appearances: 85, clubs: ["Tottenham Hotspur", "Napoli"], nationality: "France" },
  { name: "Romain Saïss", goals: 1, appearances: 59, clubs: ["Angers", "Besiktas", "West Bromwich Albion"], nationality: "Morocco" },
  { name: "James Maddison", goals: 27, appearances: 134, clubs: ["Leicester City", "Tottenham Hotspur"], nationality: "England" },
  { name: "Vinícius Júnior", goals: 34, appearances: 117, clubs: ["Manchester City"], nationality: "Brazil" },

  // Additional PL Players (extended coverage)
  { name: "Diego Costa", goals: 59, appearances: 135, clubs: ["Chelsea"], nationality: "Brazil/Spain" },
  { name: "Alvaro Morata", goals: 51, appearances: 135, clubs: ["Chelsea", "Juventus", "Atletico Madrid"], nationality: "Spain" },
  { name: "Loic Remy", goals: 28, appearances: 116, clubs: ["Chelsea", "Newcastle United"], nationality: "France" },
  { name: "Papiss Cisse", goals: 41, appearances: 149, clubs: ["Newcastle United"], nationality: "Senegal" },
  { name: "Shola Ameobi", goals: 42, appearances: 234, clubs: ["Newcastle United"], nationality: "Nigeria" },
  { name: "Mark Viduka", goals: 42, appearances: 161, clubs: ["Leeds United", "Middlesbrough"], nationality: "Australia" },
  { name: "Matteo Guendouzi", goals: 1, appearances: 79, clubs: ["Arsenal"], nationality: "France" },
  { name: "Ainsley Maitland-Niles", goals: 2, appearances: 145, clubs: ["Arsenal"], nationality: "England" },
  { name: "Sead Kolasinac", goals: 1, appearances: 124, clubs: ["Arsenal", "Schalke"], nationality: "Bosnia" },
  { name: "Cedric Soares", goals: 1, appearances: 247, clubs: ["Southampton", "Arsenal"], nationality: "Portugal" },
  { name: "Kieran Tierney", goals: 0, appearances: 156, clubs: ["Arsenal"], nationality: "Scotland" },
  { name: "Takehiro Tomiyasu", goals: 2, appearances: 101, clubs: ["Arsenal"], nationality: "Japan" },
  { name: "Marquinhos", goals: 8, appearances: 278, clubs: ["Chelsea"], nationality: "Brazil" },
  { name: "Wesley Fofana", goals: 2, appearances: 85, clubs: ["Chelsea", "Leicester City"], nationality: "France" },
  { name: "Axel Tuanzebe", goals: 1, appearances: 77, clubs: ["Manchester United", "Napoli"], nationality: "England" },
  { name: "Brandon Williams", goals: 0, appearances: 45, clubs: ["Manchester United"], nationality: "England" },
  { name: "Ethan Laird", goals: 0, appearances: 2, clubs: ["Manchester United"], nationality: "England" },
  { name: "Bruno Guimaraes", goals: 8, appearances: 108, clubs: ["Newcastle United"], nationality: "Brazil" },
  { name: "Miguel Almiron", goals: 10, appearances: 162, clubs: ["Newcastle United"], nationality: "Paraguay" },
  { name: "Joelinton", goals: 11, appearances: 155, clubs: ["Newcastle United"], nationality: "Brazil" },
  { name: "Sean Longstaff", goals: 2, appearances: 175, clubs: ["Newcastle United"], nationality: "England" },
  { name: "Fabio Silva", goals: 6, appearances: 39, clubs: ["Wolverhampton Wanderers"], nationality: "Portugal" },
  { name: "Pedro Neto", goals: 13, appearances: 79, clubs: ["Wolverhampton Wanderers"], nationality: "Portugal" },
  { name: "Daniel Podence", goals: 13, appearances: 120, clubs: ["Wolverhampton Wanderers"], nationality: "Portugal" },
  { name: "Conor Gallagher", goals: 9, appearances: 98, clubs: ["Chelsea", "Crystal Palace"], nationality: "England" },
  { name: "Ibrahim Konate", goals: 3, appearances: 71, clubs: ["Liverpool"], nationality: "France" },
  { name: "Naby Keita", goals: 3, appearances: 117, clubs: ["Liverpool"], nationality: "Guinea" },
  { name: "Alex Oxlade-Chamberlain", goals: 9, appearances: 222, clubs: ["Arsenal", "Liverpool"], nationality: "England" },
  { name: "Oriol Romeu", goals: 3, appearances: 294, clubs: ["Southampton", "Valencia"], nationality: "Spain" },
  { name: "Hamza Choudhury", goals: 2, appearances: 115, clubs: ["Leicester City"], nationality: "England" },
  { name: "Maddison", goals: 27, appearances: 134, clubs: ["Leicester City", "Tottenham Hotspur"], nationality: "England" },
  { name: "Gianfranco Zola", goals: 59, appearances: 229, clubs: ["Chelsea"], nationality: "Italy" },
  { name: "Peter Schmeichel", goals: 1, appearances: 310, clubs: ["Manchester United", "Aston Villa", "Manchester City"], nationality: "Denmark" },
  { name: "Petr Cech", goals: 0, appearances: 443, clubs: ["Chelsea", "Arsenal"], nationality: "Czech Republic" },
  { name: "David Beckham", goals: 62, appearances: 265, clubs: ["Manchester United"], nationality: "England" },
  { name: "Ashley Cole", goals: 0, appearances: 385, clubs: ["Arsenal", "Chelsea"], nationality: "England" },
  { name: "William Gallas", goals: 28, appearances: 227, clubs: ["Chelsea", "Arsenal"], nationality: "France" },
  { name: "Ashley Williams", goals: 4, appearances: 255, clubs: ["Swansea City", "Everton"], nationality: "Wales" },

  // Expanded modern roster
  { name: "Moisés Caicedo", goals: 5, appearances: 55, clubs: ["Brighton and Hove Albion", "Chelsea"], nationality: "Ecuador" },
  { name: "Alexis Sánchez", goals: 74, appearances: 188, clubs: ["Arsenal", "Manchester United"], nationality: "Chile" },
  { name: "Angel Gomes", goals: 2, appearances: 9, clubs: ["Manchester United"], nationality: "England" },
  { name: "Sergej Milinković-Savić", goals: 0, appearances: 0, clubs: [], nationality: "Serbia" },
  { name: "Ousmane Dembélé", goals: 0, appearances: 0, clubs: [], nationality: "France" },
  { name: "Cristian Benavente", goals: 0, appearances: 0, clubs: [], nationality: "Peru" },
  { name: "Sadio Mane", goals: 111, appearances: 269, clubs: ["Southampton", "Liverpool"], nationality: "Senegal" },
  { name: "Nabil Fekir", goals: 0, appearances: 0, clubs: [], nationality: "France" },
  { name: "Sergej Milinković-Savić", goals: 0, appearances: 0, clubs: [], nationality: "Serbia" },
  { name: "Kylian Mbappe", goals: 0, appearances: 0, clubs: [], nationality: "France" },
  { name: "Karim Benzema", goals: 0, appearances: 0, clubs: [], nationality: "France" },
  { name: "Thomas Müller", goals: 0, appearances: 0, clubs: [], nationality: "Germany" },
  { name: "Robert Lewandowski", goals: 0, appearances: 0, clubs: [], nationality: "Poland" },
  { name: "Florian Wirtz", goals: 0, appearances: 0, clubs: [], nationality: "Germany" },
  { name: "Jude Bellingham", goals: 5, appearances: 30, clubs: ["Birmingham City", "Borussia Dortmund", "Real Madrid"], nationality: "England" },
  { name: "Saka", goals: 47, appearances: 184, clubs: ["Arsenal"], nationality: "England" },
  { name: "Mikel Arteta", goals: 0, appearances: 0, clubs: [], nationality: "Spain" },
  { name: "Gab Martinelli", goals: 10, appearances: 73, clubs: ["Arsenal"], nationality: "Brazil" },
  { name: "Eddie Nketiah", goals: 8, appearances: 45, clubs: ["Arsenal"], nationality: "England" },
  { name: "Pablo Mari", goals: 1, appearances: 31, clubs: ["Arsenal"], nationality: "Spain" },
  { name: "Cedric", goals: 1, appearances: 247, clubs: ["Southampton", "Arsenal"], nationality: "Portugal" },
  { name: "Emile Smith Rowe", goals: 7, appearances: 67, clubs: ["Arsenal"], nationality: "England" },
  { name: "Albert Sambi Lokonga", goals: 2, appearances: 53, clubs: ["Arsenal"], nationality: "Belgium" },
  { name: "Ramsdale Aaron", goals: 0, appearances: 142, clubs: ["Arsenal"], nationality: "England" },
  { name: "Osman Bukayo", goals: 0, appearances: 0, clubs: [], nationality: "England" },
  { name: "Mohamed Elneny", goals: 4, appearances: 67, clubs: ["Arsenal"], nationality: "Egypt" },
  { name: "Vivianoaldo", goals: 0, appearances: 0, clubs: [], nationality: "Brazil" },
  { name: "Sokratis Papastathopoulos", goals: 5, appearances: 90, clubs: ["Arsenal"], nationality: "Greece" },
  { name: "Shkodran Mustafi", goals: 4, appearances: 84, clubs: ["Arsenal"], nationality: "Germany" },
  { name: "Nacho Monreal", goals: 6, appearances: 251, clubs: ["Arsenal"], nationality: "Spain" },
  { name: "Hector Bellerin", goals: 1, appearances: 213, clubs: ["Arsenal"], nationality: "Spain" },
  { name: "Carl Jenkinson", goals: 0, appearances: 23, clubs: ["Arsenal"], nationality: "England" },
];

// Use getter to always access the latest data from Transfermarkt API
export function getPremierLeaguePlayers(): TransfermarktPlayer[] {
  const players = getTransfermarktPlayers();
  
  // Return Transfermarkt players directly (no conversion needed)
  if (players.length > 0) {
    return players;
  }
  
  // Fallback: Convert legacy players to TransfermarktPlayer format
  return fallbackPlayers.map(convertLegacyToTransfermarkt);
}

export function searchPlayers(query: string): TransfermarktPlayer[] {
  const results = tmSearchPlayers(query);
  
  // Return Transfermarkt search results directly (no conversion needed)
  if (results.length > 0) {
    return results;
  }
  
  // Fallback search: Convert legacy players to TransfermarktPlayer format
  return fallbackPlayers
    .filter(player => player.name.toLowerCase().includes(query.toLowerCase().trim()))
    .slice(0, 10)
    .map(convertLegacyToTransfermarkt);
}

export function findPlayerExact(name: string): TransfermarktPlayer | undefined {
  const result = tmFindPlayerByName(name);
  
  // Return Transfermarkt player directly (no conversion needed)
  if (result) {
    return result;
  }
  
  // Fallback: Find in legacy players and convert to TransfermarktPlayer format
  const normalizedName = name.toLowerCase().trim();
  const legacyPlayer = fallbackPlayers.find(
    player => player.name.toLowerCase() === normalizedName
  );
  
  return legacyPlayer ? convertLegacyToTransfermarkt(legacyPlayer) : undefined;
}

export function getRandomPlayers(count: number): TransfermarktPlayer[] {
  const players = getPremierLeaguePlayers();
  const shuffled = [...players].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function filterPlayersByClub(club: string): TransfermarktPlayer[] {
  return getPremierLeaguePlayers().filter(player =>
    getClubs(player).some(c => c.toLowerCase().includes(club.toLowerCase()))
  );
}

export function filterPlayersByNationality(nationality: string): TransfermarktPlayer[] {
  const allPlayers = getPremierLeaguePlayers();
  return allPlayers.filter(player =>
    player.nationality.toLowerCase() === nationality.toLowerCase()
  );
}

export const clubs = [
  "Manchester United", "Liverpool", "Arsenal", "Chelsea", "Manchester City",
  "Tottenham Hotspur", "Everton", "Newcastle United", "Aston Villa",
  "West Ham United", "Leicester City", "Southampton", "Sunderland",
  "Wolverhampton Wanderers", "Crystal Palace", "Brighton and Hove Albion",
  "Bournemouth", "Brentford", "Fulham", "Nottingham Forest",
  "Ipswich Town", "Charlton Athletic", "Coventry City", "Birmingham City",
  "Leeds United", "Middlesbrough", "Portsmouth", "Bolton Wanderers",
  "West Bromwich Albion", "Blackburn Rovers", "Wigan Athletic"
];

export const nationalities = [
  "England", "France", "Netherlands", "Spain", "Argentina", 
  "Belgium", "Portugal", "Ireland", "Wales", "Italy", "Germany",
  "Brazil", "Egypt", "Ivory Coast", "Senegal", "South Korea",
  "Trinidad and Tobago", "Norway", "Mexico", "Scotland", "Bosnia",
  "Japan", "Greece", "Tunisia", "Guinea", "Morocco", "Sweden", "Serbia",
  "Chile", "Ecuador", "Peru", "Australia", "Paraguay", "Denmark", "Czech Republic"
];

// Aggregate stats calculation for clubs and nationalities
interface AggregateStats {
  name: string;
  totalGoals: number;
  totalAppearances: number;
  playerCount: number;
}

function calculateClubAggregates(): AggregateStats[] {
  const allPlayers = getPremierLeaguePlayers();
  
  return clubs.map(club => {
    const normalizedClub = normalizeTeamName(club);
    
    // Filter players who played for this club (using normalized names)
    const players = allPlayers.filter(player => 
      getClubs(player).some(playerClub => 
        normalizeTeamName(playerClub) === normalizedClub
      )
    );
    
    const totalGoals = players.reduce((sum, p) => sum + getTotalGoals(p), 0);
    const totalApps = players.reduce((sum, p) => sum + getTotalAppearances(p), 0);
    
    return {
      name: club,
      totalGoals,
      totalAppearances: totalApps,
      playerCount: players.length
    };
  });
}

function calculateNationalityAggregates(): AggregateStats[] {
  return nationalities.map(nat => {
    const players = filterPlayersByNationality(nat);
    const totalGoals = players.reduce((sum, p) => sum + getTotalGoals(p), 0);
    const totalApps = players.reduce((sum, p) => sum + getTotalAppearances(p), 0);
    return {
      name: nat,
      totalGoals,
      totalAppearances: totalApps,
      playerCount: players.length
    };
  });
}

// Generate whitelists for valid question filters
// Only clubs/nationalities with sufficient total stats should be used in questions
const CLUB_GOALS_THRESHOLD = 300;
const CLUB_APPEARANCES_THRESHOLD = 2000;
const NATIONALITY_GOALS_THRESHOLD = 300;
const NATIONALITY_APPEARANCES_THRESHOLD = 1000;

// Lazy-computed whitelists (calculated on first access after player data loads)
let cachedValidClubsForGoals: string[] | null = null;
let cachedValidClubsForAppearances: string[] | null = null;
let cachedValidNationalitiesForGoals: string[] | null = null;
let cachedValidNationalitiesForAppearances: string[] | null = null;

// Clear cached whitelists (called after player database refresh)
export function clearQuestionFilterCache(): void {
  cachedValidClubsForGoals = null;
  cachedValidClubsForAppearances = null;
  cachedValidNationalitiesForGoals = null;
  cachedValidNationalitiesForAppearances = null;
  console.log('[Question Filtering] Cache cleared, will recompute on next access');
}

export function getValidClubsForGoals(): string[] {
  if (cachedValidClubsForGoals === null) {
    const clubAggregates = calculateClubAggregates();
    cachedValidClubsForGoals = clubAggregates
      .filter(c => c.totalGoals >= CLUB_GOALS_THRESHOLD)
      .map(c => c.name);
    
    console.log(`[Question Filtering] Valid clubs for goals: ${cachedValidClubsForGoals.length}/${clubs.length}`);
  }
  return cachedValidClubsForGoals;
}

export function getValidClubsForAppearances(): string[] {
  if (cachedValidClubsForAppearances === null) {
    const clubAggregates = calculateClubAggregates();
    cachedValidClubsForAppearances = clubAggregates
      .filter(c => c.totalAppearances >= CLUB_APPEARANCES_THRESHOLD)
      .map(c => c.name);
    
    console.log(`[Question Filtering] Valid clubs for appearances: ${cachedValidClubsForAppearances.length}/${clubs.length}`);
  }
  return cachedValidClubsForAppearances;
}

export function getValidNationalitiesForGoals(): string[] {
  if (cachedValidNationalitiesForGoals === null) {
    const nationalityAggregates = calculateNationalityAggregates();
    cachedValidNationalitiesForGoals = nationalityAggregates
      .filter(n => n.totalGoals >= NATIONALITY_GOALS_THRESHOLD)
      .map(n => n.name);
    
    console.log(`[Question Filtering] Valid nationalities for goals: ${cachedValidNationalitiesForGoals.length}/${nationalities.length}`);
  }
  return cachedValidNationalitiesForGoals;
}

export function getValidNationalitiesForAppearances(): string[] {
  if (cachedValidNationalitiesForAppearances === null) {
    const nationalityAggregates = calculateNationalityAggregates();
    cachedValidNationalitiesForAppearances = nationalityAggregates
      .filter(n => n.totalAppearances >= NATIONALITY_APPEARANCES_THRESHOLD)
      .map(n => n.name);
    
    console.log(`[Question Filtering] Valid nationalities for appearances: ${cachedValidNationalitiesForAppearances.length}/${nationalities.length}`);
  }
  return cachedValidNationalitiesForAppearances;
}
