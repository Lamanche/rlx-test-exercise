import { createElement } from "../helpers/dom";
import { normalizeMessageText } from "../helpers/message";

const INPUT_ID = "chat-message-input";
const MAX_MESSAGE_LENGTH = 200;

export class MessageForm {
  readonly container: HTMLFormElement;
  private readonly input: HTMLInputElement;

  constructor(onSend: (text: string) => void) {
    this.container = createElement("form", { className: "messageForm" });
    this.input = createElement("input", {
      className: "messageForm__input",
      attributes: {
        id: INPUT_ID,
        type: "text",
        name: "message",
        autocomplete: "off",
        maxlength: String(MAX_MESSAGE_LENGTH),
      },
    });
    this.container.append(
      createElement("label", {
        className: "messageForm__label",
        text: "Message",
        attributes: { for: INPUT_ID },
      }),
      this.input,
      createElement("button", {
        className: "button button--primary",
        text: "Send",
        attributes: { type: "submit" },
      }),
    );

    this.container.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = normalizeMessageText(this.input.value);

      if (text) {
        onSend(text);
        this.input.value = "";
      }

      this.focus();
    });
  }

  focus(): void {
    this.input.focus();
  }
}
