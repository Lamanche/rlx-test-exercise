export interface Player {
  id: string;
  name: string;
}

export interface ChatMessage {
  author: Player;
  text: string;
}

export type FontSize = "default" | "large";

export interface TabItem {
  id: string;
  label: string;
  content: HTMLElement;
}

export interface BingoGame {
  columns: string[];
  rows: string[][];
  marked: string[];
  calledNumbers: string[];
}

export interface ChatPanelOptions {
  players: Player[];
  messages: ChatMessage[];
  currentPlayer: Player;
  onCloseRequest: () => void;
}

export interface ElementOptions {
  className?: string;
  text?: string;
  attributes?: Record<string, string>;
}
