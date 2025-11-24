import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, Play } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Game } from "@shared/schema";

export default function GameSetup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [players, setPlayers] = useState<string[]>(["", ""]);

  const createGameMutation = useMutation({
    mutationFn: async (playerNames: string[]) => {
      const response = await apiRequest("POST", "/api/game/create", { playerNames });
      return await response.json() as Game;
    },
    onSuccess: (game) => {
      setLocation(`/game/${game.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create game",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const addPlayer = () => {
    if (players.length < 6) {
      setPlayers([...players, ""]);
    }
  };

  const removePlayer = (index: number) => {
    if (players.length > 2) {
      setPlayers(players.filter((_, i) => i !== index));
    }
  };

  const updatePlayer = (index: number, name: string) => {
    const newPlayers = [...players];
    newPlayers[index] = name;
    setPlayers(newPlayers);
  };

  const handleStartGame = () => {
    const validPlayers = players.filter((p) => p.trim() !== "");
    
    if (validPlayers.length < 2) {
      toast({
        title: "Not enough players",
        description: "You need at least 2 players to start",
        variant: "destructive",
      });
      return;
    }

    createGameMutation.mutate(validPlayers);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-6xl md:text-7xl font-display font-black text-primary tracking-tight" data-testid="text-title">
            FOOTBALL 501
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground font-medium">
            Premier League Quiz meets Darts Scoring
          </p>
        </div>

        <Card className="p-8 space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold" data-testid="text-setup-heading">Setup Players</h2>
            <p className="text-muted-foreground">Enter player names to begin (2-6 players)</p>
          </div>

          <div className="space-y-4">
            {players.map((player, index) => (
              <div key={index} className="flex gap-3">
                <Input
                  placeholder={`Player ${index + 1} name`}
                  value={player}
                  onChange={(e) => updatePlayer(index, e.target.value)}
                  className="flex-1 h-12 text-base"
                  data-testid={`input-player-${index}`}
                  maxLength={20}
                />
                {players.length > 2 && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => removePlayer(index)}
                    data-testid={`button-remove-player-${index}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {players.length < 6 && (
              <Button
                variant="outline"
                onClick={addPlayer}
                className="flex-1"
                data-testid="button-add-player"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Player
              </Button>
            )}
            <Button
              onClick={handleStartGame}
              disabled={createGameMutation.isPending}
              className="flex-1 h-12 text-base font-semibold"
              data-testid="button-start-game"
            >
              <Play className="h-5 w-5 mr-2" />
              {createGameMutation.isPending ? "Starting..." : "Start Game"}
            </Button>
          </div>
        </Card>

        <Card className="p-6 bg-muted/50">
          <h3 className="font-bold mb-3 flex items-center gap-2">
            <span className="text-2xl">🎯</span> How to Play
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              <span>Start with 501 points. Answer questions about Premier League stats.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              <span>Your answer's stat value is deducted from your score (e.g., Lampard scored 177 PL goals = 177 points).</span>
            </li>
            <li className="flex gap-2">
              <span className="text-destructive font-bold">•</span>
              <span><strong>BUST</strong> if answer is over 180 points - you score 0 that turn!</span>
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>CHECKOUT</strong> to win: finish between 0 and -10 with your final answer.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-destructive font-bold">•</span>
              <span>Go below -11 and you <strong>BUST</strong> - score 0!</span>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
