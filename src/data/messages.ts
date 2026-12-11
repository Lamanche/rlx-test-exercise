import type { ChatMessage } from "../types";
import { samplePlayers } from "./players";

const [robin, mari, jaan, priya, tom] = samplePlayers;

export const sampleMessages: ChatMessage[] = [
  { author: mari, text: "Good luck everyone!" },
  { author: jaan, text: "One number away on the top row." },
  { author: robin, text: "Just joined. Which round is this?" },
  { author: tom, text: "Round three. Mari won the last one." },
  { author: priya, text: "G 59 again? I needed G 58." },
];
