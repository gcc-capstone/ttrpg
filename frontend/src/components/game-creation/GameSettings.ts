export type GameSettings = {
  gameName: string;
  threat: string;
  goal: string;
  objectItem: string;
  consequence: string;
  playerCount: number;
  gameLength: string;
  difficulty: string;
  maturity: string;
  tone: string;
};

export const initialSettings: GameSettings = {
  gameName: "",
  threat: "",
  goal: "",
  objectItem: "",
  consequence: "",
  playerCount: 4,
  gameLength: "Short Campaign",
  difficulty: "Normal",
  maturity: "Teen",
  tone: "",
};