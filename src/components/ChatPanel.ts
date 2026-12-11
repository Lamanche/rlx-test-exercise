import { createElement } from "../helpers/dom";
import type { ChatPanelOptions, FontSize } from "../types";
import { FontSizeToggle } from "./FontSizeToggle";
import { MessageForm } from "./MessageForm";
import { MessageList } from "./MessageList";
import { PlayerList } from "./PlayerList";
import { Tabs } from "./Tabs";

const PANEL_ID = "chat-panel";
const HEADING_ID = "chat-panel-heading";
const MESSAGES_TAB_ID = "messages";
const PLAYERS_TAB_ID = "players";
const DEFAULT_FONT_SIZE: FontSize = "default";

export class ChatPanel {
  readonly container: HTMLElement;
  private readonly messageList: MessageList;
  private readonly messageForm: MessageForm;
  private readonly tabs: Tabs;

  constructor({
    players,
    messages,
    currentPlayer,
    onCloseRequest,
  }: ChatPanelOptions) {
    this.messageList = new MessageList(messages, currentPlayer);
    this.messageForm = new MessageForm((text) =>
      this.messageList.add({ author: currentPlayer, text }),
    );

    const messagesPage = createElement("div", { className: "chatPanel__page" });
    messagesPage.append(this.messageList.container, this.messageForm.container);

    this.tabs = new Tabs(
      [
        { id: MESSAGES_TAB_ID, label: "Chat", content: messagesPage },
        {
          id: PLAYERS_TAB_ID,
          label: "Players",
          content: new PlayerList(players, currentPlayer).container,
        },
      ],
      "Chat views",
    );

    this.container = createElement("aside", {
      className: "chatPanel",
      attributes: {
        id: PANEL_ID,
        "aria-labelledby": HEADING_ID,
        "data-font-size": DEFAULT_FONT_SIZE,
      },
    });
    this.setHidden(true);
    this.container.append(
      this.createHeader(onCloseRequest),
      this.tabs.container,
    );
    this.container.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        onCloseRequest();
      }
    });
  }

  get isOpen(): boolean {
    return !this.container.hidden;
  }

  open(): void {
    this.setHidden(false);
    this.messageList.scrollToLatest();

    if (this.tabs.selectedId === MESSAGES_TAB_ID) {
      this.messageForm.focus();
    } else {
      this.tabs.focusSelectedTab();
    }
  }

  close(): void {
    this.setHidden(true);
  }

  private setHidden(isHidden: boolean): void {
    this.container.hidden = isHidden;
    // The panel stays rendered while it fades out; inert keeps focus and screen readers out of it meanwhile.
    this.container.inert = isHidden;
  }

  private createHeader(onCloseRequest: () => void): HTMLDivElement {
    const header = createElement("div", { className: "chatPanel__header" });
    const fontSizeToggle = new FontSizeToggle((size) => {
      this.container.dataset.fontSize = size;
    });
    const closeButton = createElement("button", {
      className: "button button--icon",
      attributes: { type: "button", "aria-label": "Close chat" },
    });

    closeButton.append(
      createElement("span", {
        className: "closeIcon",
        attributes: { "aria-hidden": "true" },
      }),
    );
    closeButton.addEventListener("click", onCloseRequest);
    header.append(
      createElement("h2", {
        className: "chatPanel__title",
        text: "Room chat",
        attributes: { id: HEADING_ID },
      }),
      fontSizeToggle.container,
      closeButton,
    );

    return header;
  }
}
