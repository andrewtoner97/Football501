export interface FootballPlayer {
  name: string;
  goals: number;
  appearances: number;
  clubs: string[];
  nationality: string;
}

export const premierLeaguePlayers: FootballPlayer[] = [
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
  { name: "Gareth Barry", goals: 53, appearances: 653, clubs: ["Aston Villa", "Manchester City", "Everton", "West Bromwich Albion"], nationality: "England" },
  { name: "James Milner", goals: 60, appearances: 637, clubs: ["Leeds United", "Newcastle United", "Aston Villa", "Manchester City", "Liverpool"], nationality: "England" },
  { name: "Jamie Carragher", goals: 5, appearances: 508, clubs: ["Liverpool"], nationality: "England" },
  { name: "John Terry", goals: 41, appearances: 492, clubs: ["Chelsea"], nationality: "England" },
  { name: "Rio Ferdinand", goals: 8, appearances: 504, clubs: ["West Ham United", "Leeds United", "Manchester United", "Queens Park Rangers"], nationality: "England" },
  { name: "David Silva", goals: 77, appearances: 309, clubs: ["Manchester City"], nationality: "Spain" },
  { name: "Eden Hazard", goals: 85, appearances: 245, clubs: ["Chelsea"], nationality: "Belgium" },
  { name: "Yaya Toure", goals: 59, appearances: 316, clubs: ["Manchester City"], nationality: "Ivory Coast" },
  { name: "Kevin De Bruyne", goals: 72, appearances: 267, clubs: ["Chelsea", "Manchester City"], nationality: "Belgium" },
  { name: "Sadio Mane", goals: 111, appearances: 269, clubs: ["Southampton", "Liverpool"], nationality: "Senegal" },
  { name: "Heung-Min Son", goals: 164, appearances: 314, clubs: ["Tottenham Hotspur"], nationality: "South Korea" },
  { name: "Erling Haaland", goals: 75, appearances: 77, clubs: ["Manchester City"], nationality: "Norway" },
  { name: "Dennis Bergkamp", goals: 87, appearances: 315, clubs: ["Arsenal"], nationality: "Netherlands" },
  { name: "Cristiano Ronaldo", goals: 103, appearances: 236, clubs: ["Manchester United"], nationality: "Portugal" },
  { name: "Eric Cantona", goals: 64, appearances: 156, clubs: ["Leeds United", "Manchester United"], nationality: "France" },
  { name: "Gianfranco Zola", goals: 59, appearances: 229, clubs: ["Chelsea"], nationality: "Italy" },
  { name: "Peter Schmeichel", goals: 1, appearances: 310, clubs: ["Manchester United", "Aston Villa", "Manchester City"], nationality: "Denmark" },
  { name: "Petr Cech", goals: 0, appearances: 443, clubs: ["Chelsea", "Arsenal"], nationality: "Czech Republic" },
  { name: "David Beckham", goals: 62, appearances: 265, clubs: ["Manchester United"], nationality: "England" },
  { name: "Ashley Cole", goals: 0, appearances: 385, clubs: ["Arsenal", "Chelsea"], nationality: "England" },
  { name: "Patrick Vieira", goals: 33, appearances: 307, clubs: ["Arsenal", "Manchester City"], nationality: "France" },
  { name: "Roy Keane", goals: 33, appearances: 366, clubs: ["Nottingham Forest", "Manchester United"], nationality: "Ireland" },
  { name: "Ian Wright", goals: 113, appearances: 213, clubs: ["Arsenal", "West Ham United"], nationality: "England" },
  { name: "Dion Dublin", goals: 111, appearances: 312, clubs: ["Manchester United", "Coventry City", "Aston Villa"], nationality: "England" },
  { name: "Emile Heskey", goals: 110, appearances: 516, clubs: ["Leicester City", "Liverpool", "Birmingham City", "Wigan Athletic", "Aston Villa"], nationality: "England" },
  { name: "Peter Crouch", goals: 108, appearances: 468, clubs: ["Aston Villa", "Southampton", "Liverpool", "Portsmouth", "Tottenham Hotspur", "Stoke City"], nationality: "England" },
  { name: "Darren Bent", goals: 106, appearances: 276, clubs: ["Ipswich Town", "Charlton Athletic", "Tottenham Hotspur", "Sunderland", "Aston Villa", "Fulham"], nationality: "England" },
  { name: "Leroy Sane", goals: 39, appearances: 135, clubs: ["Manchester City", "Chelsea"], nationality: "Germany" },
  { name: "Bukayo Saka", goals: 47, appearances: 184, clubs: ["Arsenal"], nationality: "England" },
  { name: "Martin Odegaard", goals: 19, appearances: 102, clubs: ["Arsenal"], nationality: "Norway" },
  { name: "Antony", goals: 13, appearances: 63, clubs: ["Manchester United"], nationality: "Brazil" },
  { name: "Gabriel Jesus", goals: 60, appearances: 180, clubs: ["Arsenal", "Manchester City"], nationality: "Brazil" },
  { name: "Vinícius Júnior", goals: 34, appearances: 117, clubs: ["Manchester City"], nationality: "Brazil" },
  { name: "Willian", goals: 48, appearances: 322, clubs: ["Chelsea", "Arsenal"], nationality: "Brazil" },
  { name: "Leandro Trossard", goals: 36, appearances: 115, clubs: ["Brighton and Hove Albion", "Arsenal"], nationality: "Belgium" },
  { name: "Michy Batshuayi", goals: 21, appearances: 73, clubs: ["Chelsea"], nationality: "Belgium" },
  { name: "Marouane Fellaini", goals: 11, appearances: 108, clubs: ["Everton", "Manchester United"], nationality: "Belgium" },
  { name: "Adnan Januzaj", goals: 6, appearances: 58, clubs: ["Manchester United"], nationality: "Belgium" },
  { name: "Son Heung-min", goals: 121, appearances: 329, clubs: ["Tottenham Hotspur"], nationality: "South Korea" },
  { name: "Maddison", goals: 27, appearances: 134, clubs: ["Leicester City", "Tottenham Hotspur"], nationality: "England" },
  { name: "Romain Saïss", goals: 1, appearances: 59, clubs: ["Angers", "Besiktas", "West Bromwich Albion"], nationality: "Morocco" },
  { name: "Moussa Sissoko", goals: 11, appearances: 240, clubs: ["Newcastle United", "Tottenham Hotspur"], nationality: "France" },
];

