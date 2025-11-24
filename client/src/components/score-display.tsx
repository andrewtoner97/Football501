import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";
import type { Player } from "@shared/schema";

interface ScoreDisplayProps {
  players: Player[];
  currentPlayerIndex: number;
}

export function ScoreDisplay({ players, currentPlayerIndex }: ScoreDisplayProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {players.map((player, index) => {
        const isActive = index === currentPlayerIndex;
        const lastAnswer = player.answers[player.answers.length - 1];
        
        return (
          <Card
            key={player.id}
            className={`p-6 transition-all ${
              isActive
                ? "ring-2 ring-primary shadow-lg"
                : ""
            }`}
            data-testid={`card-player-${player.id}`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold truncate" data-testid={`text-player-name-${player.id}`}>
                  {player.name}
                </h3>
                {isActive && (
                  <Badge variant="default" className="ml-2" data-testid={`badge-active-${player.id}`}>
                    Active
                  </Badge>
                )}
              </div>

              <div className="space-y-1">
                <div className="text-6xl font-display font-black text-primary leading-none" data-testid={`text-score-${player.id}`}>
                  {player.score}
                </div>
                <p className="text-sm text-muted-foreground">
                  {player.score > 0 ? `${player.score} to go` : player.score === 0 ? "Perfect!" : `${Math.abs(player.score)} over`}
                </p>
              </div>

              {lastAnswer && (
                <div className="pt-3 border-t text-sm space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Last turn:</span>
                    {lastAnswer.bust ? (
                      <Badge variant="destructive" className="text-xs font-bold">BUST!</Badge>
                    ) : (
                      <span className="font-bold text-primary">
                        -{lastAnswer.pointsScored}
                      </span>
                    )}
                  </div>
                  <p className="text-muted-foreground truncate text-xs">
                    {lastAnswer.playerName}
                  </p>
                </div>
              )}

              {player.score <= 0 && player.score >= -10 && (
                <div className="flex items-center gap-2 text-primary font-bold">
                  <Trophy className="h-4 w-4" />
                  <span className="text-sm">Winner!</span>
                </div>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
