import { randomUUID } from "crypto";
import type { Question } from "@shared/schema";
import { 
  getValidClubsForGoals,
  getValidClubsForAppearances,
  getValidNationalitiesForGoals,
  getValidNationalitiesForAppearances
} from "./football-data";

const goalQuestionTemplates = [
  { text: "Goals scored in the Premier League", filter: null },
  { text: "Premier League goals for {club}", filterType: "club" as const },
  { text: "Premier League goals by {nationality} players", filterType: "nationality" as const },
];

const appearanceQuestionTemplates = [
  { text: "Appearances in the Premier League", filter: null },
  { text: "Premier League appearances for {club}", filterType: "club" as const },
  { text: "Premier League appearances by {nationality} players", filterType: "nationality" as const },
];

export function generateRandomQuestion(): Question {
  const category = Math.random() < 0.5 ? "goals" : "appearances";
  const templates = category === "goals" ? goalQuestionTemplates : appearanceQuestionTemplates;
  
  const template = templates[Math.floor(Math.random() * templates.length)];
  
  let questionText = template.text;
  let filter: Question["filter"] = undefined;

  if (template.filterType === "club") {
    // Use whitelisted clubs based on category (lazy-evaluated after player data loads)
    const validClubs = category === "goals" ? getValidClubsForGoals() : getValidClubsForAppearances();
    
    if (validClubs.length === 0) {
      // Fallback to unfiltered question if no valid clubs
      console.warn('[Question Generator] No valid clubs available, falling back to unfiltered question');
      const unfilteredTemplate = templates.find(t => t.filter === null);
      if (unfilteredTemplate) {
        return {
          id: randomUUID(),
          text: unfilteredTemplate.text,
          category,
          filter: undefined,
        };
      }
    }
    
    const club = validClubs[Math.floor(Math.random() * validClubs.length)];
    questionText = questionText.replace("{club}", club);
    filter = { club };
  } else if (template.filterType === "nationality") {
    // Use whitelisted nationalities based on category (lazy-evaluated after player data loads)
    const validNationalities = category === "goals" ? getValidNationalitiesForGoals() : getValidNationalitiesForAppearances();
    
    if (validNationalities.length === 0) {
      // Fallback to unfiltered question if no valid nationalities
      console.warn('[Question Generator] No valid nationalities available, falling back to unfiltered question');
      const unfilteredTemplate = templates.find(t => t.filter === null);
      if (unfilteredTemplate) {
        return {
          id: randomUUID(),
          text: unfilteredTemplate.text,
          category,
          filter: undefined,
        };
      }
    }
    
    const nationality = validNationalities[Math.floor(Math.random() * validNationalities.length)];
    questionText = questionText.replace("{nationality}", nationality);
    filter = { nationality };
  }

  return {
    id: randomUUID(),
    text: questionText,
    category,
    filter,
  };
}
