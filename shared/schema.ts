import { z } from "zod";

export const playerSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  score: z.number().default(501),
  isActive: z.boolean().default(false),
  answers: z.array(z.object({
    playerName: z.string(),
    pointsScored: z.number(),
    questionText: z.string(),
    bust: z.boolean(),
  })).default([]),
});

export const questionSchema = z.object({
  id: z.string(),
  text: z.string(),
  category: z.enum(["goals", "appearances"]),
  filter: z.object({
    club: z.string().optional(),
    nationality: z.string().optional(),
  }).optional(),
});

export const answerSchema = z.object({
  playerName: z.string(),
  stats: z.object({
    goals: z.number().optional(),
    appearances: z.number().optional(),
  }),
  isCorrect: z.boolean(),
  bust: z.boolean().optional(),
  checkout: z.boolean().optional(),
  newScore: z.number().optional(),
  previousScore: z.number().optional(),
});

export const gameSchema = z.object({
  id: z.string(),
  players: z.array(playerSchema),
  currentPlayerIndex: z.number().default(0),
  currentQuestion: questionSchema.nullable(),
  status: z.enum(["setup", "playing", "finished"]).default("setup"),
  winnerId: z.string().nullable().default(null),
  turnNumber: z.number().default(1),
});

export const insertPlayerSchema = playerSchema.omit({ id: true, score: true, isActive: true, answers: true });
export const insertGameSchema = z.object({
  playerNames: z.array(z.string().min(1)).min(2, "At least 2 players required"),
});

export type Player = z.infer<typeof playerSchema>;
export type Question = z.infer<typeof questionSchema>;
export type Answer = z.infer<typeof answerSchema>;
export type Game = z.infer<typeof gameSchema>;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type InsertGame = z.infer<typeof insertGameSchema>;
