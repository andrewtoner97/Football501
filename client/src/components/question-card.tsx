import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Question } from "@shared/schema";

interface QuestionCardProps {
  question: Question;
}

export function QuestionCard({ question }: QuestionCardProps) {
  const getCategoryLabel = () => {
    if (question.category === "goals") return "Goals Scored";
    if (question.category === "appearances") return "Appearances Made";
    return question.category;
  };

  const getFilterText = () => {
    if (!question.filter) return null;
    if (question.filter.club) return `for ${question.filter.club}`;
    if (question.filter.nationality) return `by ${question.filter.nationality} players`;
    return null;
  };

  return (
    <Card className="p-8 md:p-12 bg-gradient-to-br from-card to-card/50" data-testid="card-question">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="secondary" className="text-sm font-semibold" data-testid="badge-category">
            {getCategoryLabel()}
          </Badge>
          {getFilterText() && (
            <Badge variant="outline" className="text-sm" data-testid="badge-filter">
              {getFilterText()}
            </Badge>
          )}
        </div>

        <div>
          <h2 className="text-3xl md:text-4xl font-bold leading-tight" data-testid="text-question">
            {question.text}
          </h2>
        </div>

        <div className="pt-4 border-t">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Remember:</span> Answers over 180 will BUST (0 points). 
            To checkout, reach between 0 and -10.
          </p>
        </div>
      </div>
    </Card>
  );
}
