import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import type { Question, Player, Answer } from "@shared/schema";
import { ResultModal } from "@/components/result-modal";

interface AnswerInputProps {
  gameId: string;
  question: Question;
  currentPlayer: Player;
}

interface PlayerSearchResult {
  name: string;
  goals?: number;
  appearances?: number;
}

export function AnswerInput({ gameId, question, currentPlayer }: AnswerInputProps) {
  const [input, setInput] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState<Answer | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const { data: searchResults = [] } = useQuery<PlayerSearchResult[]>({
    queryKey: ["/api/players/search", { q: input.trim() }],
    enabled: input.trim().length >= 2,
  });

  const submitAnswerMutation = useMutation({
    mutationFn: async (playerName: string) => {
      const response = await apiRequest("POST", `/api/game/${gameId}/answer`, {
        playerName,
        category: question.category,
      });
      return await response.json() as Answer;
    },
    onSuccess: (data) => {
      setResult(data);
      setShowResult(true);
      setInput("");
      setShowDropdown(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSelectPlayer = (player: PlayerSearchResult) => {
    submitAnswerMutation.mutate(player.name);
  };

  return (
    <>
      <Card className="p-6" data-testid="card-answer-input">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold" data-testid="text-input-label">
              {currentPlayer.name}'s Answer
            </label>
            
            <div className="relative">
              <Input
                ref={inputRef}
                placeholder="Start typing a player name..."
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (e.target.value.length >= 2) {
                    setShowDropdown(true);
                  } else {
                    setShowDropdown(false);
                  }
                }}
                onFocus={() => {
                  if (input.length >= 2) {
                    setShowDropdown(true);
                  }
                }}
                className="h-14 text-lg"
                data-testid="input-player-answer"
                autoComplete="off"
                disabled={submitAnswerMutation.isPending}
              />
              
              {showDropdown && input.trim().length >= 2 && (
                <div className="absolute top-full left-0 right-0 bg-background border border-input rounded-md shadow-lg z-50 mt-1 max-h-64 overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                      No players found.
                    </div>
                  ) : (
                    searchResults.map((player, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectPlayer(player)}
                        onMouseDown={(e) => e.preventDefault()}
                        className="w-full text-left px-4 py-3 hover:bg-accent hover:text-accent-foreground transition-colors border-b last:border-b-0"
                        data-testid={`option-player-${idx}`}
                      >
                        <span className="font-medium">{player.name}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Type a player name and click from the dropdown to submit
          </p>
        </div>
      </Card>

      {result && (
        <ResultModal
          open={showResult}
          onOpenChange={setShowResult}
          result={result}
          currentPlayer={currentPlayer}
          question={question}
          onContinue={() => {
            queryClient.invalidateQueries({ queryKey: ["/api/game", gameId] });
          }}
        />
      )}
    </>
  );
}
