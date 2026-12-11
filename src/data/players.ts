import type { Player } from "../types";

export const currentPlayer: Player = { id: "player-1", name: "Robin" };

export const samplePlayers: Player[] = [
  currentPlayer,
  { id: "player-2", name: "Mari" },
  { id: "player-3", name: "Jaan" },
  { id: "player-4", name: "Priya" },
  { id: "player-5", name: "Tom" },
];
