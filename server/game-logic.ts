import { findPlayerExact, filterPlayersByClub, filterPlayersByNationality } from "./football-data";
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

  return {
    isCorrect: true,
    playerName: player.name,
    stats: {
      goals: player.goals,
      appearances: player.appearances,
    },
  };
}
