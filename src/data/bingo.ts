import type { BingoGame } from "../types";

export const bingoGame: BingoGame = {
  columns: ["B", "I", "N", "G", "O"],
  rows: [
    ["5", "18", "33", "48", "64"],
    ["12", "22", "41", "52", "71"],
    ["9", "27", "Free", "59", "67"],
    ["3", "16", "38", "46", "75"],
    ["14", "30", "44", "55", "61"],
  ],
  marked: ["Free", "59", "12", "33", "64", "22", "16"],
  calledNumbers: ["G 59", "B 12", "N 33", "O 64", "I 22", "I 16"],
};
