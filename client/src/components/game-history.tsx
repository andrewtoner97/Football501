import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Player } from "@shared/schema";

interface GameHistoryProps {
  players: Player[];
}

export function GameHistory({ players }: GameHistoryProps) {
  const allAnswers = players.flatMap((player) =>
    player.answers.map((answer) => ({
      ...answer,
      playerDisplayName: player.name,
    }))
  );

  const recentAnswers = allAnswers.slice(-10).reverse();

  if (recentAnswers.length === 0) {
    return (
      <Card className="p-6" data-testid="card-game-history">
        <h3 className="font-bold text-lg mb-4">Game History</h3>
        <p className="text-sm text-muted-foreground text-center py-8">
          No answers yet. Start playing!
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6" data-testid="card-game-history">
      <h3 className="font-bold text-lg mb-4">Recent Answers</h3>
      <ScrollArea className="h-[500px] pr-4">
        <div className="space-y-3">
          {recentAnswers.map((answer, idx) => (
            <div
              key={idx}
              className="p-4 rounded-lg bg-muted/50 space-y-2"
              data-testid={`history-item-${idx}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm" data-testid={`history-player-${idx}`}>
                  {answer.playerDisplayName}
                </span>
                {answer.bust ? (
                  <Badge variant="destructive" className="text-xs">BUST</Badge>
                ) : (
                  <span className="text-primary font-bold text-sm">
                    -{answer.pointsScored}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground truncate" data-testid={`history-answer-${idx}`}>
                {answer.playerName}
              </p>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {answer.questionText}
              </p>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
}
