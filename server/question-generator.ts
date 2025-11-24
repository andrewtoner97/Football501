import { randomUUID } from "crypto";
import type { Question } from "@shared/schema";
import { clubs, nationalities } from "./football-data";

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
    const club = clubs[Math.floor(Math.random() * clubs.length)];
    questionText = questionText.replace("{club}", club);
    filter = { club };
  } else if (template.filterType === "nationality") {
    const nationality = nationalities[Math.floor(Math.random() * nationalities.length)];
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
