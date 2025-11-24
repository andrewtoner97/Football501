import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGameSchema } from "@shared/schema";
import { searchPlayers } from "./football-data";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/game/create", async (req, res) => {
    try {
      const validation = insertGameSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: "Invalid input",
          details: validation.error.errors 
        });
      }

      const game = await storage.createGame(validation.data.playerNames);
      res.json(game);
    } catch (error) {
      console.error("Error creating game:", error);
      res.status(500).json({ error: "Failed to create game" });
    }
  });

  app.get("/api/game/:id", async (req, res) => {
    try {
      const game = await storage.getGame(req.params.id);
      
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }

      res.json(game);
    } catch (error) {
      console.error("Error fetching game:", error);
      res.status(500).json({ error: "Failed to fetch game" });
    }
  });

  app.post("/api/game/:id/answer", async (req, res) => {
    try {
      const { playerName, category } = req.body;
      
      if (!playerName || !category) {
        return res.status(400).json({ error: "Player name and category required" });
      }

      const result = await storage.submitAnswer(
        req.params.id,
        playerName,
        category
      );

      res.json({
        isCorrect: result.isCorrect,
        playerName,
        stats: result.stats,
        bust: result.bust,
        checkout: result.checkout,
        newScore: result.newScore,
        previousScore: result.previousScore,
      });
    } catch (error) {
      console.error("Error submitting answer:", error);
      res.status(500).json({ error: (error as Error).message || "Failed to submit answer" });
    }
  });

  app.get("/api/players/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      
      if (!query || query.length < 2) {
        return res.json([]);
      }

      const results = searchPlayers(query);
      res.json(results);
    } catch (error) {
      console.error("Error searching players:", error);
      res.status(500).json({ error: "Failed to search players" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
