import { createElement } from "../helpers/dom";
import type { FontSize } from "../types";

export class FontSizeToggle {
  readonly container: HTMLButtonElement;

  constructor(onChange: (size: FontSize) => void) {
    this.container = createElement("button", {
      className: "button",
      text: "Large text",
      attributes: { type: "button", "aria-pressed": "false" },
    });

    this.container.addEventListener("click", () => {
      const isLarge = this.container.getAttribute("aria-pressed") !== "true";

      this.container.setAttribute("aria-pressed", String(isLarge));
      onChange(isLarge ? "large" : "default");
    });
  }
}
