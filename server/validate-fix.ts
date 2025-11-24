/**
 * Re-validation script after fix to count substitute appearances
 * Checks the same 15 players to measure improvement
 */

interface PlayerStats {
  name: string;
  dbGoals: number;
  dbApps: number;
  officialGoals: number;
  officialApps: number;
}

const VALIDATION_PLAYERS: PlayerStats[] = [
  // Top Scorers
  { name: "Alan Shearer", dbGoals: 0, dbApps: 0, officialGoals: 260, officialApps: 441 },
  { name: "Harry Kane", dbGoals: 0, dbApps: 0, officialGoals: 213, officialApps: 320 },
  { name: "Wayne Rooney", dbGoals: 0, dbApps: 0, officialGoals: 208, officialApps: 491 },
  { name: "Mohamed Salah", dbGoals: 0, dbApps: 0, officialGoals: 185, officialApps: 299 },
  { name: "Andrew Cole", dbGoals: 0, dbApps: 0, officialGoals: 187, officialApps: 414 },
  { name: "Sergio Agüero", dbGoals: 0, dbApps: 0, officialGoals: 184, officialApps: 275 },
  { name: "Frank Lampard", dbGoals: 0, dbApps: 0, officialGoals: 177, officialApps: 609 },
  { name: "Thierry Henry", dbGoals: 0, dbApps: 0, officialGoals: 175, officialApps: 258 },
  { name: "Robbie Fowler", dbGoals: 0, dbApps: 0, officialGoals: 163, officialApps: 379 },
  { name: "Jermain Defoe", dbGoals: 0, dbApps: 0, officialGoals: 162, officialApps: 496 },
  
  // Recent Players
  { name: "Erling Haaland", dbGoals: 0, dbApps: 0, officialGoals: 99, officialApps: 108 },
  { name: "Ollie Watkins", dbGoals: 0, dbApps: 0, officialGoals: 75, officialApps: 184 },
  
  // Mid-Career
  { name: "Marcus Rashford", dbGoals: 0, dbApps: 0, officialGoals: 89, officialApps: 297 },
  { name: "Riyad Mahrez", dbGoals: 0, dbApps: 0, officialGoals: 82, officialApps: 284 },
  { name: "Cole Palmer", dbGoals: 0, dbApps: 0, officialGoals: 32, officialApps: 90 },
];

async function fetchPlayerStats(name: string): Promise<{ goals: number; apps: number } | null> {
  try {
    const response = await fetch(`http://localhost:5000/api/players/search?q=${encodeURIComponent(name)}`);
    if (!response.ok) return null;
    
    const players = await response.json();
    if (!players || players.length === 0) return null;
    
    const player = players[0];
    
    // Sum up club-specific stats to get totals
    const goals = player.clubStats?.reduce((sum: number, cs: any) => sum + (cs.goals || 0), 0) || 0;
    const apps = player.clubStats?.reduce((sum: number, cs: any) => sum + (cs.appearances || 0), 0) || 0;
    
    return { goals, apps };
  } catch (error) {
    console.error(`Error fetching ${name}:`, error);
    return null;
  }
}

async function validateAll() {
  console.log('🔍 RE-VALIDATING 15 PLAYERS AFTER SUBSTITUTE FIX\n');
  console.log('Using ±3 margin of error for both goals and appearances\n');
  
  let goalsAccurate = 0;
  let appsAccurate = 0;
  let totalValidated = 0;
  
  const results: any[] = [];
  
  for (const player of VALIDATION_PLAYERS) {
    const stats = await fetchPlayerStats(player.name);
    
    if (!stats) {
      console.log(`❌ ${player.name}: Not found in database`);
      continue;
    }
    
    const goalsDelta = stats.goals - player.officialGoals;
    const appsDelta = stats.apps - player.officialApps;
    
    const goalsOk = Math.abs(goalsDelta) <= 3;
    const appsOk = Math.abs(appsDelta) <= 3;
    
    if (goalsOk) goalsAccurate++;
    if (appsOk) appsAccurate++;
    totalValidated++;
    
    results.push({
      name: player.name,
      dbGoals: stats.goals,
      officialGoals: player.officialGoals,
      goalsDelta,
      goalsOk,
      dbApps: stats.apps,
      officialApps: player.officialApps,
      appsDelta,
      appsOk,
    });
    
    const goalsStatus = goalsOk ? '✅' : '❌';
    const appsStatus = appsOk ? '✅' : '❌';
    
    console.log(`${player.name}:`);
    console.log(`  Goals: ${stats.goals} vs ${player.officialGoals} (Δ ${goalsDelta >= 0 ? '+' : ''}${goalsDelta}) ${goalsStatus}`);
    console.log(`  Apps:  ${stats.apps} vs ${player.officialApps} (Δ ${appsDelta >= 0 ? '+' : ''}${appsDelta}) ${appsStatus}`);
    console.log('');
  }
  
  console.log('='.repeat(60));
  console.log('FINAL RESULTS:');
  console.log('='.repeat(60));
  console.log(`Goals Accuracy:       ${goalsAccurate}/${totalValidated} (${Math.round(goalsAccurate/totalValidated*100)}%)`);
  console.log(`Appearances Accuracy: ${appsAccurate}/${totalValidated} (${Math.round(appsAccurate/totalValidated*100)}%)`);
  console.log('');
  
  // Show biggest improvements
  const biggestImprovements = results
    .map(r => ({
      name: r.name,
      before: r.officialApps - r.dbApps, // What the delta WAS (negative = undercount)
      after: r.appsDelta, // Current delta
      improvement: Math.abs(r.officialApps - r.dbApps) - Math.abs(r.appsDelta),
    }))
    .filter(r => r.improvement > 0)
    .sort((a, b) => b.improvement - a.improvement)
    .slice(0, 5);
  
  if (biggestImprovements.length > 0) {
    console.log('🎉 BIGGEST IMPROVEMENTS:');
    biggestImprovements.forEach(p => {
      console.log(`  ${p.name}: Fixed ${p.improvement} missing appearances!`);
    });
  }
}

validateAll().catch(console.error);
