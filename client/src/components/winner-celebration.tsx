import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trophy, Home } from "lucide-react";
import type { Player } from "@shared/schema";

interface WinnerCelebrationProps {
  winner: Player;
  gameId: string;
}

export function WinnerCelebration({ winner }: WinnerCelebrationProps) {
  const [, setLocation] = useLocation();

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-lg" data-testid="modal-winner">
        <DialogHeader>
          <div className="flex justify-center mb-4">
            <div className="relative">
              <Trophy className="h-24 w-24 text-primary" />
              <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
            </div>
          </div>
          <DialogTitle className="text-4xl font-display font-black text-center">
            WINNER!
          </DialogTitle>
          <DialogDescription className="text-center text-lg">
            Congratulations to the champion
          </DialogDescription>
        </DialogHeader>

        <div className="py-8 text-center space-y-6">
          <div className="space-y-2">
            <div className="text-3xl font-bold" data-testid="text-winner-name">
              {winner.name}
            </div>
            <div className="text-sm text-muted-foreground">
              checked out with a perfect finish!
            </div>
          </div>

          <div className="p-6 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5">
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">Final Score</div>
              <div className="text-6xl font-display font-black text-primary" data-testid="text-winner-score">
                {winner.score}
              </div>
              <div className="text-sm text-muted-foreground">
                {winner.answers.length} turns played
              </div>
            </div>
          </div>

          <div className="pt-4">
            <p className="text-sm text-muted-foreground">
              What an amazing game! 🎯
            </p>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-col gap-2">
          <Button
            onClick={() => setLocation("/")}
            className="w-full"
            data-testid="button-new-game"
          >
            <Home className="h-4 w-4 mr-2" />
            New Game
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
