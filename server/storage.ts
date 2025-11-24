import { type Game, type Player } from "@shared/schema";
import { randomUUID } from "crypto";
import { generateRandomQuestion } from "./question-generator";
import { validateAnswer } from "./game-logic";

export interface IStorage {
  createGame(playerNames: string[]): Promise<Game>;
  getGame(id: string): Promise<Game | undefined>;
  updateGame(game: Game): Promise<Game>;
  generateQuestion(game: Game): Promise<Game>;
  submitAnswer(gameId: string, playerName: string, category: "goals" | "appearances"): Promise<{
    isCorrect: boolean;
    stats: { goals?: number; appearances?: number };
    updatedGame: Game;
  }>;
}

export class MemStorage implements IStorage {
  private games: Map<string, Game>;

  constructor() {
    this.games = new Map();
  }

  async createGame(playerNames: string[]): Promise<Game> {
    const id = randomUUID();
    const players: Player[] = playerNames.map((name, index) => ({
      id: randomUUID(),
      name,
      score: 501,
      isActive: index === 0,
      answers: [],
    }));

    const game: Game = {
      id,
      players,
      currentPlayerIndex: 0,
      currentQuestion: null,
      status: "playing",
      winnerId: null,
      turnNumber: 1,
    };

    const gameWithQuestion = await this.generateQuestion(game);
    this.games.set(id, gameWithQuestion);
    return gameWithQuestion;
  }

  async getGame(id: string): Promise<Game | undefined> {
    return this.games.get(id);
  }

  async updateGame(game: Game): Promise<Game> {
    this.games.set(game.id, game);
    return game;
  }

  async generateQuestion(game: Game): Promise<Game> {
    const question = generateRandomQuestion();
    game.currentQuestion = question;
    return game;
  }

  async submitAnswer(gameId: string, playerName: string, category: "goals" | "appearances"): Promise<{
    isCorrect: boolean;
    stats: { goals?: number; appearances?: number };
    updatedGame: Game;
    bust?: boolean;
    checkout?: boolean;
    newScore?: number;
    previousScore?: number;
  }> {
    const game = this.games.get(gameId);
    
    if (!game) {
      throw new Error("Game not found");
    }

    const validation = validateAnswer(playerName, category, game.currentQuestion);
    
    if (validation.isCorrect && validation.stats) {
      const currentPlayer = game.players[game.currentPlayerIndex];
      const points = category === "goals" ? validation.stats.goals : validation.stats.appearances;
      
      if (points === undefined) {
        throw new Error("Invalid stats");
      }
      
      const previousScore = currentPlayer.score;
      const { newScore, bust, checkout } = this.calculateScore(currentPlayer.score, points);
      
      currentPlayer.answers.push({
        playerName: validation.playerName,
        pointsScored: bust ? 0 : points,
        questionText: game.currentQuestion?.text || "",
        bust,
      });

      if (!bust) {
        currentPlayer.score = newScore;
      }

      if (checkout && !bust) {
        game.status = "finished";
        game.winnerId = currentPlayer.id;
        game.currentQuestion = null;
        
        game.players.forEach((p) => {
          p.isActive = p.id === currentPlayer.id;
        });
        
        this.games.set(gameId, game);
        
        return {
          isCorrect: validation.isCorrect,
          stats: validation.stats,
          updatedGame: game,
          bust,
          checkout,
          newScore,
          previousScore,
        };
      }

      game.currentPlayerIndex = (game.currentPlayerIndex + 1) % game.players.length;
      
      if (game.currentPlayerIndex === 0) {
        game.turnNumber += 1;
      }

      game.players.forEach((p, i) => {
        p.isActive = i === game.currentPlayerIndex;
      });

      if (!game.currentQuestion) {
        await this.generateQuestion(game);
      }
      
      this.games.set(gameId, game);
      
      return {
        isCorrect: validation.isCorrect,
        stats: validation.stats,
        updatedGame: game,
        bust,
        checkout,
        newScore,
        previousScore,
      };
    }

    this.games.set(gameId, game);
    
    return {
      isCorrect: validation.isCorrect,
      stats: validation.stats || {},
      updatedGame: game,
    };
  }

  private calculateScore(currentScore: number, points: number): {
    newScore: number;
    bust: boolean;
    checkout: boolean;
  } {
    if (points > 180) {
      return {
        newScore: currentScore,
        bust: true,
        checkout: false,
      };
    }

    const newScore = currentScore - points;

    if (newScore < -10) {
      return {
        newScore: currentScore,
        bust: true,
        checkout: false,
      };
    }

    const checkout = newScore >= -10 && newScore <= 0;

    return {
      newScore,
      bust: false,
      checkout,
    };
  }
}

export const storage = new MemStorage();
