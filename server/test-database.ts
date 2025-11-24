import { initializePlayerDatabase, getPlayers, searchPlayers, findPlayerByName } from './transfermarkt-api-client';
import { filterPlayersByClub, filterPlayersByNationality } from './football-data';

async function testDatabase() {
  console.log('=== Testing Expanded Player Database ===\n');
  
  await initializePlayerDatabase();
  
  const allPlayers = getPlayers();
  console.log(`✓ Total players in database: ${allPlayers.length}\n`);
  
  console.log('=== Test 1: Player Search ===');
  const searchResults = searchPlayers('Haaland');
  console.log(`Search for "Haaland": Found ${searchResults.length} results`);
  searchResults.forEach(p => {
    console.log(`  - ${p.name}: ${p.goals} goals, ${p.appearances} apps, clubs: ${p.clubs.join(', ')}`);
  });
  
  console.log('\n=== Test 2: Club-Specific Filtering (Wigan Athletic) ===');
  const wiganPlayers = filterPlayersByClub('Wigan Athletic');
  console.log(`Players who played for Wigan Athletic: ${wiganPlayers.length}`);
  wiganPlayers.slice(0, 10).forEach(p => {
    console.log(`  - ${p.name}: ${p.goals} goals, ${p.appearances} apps`);
  });
  
  console.log('\n=== Test 3: Club-Specific Filtering (Manchester City) ===');
  const cityPlayers = filterPlayersByClub('Manchester City');
  console.log(`Players who played for Manchester City: ${cityPlayers.length}`);
  const topScorers = cityPlayers
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 5);
  console.log('Top 5 scorers:');
  topScorers.forEach(p => {
    console.log(`  - ${p.name}: ${p.goals} goals`);
  });
  
  console.log('\n=== Test 4: Nationality Filtering (Brazil) ===');
  const brazilianPlayers = filterPlayersByNationality('Brazil');
  console.log(`Brazilian players: ${brazilianPlayers.length}`);
  
  console.log('\n=== Test 5: Specific Player Lookup ===');
  const salah = findPlayerByName('Mohamed Salah');
  if (salah) {
    console.log(`Mohamed Salah: ${salah.goals} goals, ${salah.appearances} apps`);
    console.log(`  Clubs: ${salah.clubs.join(', ')}`);
    console.log(`  Nationality: ${salah.nationality}`);
  }
  
  console.log('\n=== Test 6: Check for FPL Historical Players ===');
  const randomPlayers = allPlayers
    .filter(p => p.appearances > 50)
    .sort(() => Math.random() - 0.5)
    .slice(0, 10);
  console.log('Random sample of 10 players with 50+ appearances:');
  randomPlayers.forEach(p => {
    console.log(`  - ${p.name}: ${p.goals} goals, ${p.appearances} apps, clubs: ${p.clubs.slice(0, 3).join(', ')}`);
  });
  
  console.log('\n=== Database Statistics ===');
  const playersWithMultipleClubs = allPlayers.filter(p => p.clubs.length > 1).length;
  const averageClubs = allPlayers.reduce((sum, p) => sum + p.clubs.length, 0) / allPlayers.length;
  const totalGoals = allPlayers.reduce((sum, p) => sum + p.goals, 0);
  const totalAppearances = allPlayers.reduce((sum, p) => sum + p.appearances, 0);
  
  console.log(`Players with multiple clubs: ${playersWithMultipleClubs} (${Math.round(playersWithMultipleClubs / allPlayers.length * 100)}%)`);
  console.log(`Average clubs per player: ${averageClubs.toFixed(2)}`);
  console.log(`Total goals across all players: ${totalGoals.toLocaleString()}`);
  console.log(`Total appearances: ${totalAppearances.toLocaleString()}`);
  
  console.log('\n✅ All tests completed successfully!');
}

testDatabase().catch(console.error);
