import { findPlayerExact, filterPlayersByClub, filterPlayersByNationality } from "./football-data";
import { getTotalGoals, getTotalAppearances, getClubGoals, getClubAppearances } from "./transfermarkt-api-client";
import type { Question } from "@shared/schema";

export function validateAnswer(
  playerName: string,
  category: "goals" | "appearances",
  currentQuestion: Question | null
): {
  isCorrect: boolean;
  playerName: string;
  stats?: { goals: number; appearances: number };
} {
  if (!currentQuestion) {
    return {
      isCorrect: false,
      playerName,
    };
  }

  const player = findPlayerExact(playerName);
  
  if (!player) {
    return {
      isCorrect: false,
      playerName,
    };
  }

  if (currentQuestion.filter?.club) {
    const matchingPlayers = filterPlayersByClub(currentQuestion.filter.club);
    const isValidForClub = matchingPlayers.some(p => p.name === player.name);
    
    if (!isValidForClub) {
      return {
        isCorrect: false,
        playerName,
      };
    }
  }

  if (currentQuestion.filter?.nationality) {
    const matchingPlayers = filterPlayersByNationality(currentQuestion.filter.nationality);
    const isValidForNationality = matchingPlayers.some(p => p.name === player.name);
    
    if (!isValidForNationality) {
      return {
        isCorrect: false,
        playerName,
      };
    }
  }

  // Get club-specific stats if club filter is present, otherwise use total stats
  let goals: number;
  let appearances: number;
  
  if (currentQuestion.filter?.club) {
    goals = getClubGoals(player, currentQuestion.filter.club);
    appearances = getClubAppearances(player, currentQuestion.filter.club);
  } else {
    goals = getTotalGoals(player);
    appearances = getTotalAppearances(player);
  }

  return {
    isCorrect: true,
    playerName: player.name,
    stats: {
      goals,
      appearances,
    },
  };
}
