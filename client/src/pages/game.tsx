import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { Game } from "@shared/schema";
import { ScoreDisplay } from "@/components/score-display";
import { QuestionCard } from "@/components/question-card";
import { AnswerInput } from "@/components/answer-input";
import { GameHistory } from "@/components/game-history";
import { WinnerCelebration } from "@/components/winner-celebration";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";

export default function GamePage() {
  const params = useParams<{ id: string }>();
  const gameId = params.id;

  const { data: game, isLoading, error } = useQuery<Game>({
    queryKey: ["/api/game", gameId],
    refetchInterval: 2000,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-4 md:p-6 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-48 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <AlertCircle className="h-16 w-16 text-destructive mx-auto" />
          <h2 className="text-2xl font-bold">Game not found</h2>
          <p className="text-muted-foreground">This game doesn't exist or has been removed.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {game.status === "finished" && game.winnerId && (
        <WinnerCelebration 
          winner={game.players.find(p => p.id === game.winnerId)!}
          gameId={game.id}
        />
      )}

      <div className="container mx-auto p-4 md:p-6 max-w-7xl">
        <div className="mb-6">
          <h1 className="text-4xl md:text-5xl font-display font-black text-primary tracking-tight" data-testid="text-game-title">
            FOOTBALL 501
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Turn {game.turnNumber}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <ScoreDisplay players={game.players} currentPlayerIndex={game.currentPlayerIndex} />
            
            {game.currentQuestion && game.status === "playing" && (
              <>
                <QuestionCard question={game.currentQuestion} />
                <AnswerInput 
                  gameId={game.id} 
                  question={game.currentQuestion}
                  currentPlayer={game.players[game.currentPlayerIndex]}
                />
              </>
            )}
          </div>

          <div className="lg:col-span-1">
            <GameHistory players={game.players} />
          </div>
        </div>
      </div>
    </div>
  );
}
