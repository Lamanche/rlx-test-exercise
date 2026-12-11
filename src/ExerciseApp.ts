import { BingoCard } from "./components/BingoCard";
import { ChatPanel } from "./components/ChatPanel";
import { bingoGame } from "./data/bingo";
import { sampleMessages } from "./data/messages";
import { currentPlayer, samplePlayers } from "./data/players";
import { createElement } from "./helpers/dom";

const MAIN_ID = "main-content";

export class ExerciseApp {
  readonly container: HTMLDivElement;
  private readonly chatPanel: ChatPanel;
  private readonly chatToggle: HTMLButtonElement;

  constructor() {
    this.chatPanel = new ChatPanel({
      players: samplePlayers,
      messages: sampleMessages,
      currentPlayer,
      onCloseRequest: () => this.setChatOpen(false),
    });
    this.chatToggle = createElement("button", {
      className: "button",
      text: "Chat",
      attributes: {
        type: "button",
        "aria-expanded": "false",
        "aria-controls": this.chatPanel.container.id,
      },
    });
    this.chatToggle.addEventListener("click", () =>
      this.setChatOpen(!this.chatPanel.isOpen),
    );

    this.container = createElement("div", { className: "exerciseApp" });
    this.container.append(
      createElement("a", {
        className: "skipLink",
        text: "Skip to main content",
        attributes: { href: `#${MAIN_ID}` },
      }),
      this.createHeader(),
      this.createMain(),
      this.chatPanel.container,
    );
  }

  private createHeader(): HTMLElement {
    const header = createElement("header", { className: "appHeader" });
    header.append(
      createElement("h1", {
        className: "appHeader__title",
        text: "Bingo night",
      }),
      this.chatToggle,
    );

    return header;
  }

  private createMain(): HTMLElement {
    const main = createElement("main", {
      className: "appMain",
      attributes: { id: MAIN_ID, tabindex: "-1" },
    });
    main.append(new BingoCard(bingoGame).container);

    return main;
  }

  private setChatOpen(isOpen: boolean): void {
    this.chatToggle.setAttribute("aria-expanded", String(isOpen));

    if (isOpen) {
      this.chatPanel.open();
    } else {
      this.chatPanel.close();
      this.chatToggle.focus();
    }
  }
}
