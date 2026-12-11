import { createElement } from "../helpers/dom";
import type { ChatMessage, Player } from "../types";

export class MessageList {
  readonly container: HTMLDivElement;
  private readonly list: HTMLOListElement;

  constructor(
    messages: ChatMessage[],
    private readonly currentPlayer: Player,
  ) {
    this.container = createElement("div", {
      className: "messageList",
      attributes: {
        role: "log",
        "aria-live": "polite",
        "aria-label": "Chat messages",
        tabindex: "0",
      },
    });
    this.list = createElement("ol", {
      className: "messageList__items",
      attributes: { role: "list" },
    });
    this.container.append(this.list);

    messages.forEach((message) => this.add(message));
  }

  add(message: ChatMessage): void {
    const item = createElement("li", { className: "message" });

    if (message.author.id === this.currentPlayer.id) {
      item.classList.add("message--own");
    }

    item.append(
      createElement("span", {
        className: "message__author",
        text: message.author.name,
      }),
      createElement("p", { className: "message__text", text: message.text }),
    );
    this.list.append(item);
    this.scrollToLatest();
  }

  scrollToLatest(): void {
    this.container.scrollTop = this.container.scrollHeight;
  }
}
