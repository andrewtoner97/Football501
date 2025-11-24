#!/usr/bin/env Rscript
# Export pssguy/epldata package to JSON files
# Run this script once to convert R data to JSON format for Node.js consumption
#
# Prerequisites:
#   install.packages("devtools")
#   install.packages("jsonlite")
#   devtools::install_github("pssguy/epldata")
#
# Usage:
#   Rscript server/export-epldata.R

library(epldata)
library(jsonlite)

# Create output directory if it doesn't exist
dir.create("server/data/epldata", showWarnings = FALSE, recursive = TRUE)

# Load datasets from epldata package
data(players)
data(player_team)
data(player_game)
data(goals)
data(assists)
data(game_team)

# Export to JSON
cat("Exporting players data...\n")
write_json(players, "server/data/epldata/players.json", pretty = TRUE)

cat("Exporting player_team data...\n")
write_json(player_team, "server/data/epldata/player_team.json", pretty = TRUE)

cat("Exporting player_game data...\n")
write_json(player_game, "server/data/epldata/player_game.json", pretty = TRUE)

cat("Exporting goals data...\n")
write_json(goals, "server/data/epldata/goals.json", pretty = TRUE)

cat("Exporting assists data...\n")
write_json(assists, "server/data/epldata/assists.json", pretty = TRUE)

cat("Exporting game_team data...\n")
write_json(game_team, "server/data/epldata/game_team.json", pretty = TRUE)

cat("\n✅ Export complete! JSON files saved to server/data/epldata/\n")
cat("\nFiles created:\n")
cat("  - players.json (player info: name, DOB, nationality, position)\n")
cat("  - player_team.json (player-team relationships with dates)\n")
cat("  - player_game.json (appearances per game)\n")
cat("  - goals.json (goal details)\n")
cat("  - assists.json (assist details)\n")
cat("  - game_team.json (team names per game)\n")