export function searchPlayers(query: string): FootballPlayer[] {
  const normalizedQuery = query.toLowerCase().trim();
  if (normalizedQuery.length < 2) return [];
  
  return premierLeaguePlayers
    .filter(player => 
      player.name.toLowerCase().includes(normalizedQuery)
    )
    .slice(0, 10);
}

export function findPlayerExact(name: string): FootballPlayer | undefined {
  const normalizedName = name.toLowerCase().trim();
  return premierLeaguePlayers.find(
    player => player.name.toLowerCase() === normalizedName
  );
}

export function getRandomPlayers(count: number): FootballPlayer[] {
  const shuffled = [...premierLeaguePlayers].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function filterPlayersByClub(club: string): FootballPlayer[] {
  return premierLeaguePlayers.filter(player =>
    player.clubs.some(c => c.toLowerCase().includes(club.toLowerCase()))
  );
}

export function filterPlayersByNationality(nationality: string): FootballPlayer[] {
  return premierLeaguePlayers.filter(player =>
    player.nationality.toLowerCase() === nationality.toLowerCase()
  );
}

export const clubs = [
  "Manchester United", "Liverpool", "Arsenal", "Chelsea", "Manchester City",
  "Tottenham Hotspur", "Everton", "Newcastle United", "Aston Villa",
  "West Ham United", "Leicester City", "Southampton", "Sunderland"
];

export const nationalities = [
  "England", "France", "Netherlands", "Spain", "Argentina", 
  "Belgium", "Portugal", "Ireland", "Wales", "Italy"
];
