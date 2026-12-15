import type { Character, Message, Scenario } from "./GlobalStore";

// A campaign saved in this browser (localStorage), independent of any live
// relay room. Room codes and host tokens are left out on purpose: a room
// expires, so a loaded game starts a new one.
// Player and GM chat only (not AI output). `from` is kept as sent, but its
// client number only means something in the room it was sent in, so the
// sender's name is saved alongside it.
export type SavedMessage = Message & { senderName: string };

export type SavedGame = {
  savedAt: number;
  scenario: Scenario;
  players: Character[];
  messages: SavedMessage[];
};

const KEY = "savedGame";

function senderName(from: string, characters: Character[]): string {
  if (!from.startsWith("client")) return "GM";
  const id = Number(from.slice(6));
  return characters.find((c) => c.clientId === id)?.name || `Player ${id}`;
}

export function saveGame(
  scenario: Scenario,
  characters: Character[],
  messages: Message[]
): SavedGame {
  const saved: SavedGame = {
    savedAt: Date.now(),
    scenario,
    // clientId is the relay's player number for this room only, so it is not saved
    players: characters.map((character) => {
      const player = { ...character };
      delete player.clientId;
      return player;
    }),
    messages: messages.map((message) => ({
      ...message,
      senderName: message.senderName ?? senderName(message.from, characters),
    })),
  };
  localStorage.setItem(KEY, JSON.stringify(saved));
  return saved;
}

export function loadSavedGame(): SavedGame | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    // Saves made before chat was included have no messages
    return saved ? { messages: [], ...saved } : null;
  } catch {
    return null;
  }
}