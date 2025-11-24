# EPL Historical Data (1992-2018)

This directory contains JSON exports from the `pssguy/epldata` R package covering Premier League statistics from 1992-2018.

## Running the Export Script

The R script `server/export-epldata.R` converts the epldata package to JSON format.

### Prerequisites

```bash
# Install R (https://www.r-project.org/)
# Then install required packages in R:
R
> install.packages("devtools")
> install.packages("jsonlite")
> devtools::install_github("pssguy/epldata")
> quit()
```

### Run the Script

```bash
Rscript server/export-epldata.R
```

This will create the following JSON files in this directory:
- `players.json` - Player demographics (~4,690 players)
- `player_team.json` - Player-team relationships with transfer dates
- `player_game.json` - Player appearances per game
- `goals.json` - Goal details with scorer IDs
- `assists.json` - Assist details
- `game_team.json` - Team names per game

## Alternative: Pre-exported Data

If you don't have R installed, you can:
1. Download pre-exported JSON files from a teammate who ran the script
2. Use the Kaggle dataset as an alternative (requires manual download)
3. For now, the system will fall back to FPL data only

## Data Structure

The fetcher expects:
- Players with: id, first_name, last_name, CTRY (nationality), pos (position)
- Player-team relationships with: PLAYERID, TEAMNAME, startDate, endDate
- Goals with: PLAYERID references
- Game-team mapping for club names
