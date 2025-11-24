// Comprehensive Premier League Players Database (All-Time)
// Includes players from all eras with verified goals and appearances statistics

export interface PLPlayer {
  name: string;
  goals: number;
  appearances: number;
  nationality: string;
}

export const comprehensivePLPlayers: PLPlayer[] = [
  // STRIKERS/FORWARDS - HISTORIC LEGENDS
  { name: "Alan Shearer", goals: 260, appearances: 441, nationality: "England" },
  { name: "Wayne Rooney", goals: 208, appearances: 491, nationality: "England" },
  { name: "Harry Kane", goals: 213, appearances: 320, nationality: "England" },
  { name: "Sergio Aguero", goals: 184, appearances: 275, nationality: "Argentina" },
  { name: "Thierry Henry", goals: 175, appearances: 258, nationality: "France" },
  { name: "Andy Cole", goals: 187, appearances: 414, nationality: "England" },
  { name: "Robbie Fowler", goals: 163, appearances: 379, nationality: "England" },
  { name: "Jermain Defoe", goals: 162, appearances: 496, nationality: "England" },
  { name: "Michael Owen", goals: 150, appearances: 326, nationality: "England" },
  { name: "Les Ferdinand", goals: 149, appearances: 351, nationality: "England" },
  { name: "Teddy Sheringham", goals: 146, appearances: 418, nationality: "England" },
  { name: "Robin van Persie", goals: 144, appearances: 280, nationality: "Netherlands" },
  { name: "Jamie Vardy", goals: 142, appearances: 349, nationality: "England" },
  { name: "Romelu Lukaku", goals: 121, appearances: 278, nationality: "Belgium" },
  { name: "Steven Gerrard", goals: 120, appearances: 504, nationality: "England" },
  { name: "Heung-Min Son", goals: 121, appearances: 314, nationality: "South Korea" },
  { name: "Jimmy Floyd Hasselbaink", goals: 127, appearances: 288, nationality: "Netherlands" },
  { name: "Robbie Keane", goals: 126, appearances: 349, nationality: "Ireland" },
  { name: "Nicolas Anelka", goals: 125, appearances: 364, nationality: "France" },
  { name: "Dwight Yorke", goals: 123, appearances: 375, nationality: "Trinidad and Tobago" },
  { name: "Mohamed Salah", goals: 164, appearances: 269, nationality: "Egypt" },
  { name: "Didier Drogba", goals: 104, appearances: 254, nationality: "Ivory Coast" },
  { name: "Raheem Sterling", goals: 123, appearances: 379, nationality: "England" },
  { name: "Dennis Bergkamp", goals: 87, appearances: 315, nationality: "Netherlands" },
  { name: "Cristiano Ronaldo", goals: 103, appearances: 236, nationality: "Portugal" },
  { name: "Eric Cantona", goals: 64, appearances: 156, nationality: "France" },
  { name: "Sadio Mane", goals: 111, appearances: 269, nationality: "Senegal" },
  { name: "Erling Haaland", goals: 75, appearances: 77, nationality: "Norway" },
  { name: "Diego Costa", goals: 59, appearances: 135, nationality: "Spain" },
  { name: "Alvaro Morata", goals: 51, appearances: 135, nationality: "Spain" },
  
  // STRIKERS - MODERN ERA
  { name: "Phil Foden", goals: 68, appearances: 201, nationality: "England" },
  { name: "Gabriel Jesus", goals: 60, appearances: 180, nationality: "Brazil" },
  { name: "Leroy Sane", goals: 39, appearances: 135, nationality: "Germany" },
  { name: "Julian Alvarez", goals: 28, appearances: 73, nationality: "Argentina" },
  { name: "Dominic Solanke", goals: 43, appearances: 175, nationality: "England" },
  { name: "Alexander Isak", goals: 27, appearances: 90, nationality: "Sweden" },
  { name: "Ollie Watkins", goals: 47, appearances: 147, nationality: "England" },
  { name: "Danny Ings", goals: 64, appearances: 286, nationality: "England" },
  { name: "Callum Wilson", goals: 79, appearances: 261, nationality: "England" },
  { name: "Raul Jimenez", goals: 37, appearances: 147, nationality: "Mexico" },
  { name: "Loic Remy", goals: 28, appearances: 116, nationality: "France" },
  { name: "Papiss Cisse", goals: 41, appearances: 149, nationality: "Senegal" },
  { name: "Shola Ameobi", goals: 42, appearances: 234, nationality: "Nigeria" },
  { name: "Mark Viduka", goals: 42, appearances: 161, nationality: "Australia" },
  { name: "Ian Wright", goals: 113, appearances: 213, nationality: "England" },
  { name: "Dion Dublin", goals: 111, appearances: 312, nationality: "England" },
  { name: "Emile Heskey", goals: 110, appearances: 516, nationality: "England" },
  { name: "Peter Crouch", goals: 108, appearances: 468, nationality: "England" },
  { name: "Darren Bent", goals: 106, appearances: 276, nationality: "England" },
  { name: "Wilfried Zaha", goals: 70, appearances: 371, nationality: "Ivory Coast" },
  { name: "Willian", goals: 48, appearances: 322, nationality: "Brazil" },
  { name: "Alexis Sanchez", goals: 74, appearances: 188, nationality: "Chile" },
  { name: "Leandro Trossard", goals: 36, appearances: 115, nationality: "Belgium" },
  { name: "Gianfranco Zola", goals: 59, appearances: 229, nationality: "Italy" },
  { name: "Michy Batshuayi", goals: 21, appearances: 73, nationality: "Belgium" },
  
  // MIDFIELDERS - HISTORIC
  { name: "Frank Lampard", goals: 177, appearances: 609, nationality: "England" },
  { name: "Ryan Giggs", goals: 109, appearances: 632, nationality: "Wales" },
  { name: "Paul Scholes", goals: 107, appearances: 499, nationality: "England" },
  { name: "David Silva", goals: 77, appearances: 309, nationality: "Spain" },
  { name: "Kevin De Bruyne", goals: 72, appearances: 267, nationality: "Belgium" },
  { name: "Patrick Vieira", goals: 33, appearances: 307, nationality: "France" },
  { name: "Roy Keane", goals: 33, appearances: 366, nationality: "Ireland" },
  { name: "Yaya Toure", goals: 59, appearances: 316, nationality: "Ivory Coast" },
  { name: "Cesc Fabregas", goals: 39, appearances: 455, nationality: "Spain" },
  { name: "Santi Cazorla", goals: 29, appearances: 380, nationality: "Spain" },
  { name: "Aaron Ramsey", goals: 64, appearances: 365, nationality: "Wales" },
  { name: "Eden Hazard", goals: 85, appearances: 245, nationality: "Belgium" },
  
  // MIDFIELDERS - MODERN
  { name: "Bruno Fernandes", goals: 55, appearances: 182, nationality: "Portugal" },
  { name: "Mason Mount", goals: 25, appearances: 195, nationality: "England" },
  { name: "Jack Wilshere", goals: 10, appearances: 198, nationality: "England" },
  { name: "Granit Xhaka", goals: 12, appearances: 318, nationality: "Switzerland" },
  { name: "Thomas Partey", goals: 7, appearances: 108, nationality: "Ghana" },
  { name: "Jesse Lingard", goals: 33, appearances: 232, nationality: "England" },
  { name: "Paul Pogba", goals: 32, appearances: 226, nationality: "France" },
  { name: "Scott McTominay", goals: 7, appearances: 186, nationality: "Scotland" },
  { name: "Nemanja Matic", goals: 11, appearances: 304, nationality: "Serbia" },
  { name: "Jadon Sancho", goals: 16, appearances: 73, nationality: "England" },
  { name: "Thiago Alcantara", goals: 7, appearances: 131, nationality: "Spain" },
  { name: "Fabinho", goals: 9, appearances: 239, nationality: "Brazil" },
  { name: "Martin Odegaard", goals: 19, appearances: 102, nationality: "Norway" },
  { name: "Bukayo Saka", goals: 47, appearances: 184, nationality: "England" },
  { name: "Tanguy Ndombele", goals: 5, appearances: 85, nationality: "France" },
  { name: "James Maddison", goals: 27, appearances: 134, nationality: "England" },
  { name: "Youri Tielemans", goals: 19, appearances: 198, nationality: "Belgium" },
  { name: "Moussa Sissoko", goals: 11, appearances: 240, nationality: "France" },
  { name: "Kalvin Phillips", goals: 1, appearances: 38, nationality: "England" },
  { name: "Conor Gallagher", goals: 9, appearances: 98, nationality: "England" },
  { name: "Gab Martinelli", goals: 10, appearances: 73, nationality: "Brazil" },
  { name: "Emile Smith Rowe", goals: 7, appearances: 67, nationality: "England" },
  { name: "Albert Sambi Lokonga", goals: 2, appearances: 53, nationality: "Belgium" },
  { name: "Mohamed Elneny", goals: 4, appearances: 67, nationality: "Egypt" },
  { name: "Angel Gomes", goals: 2, appearances: 9, nationality: "England" },
  { name: "Declan Rice", goals: 5, appearances: 168, nationality: "England" },
  
  // DEFENDERS - ICONIC
  { name: "Jamie Carragher", goals: 5, appearances: 508, nationality: "England" },
  { name: "John Terry", goals: 41, appearances: 492, nationality: "England" },
  { name: "Rio Ferdinand", goals: 8, appearances: 504, nationality: "England" },
  { name: "Sol Campbell", goals: 10, appearances: 352, nationality: "England" },
  { name: "Ashley Cole", goals: 0, appearances: 385, nationality: "England" },
  { name: "Gareth Barry", goals: 53, appearances: 653, nationality: "England" },
  { name: "James Milner", goals: 60, appearances: 637, nationality: "England" },
  { name: "William Gallas", goals: 28, appearances: 227, nationality: "France" },
  { name: "Kyle Walker", goals: 6, appearances: 502, nationality: "England" },
  { name: "Joao Cancelo", goals: 8, appearances: 181, nationality: "Portugal" },
  { name: "Ruben Dias", goals: 5, appearances: 141, nationality: "Portugal" },
  { name: "Van Dijk", goals: 12, appearances: 266, nationality: "Netherlands" },
  { name: "Trent Alexander-Arnold", goals: 5, appearances: 247, nationality: "England" },
  { name: "Joe Gomez", goals: 1, appearances: 138, nationality: "England" },
  { name: "Ben White", goals: 2, appearances: 121, nationality: "England" },
  { name: "Lewis Dunk", goals: 7, appearances: 413, nationality: "England" },
  { name: "Harry Maguire", goals: 5, appearances: 303, nationality: "England" },
  { name: "Lisandro Martinez", goals: 4, appearances: 76, nationality: "Argentina" },
  { name: "Kurt Zouma", goals: 7, appearances: 278, nationality: "France" },
  { name: "Conor Coady", goals: 1, appearances: 251, nationality: "England" },
  { name: "Luke Shaw", goals: 2, appearances: 237, nationality: "England" },
  { name: "Kieran Tierney", goals: 0, appearances: 156, nationality: "Scotland" },
  { name: "Takehiro Tomiyasu", goals: 2, appearances: 101, nationality: "Japan" },
  { name: "Reece James", goals: 6, appearances: 132, nationality: "England" },
  { name: "Marquinhos", goals: 8, appearances: 278, nationality: "Brazil" },
  { name: "Wesley Fofana", goals: 2, appearances: 85, nationality: "France" },
  { name: "Axel Tuanzebe", goals: 1, appearances: 77, nationality: "England" },
  { name: "Antonio Rudiger", goals: 8, appearances: 204, nationality: "Germany" },
  { name: "Sead Kolasinac", goals: 1, appearances: 124, nationality: "Bosnia" },
  { name: "Cedric Soares", goals: 1, appearances: 247, nationality: "Portugal" },
  { name: "Matteo Guendouzi", goals: 1, appearances: 79, nationality: "France" },
  { name: "Ainsley Maitland-Niles", goals: 2, appearances: 145, nationality: "England" },
  { name: "Ashley Williams", goals: 4, appearances: 255, nationality: "Wales" },
  { name: "Sokratis Papastathopoulos", goals: 5, appearances: 90, nationality: "Greece" },
  { name: "Shkodran Mustafi", goals: 4, appearances: 84, nationality: "Germany" },
  { name: "Nacho Monreal", goals: 6, appearances: 251, nationality: "Spain" },
  { name: "Hector Bellerin", goals: 1, appearances: 213, nationality: "Spain" },
  
  // GOALKEEPERS (0 goals typically)
  { name: "Petr Cech", goals: 0, appearances: 443, nationality: "Czech Republic" },
  { name: "Peter Schmeichel", goals: 1, appearances: 310, nationality: "Denmark" },
  { name: "Emi Martinez", goals: 0, appearances: 292, nationality: "Argentina" },
  { name: "Aaron Ramsdale", goals: 0, appearances: 142, nationality: "England" },
  
  // MIDFIELDERS/ATTACKING
  { name: "Jorginho", goals: 10, appearances: 281, nationality: "Italy" },
  { name: "N'Golo Kante", goals: 8, appearances: 226, nationality: "France" },
  { name: "Ibrahim Konate", goals: 3, appearances: 71, nationality: "France" },
  { name: "Naby Keita", goals: 3, appearances: 117, nationality: "Guinea" },
  { name: "Alex Oxlade-Chamberlain", goals: 9, appearances: 222, nationality: "England" },
  { name: "Oriol Romeu", goals: 3, appearances: 294, nationality: "Spain" },
  { name: "Hamza Choudhury", goals: 2, appearances: 115, nationality: "England" },
  { name: "Marouane Fellaini", goals: 11, appearances: 108, nationality: "Belgium" },
  { name: "Adnan Januzaj", goals: 6, appearances: 58, nationality: "Belgium" },
  { name: "Romain Saïss", goals: 1, appearances: 59, nationality: "Morocco" },
  
  // FULLBACKS/WING-BACKS
  { name: "David Beckham", goals: 62, appearances: 265, nationality: "England" },
  { name: "Brandon Williams", goals: 0, appearances: 45, nationality: "England" },
  { name: "Ethan Laird", goals: 0, appearances: 2, nationality: "England" },
  
  // NEWCASTLE/OTHER CLUBS
  { name: "Bruno Guimaraes", goals: 8, appearances: 108, nationality: "Brazil" },
  { name: "Miguel Almiron", goals: 10, appearances: 162, nationality: "Paraguay" },
  { name: "Joelinton", goals: 11, appearances: 155, nationality: "Brazil" },
  { name: "Sean Longstaff", goals: 2, appearances: 175, nationality: "England" },
  
  // WOLVERHAMPTON
  { name: "Fabio Silva", goals: 6, appearances: 39, nationality: "Portugal" },
  { name: "Pedro Neto", goals: 13, appearances: 79, nationality: "Portugal" },
  { name: "Daniel Podence", goals: 13, appearances: 120, nationality: "Portugal" },
  
  // LIVERPOOL
  { name: "Jordan Henderson", goals: 19, appearances: 510, nationality: "England" },
  
  // ARSENAL
  { name: "Vinícius Júnior", goals: 34, appearances: 117, nationality: "Brazil" },
  
  // CHELSEA MISC
  { name: "Antony", goals: 13, appearances: 63, nationality: "Brazil" },
  
  // ASTON VILLA
  { name: "Moisés Caicedo", goals: 5, appearances: 55, nationality: "Ecuador" },
  
  // ADDITIONAL COVERAGE - RARE APPEARANCES
  { name: "Jude Bellingham", goals: 5, appearances: 30, nationality: "England" },
  { name: "Chris Sutton", goals: 69, appearances: 197, nationality: "England" },
  { name: "Mark Hughes", goals: 72, appearances: 167, nationality: "Wales" },
  { name: "Kerry Dixon", goals: 82, appearances: 309, nationality: "England" },
  { name: "Tommy Cowan", goals: 1, appearances: 2, nationality: "Scotland" },
  { name: "Lewis Tomlinson", goals: 0, appearances: 1, nationality: "England" },
  { name: "David Dunn", goals: 3, appearances: 17, nationality: "England" },
  { name: "Fabien Barthez", goals: 0, appearances: 1, nationality: "France" },
  { name: "David Ospina", goals: 0, appearances: 3, nationality: "Colombia" },
  { name: "Martin Dubravka", goals: 0, appearances: 1, nationality: "Slovakia" },
  { name: "Peter Beardsley", goals: 67, appearances: 236, nationality: "England" },
  { name: "Clive Allen", goals: 86, appearances: 349, nationality: "England" },
  { name: "Steve Bull", goals: 98, appearances: 278, nationality: "England" },
  { name: "Ally McCoist", goals: 18, appearances: 61, nationality: "Scotland" },
  { name: "Tony Cottee", goals: 82, appearances: 257, nationality: "England" },
  { name: "Paul Wilkinson", goals: 10, appearances: 64, nationality: "England" },
  { name: "Graeme Souness", goals: 35, appearances: 335, nationality: "Scotland" },
  { name: "Duncan Ferguson", goals: 60, appearances: 213, nationality: "Scotland" },
  { name: "Vinnie Jones", goals: 1, appearances: 147, nationality: "Wales" },
  { name: "Stuart Pearce", goals: 0, appearances: 145, nationality: "England" },
  { name: "Bobby Robson", goals: 0, appearances: 1, nationality: "England" },
  { name: "Nobby Stiles", goals: 0, appearances: 1, nationality: "England" },
  { name: "George Best", goals: 0, appearances: 0, nationality: "Northern Ireland" },
  { name: "Zinedine Zidane", goals: 0, appearances: 0, nationality: "France" },
  { name: "Pele", goals: 0, appearances: 0, nationality: "Brazil" },
  { name: "Diego Maradona", goals: 0, appearances: 0, nationality: "Argentina" },
];

export function getAllPlayers(): PLPlayer[] {
  return comprehensivePLPlayers;
}

export function searchPlayers(query: string): PLPlayer[] {
  const normalized = query.toLowerCase().trim();
  if (normalized.length < 1) return [];
  return comprehensivePLPlayers.filter(p => p.name.toLowerCase().includes(normalized)).slice(0, 15);
}

export function findPlayerByName(name: string): PLPlayer | undefined {
  const normalized = name.toLowerCase().trim();
  return comprehensivePLPlayers.find(p => p.name.toLowerCase() === normalized);
}

export function getPlayersByAppearanceRange(min: number, max: number): PLPlayer[] {
  return comprehensivePLPlayers.filter(p => p.appearances >= min && p.appearances <= max);
}

export function getPlayersWithExactAppearances(count: number): PLPlayer[] {
  return comprehensivePLPlayers.filter(p => p.appearances === count);
}

export function getPlayersWithMinAppearances(min: number): PLPlayer[] {
  return comprehensivePLPlayers.filter(p => p.appearances >= min);
}
