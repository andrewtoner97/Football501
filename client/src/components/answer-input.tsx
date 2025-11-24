import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Send, Loader2 } from "lucide-react";
import type { Question, Player, Answer } from "@shared/schema";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerSearchResult | null>(null);
  const [open, setOpen] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState<Answer | null>(null);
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
      setSelectedPlayer(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const playerName = selectedPlayer?.name || input.trim();
    if (!playerName) {
      toast({
        title: "No player selected",
        description: "Please enter a player name",
        variant: "destructive",
      });
      return;
    }

    submitAnswerMutation.mutate(playerName);
  };

  const handleSelectPlayer = (player: PlayerSearchResult) => {
    setSelectedPlayer(player);
    setInput(player.name);
    setOpen(false);
  };

  return (
    <>
      <Card className="p-6" data-testid="card-answer-input">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold" data-testid="text-input-label">
              {currentPlayer.name}'s Answer
            </label>
            
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <div className="relative">
                  <Input
                    placeholder="Start typing a player name..."
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      setSelectedPlayer(null);
                      if (e.target.value.length >= 2) {
                        setOpen(true);
                      }
                    }}
                    className="h-14 text-lg pr-24"
                    data-testid="input-player-answer"
                    autoComplete="off"
                    disabled={submitAnswerMutation.isPending}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!input.trim() || submitAnswerMutation.isPending}
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                    data-testid="button-submit-answer"
                  >
                    {submitAnswerMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search players..." value={input} />
                  <CommandList>
                    <CommandEmpty>No players found.</CommandEmpty>
                    <CommandGroup>
                      {searchResults.map((player, idx) => (
                        <CommandItem
                          key={idx}
                          value={player.name}
                          onSelect={() => handleSelectPlayer(player)}
                          className="cursor-pointer"
                          data-testid={`option-player-${idx}`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="font-medium">{player.name}</span>
                            <span className="text-sm text-muted-foreground">
                              {question.category === "goals" && player.goals !== undefined
                                ? `${player.goals} goals`
                                : question.category === "appearances" && player.appearances !== undefined
                                ? `${player.appearances} apps`
                                : ""}
                            </span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {selectedPlayer && (
            <div className="p-4 bg-muted rounded-lg" data-testid="card-selected-player">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{selectedPlayer.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {question.category === "goals" && selectedPlayer.goals !== undefined
                      ? `${selectedPlayer.goals} Premier League goals`
                      : question.category === "appearances" && selectedPlayer.appearances !== undefined
                      ? `${selectedPlayer.appearances} Premier League appearances`
                      : "Statistics available"}
                  </p>
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Press Enter or click send to submit your answer
          </p>
        </form>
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
