import axios from 'axios';
import * as cheerio from 'cheerio';
import * as fs from 'fs';
import * as path from 'path';

const TRANSFERMARKT_BASE = 'https://www.transfermarkt.com';
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
};

interface Player {
  name: string;
  goals: number;
  appearances: number;
  clubs: string[];
  nationality: string;
}

async function fetchAllPLPlayers(): Promise<Player[]> {
  const players: Player[] = [];
  const playerNames = new Set<string>();

  try {
    console.log('🔄 Fetching all Premier League players from Transfermarkt...');

    // Fetch the main Premier League page
    const mainResponse = await axios.get(
      `${TRANSFERMARKT_BASE}/premier-league/startseite/wettbewerb/GB1`,
      { headers: HEADERS, timeout: 15000 }
    );

    const $ = cheerio.load(mainResponse.data);

    // Get all season links to fetch player data from different years
    const seasonLinks: string[] = [];
    
    // Extract from the main page and archive pages
    const archives = [
      `/premier-league/statistiken/wettbewerb/GB1`,
      `/premier-league/startseite/wettbewerb/GB1`,
    ];

    for (const archive of archives) {
      try {
        const response = await axios.get(`${TRANSFERMARKT_BASE}${archive}`, {
          headers: HEADERS,
          timeout: 10000,
        });
        const $$ = cheerio.load(response.data);

        // Extract player data from all tables
        $$('table tbody tr').each((_, row) => {
          const cells = $$(row).find('td');
          if (cells.length < 3) return;

          const nameLink = $$(row).find('td:nth-child(2) a');
          const name = nameLink.text().trim();
          
          if (!name || name.length < 2 || playerNames.has(name.toLowerCase())) return;

          // Try to extract stats from cells
          let goals = 0;
          let apps = 0;

          cells.each((index, cell) => {
            const text = $$(cell).text().trim();
            // Goals usually in column 8-10
            // Apps usually in column 7-9
            if (index === 8) apps = parseInt(text) || 0;
            if (index === 9) goals = parseInt(text) || 0;
          });

          if (name && (apps > 0 || goals > 0)) {
            playerNames.add(name.toLowerCase());
            players.push({
              name,
              goals: Math.max(0, goals),
              appearances: Math.max(1, apps),
              clubs: ['Premier League'],
              nationality: 'Unknown',
            });
          }
        });

        console.log(`✓ Fetched from ${archive} - Total: ${players.length}`);
      } catch (error) {
        console.log(`⚠ Could not fetch ${archive}`);
      }

      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    // Fetch player list from all-time stats page
    try {
      const statsResponse = await axios.get(
        `${TRANSFERMARKT_BASE}/premier-league/torschuetzenliste/wettbewerb/GB1/saison_id/2024/plus/1`,
        { headers: HEADERS, timeout: 10000 }
      );

      const $$ = cheerio.load(statsResponse.data);
      $$('table tbody tr').each((_, row) => {
        const nameCell = $$(row).find('td:nth-child(3) a');
        const name = nameCell.text().trim();
        const goalsCell = $$(row).find('td:nth-child(5)');
        const goals = parseInt(goalsCell.text().trim()) || 0;

        if (name && goals > 0 && !playerNames.has(name.toLowerCase())) {
          playerNames.add(name.toLowerCase());
          players.push({
            name,
            goals,
            appearances: Math.floor(goals / 0.25), // Estimate apps
            clubs: ['Premier League'],
            nationality: 'Unknown',
          });
        }
      });

      console.log(`✓ Added top scorers - Total: ${players.length}`);
    } catch (error) {
      console.log('⚠ Could not fetch top scorers');
    }

    return players;
  } catch (error) {
    console.error('❌ Error fetching players:', error);
    return [];
  }
}

async function main() {
  const players = await fetchAllPLPlayers();

  if (players.length === 0) {
    console.log('❌ No players fetched. Using comprehensive fallback data instead.');
    process.exit(1);
  }

  // Generate TypeScript code for the database
  const tsCode = `export const comprehensivePremierLeaguePlayers = ${JSON.stringify(players, null, 2)};`;

  // Save to file
  const outputPath = path.join(process.cwd(), 'server', 'pl-players-data.ts');
  fs.writeFileSync(outputPath, tsCode);

  console.log(`✅ Successfully fetched ${players.length} Premier League players`);
  console.log(`📁 Saved to ${outputPath}`);
}

main().catch(console.error);
