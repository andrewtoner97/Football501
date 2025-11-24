import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Answer, Player, Question } from "@shared/schema";
import { CheckCircle, XCircle, AlertTriangle } from "lucide-react";

interface ResultModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: Answer;
  currentPlayer: Player;
  question: Question;
  onContinue: () => void;
}

export function ResultModal({
  open,
  onOpenChange,
  result,
  currentPlayer,
  question,
  onContinue,
}: ResultModalProps) {
  const points =
    question.category === "goals"
      ? result.stats.goals
      : result.stats.appearances;

  const isBust = result.bust || false;
  const isCheckout = result.checkout || false;
  const newScore = result.newScore !== undefined ? result.newScore : currentPlayer.score;

  const handleContinue = () => {
    onOpenChange(false);
    onContinue();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="modal-result">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            {!result.isCorrect ? (
              <>
                <XCircle className="h-6 w-6 text-destructive" />
                Invalid Answer
              </>
            ) : isBust ? (
              <>
                <AlertTriangle className="h-6 w-6 text-destructive" />
                BUST!
              </>
            ) : isCheckout ? (
              <>
                <CheckCircle className="h-6 w-6 text-primary" />
                CHECKOUT!
              </>
            ) : (
              <>
                <CheckCircle className="h-6 w-6 text-primary" />
                Correct!
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {currentPlayer.name}'s turn result
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Player Selected</div>
            <div className="text-xl font-bold" data-testid="text-result-player">
              {result.playerName}
            </div>
          </div>

          {result.isCorrect && points !== undefined && (
            <>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">
                  {question.category === "goals" ? "Goals Scored" : "Appearances Made"}
                </div>
                <div className="text-5xl font-display font-black text-primary" data-testid="text-result-points">
                  {points}
                </div>
              </div>

              <div className="p-4 rounded-lg bg-muted space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Previous Score</span>
                  <span className="text-2xl font-bold">{result.previousScore !== undefined ? result.previousScore : currentPlayer.score}</span>
                </div>
                
                {isBust ? (
                  <div className="text-center py-2">
                    <Badge variant="destructive" className="text-lg px-4 py-1">
                      BUST - Score 0
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-2">
                      {points !== undefined && points > 180
                        ? "Answer over 180 - no points scored"
                        : "Score went below -10 - no points scored"}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span className="text-sm">Points Deducted</span>
                      <span className="text-xl font-bold text-destructive">-{points}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-sm font-semibold">New Score</span>
                      <span className="text-3xl font-display font-black text-primary" data-testid="text-result-new-score">
                        {newScore}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {isCheckout && !isBust && (
                <div className="text-center p-4 bg-primary/10 rounded-lg">
                  <p className="text-lg font-bold text-primary">
                    🎯 Perfect Checkout!
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {currentPlayer.name} wins the game!
                  </p>
                </div>
              )}
            </>
          )}

          {!result.isCorrect && (
            <div className="p-4 rounded-lg bg-destructive/10">
              <p className="text-sm text-muted-foreground">
                The player you entered doesn't match the question criteria or doesn't exist in our database.
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={handleContinue} className="w-full" data-testid="button-continue">
            {isCheckout && !isBust ? "View Winner" : "Continue to Next Turn"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
