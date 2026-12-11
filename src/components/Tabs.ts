import { createElement } from "../helpers/dom";
import type { TabItem } from "../types";

const FOCUSABLE_SELECTOR =
  "a[href], button, input, select, textarea, [tabindex]";

export class Tabs {
  readonly container: HTMLDivElement;
  private readonly tabs: HTMLButtonElement[];
  private readonly panels: HTMLDivElement[];
  private selectedIndex = 0;

  constructor(
    private readonly items: TabItem[],
    label: string,
  ) {
    this.tabs = items.map((item) =>
      createElement("button", {
        className: "tabs__tab",
        text: item.label,
        attributes: {
          type: "button",
          role: "tab",
          id: `${item.id}-tab`,
          "aria-controls": `${item.id}-panel`,
        },
      }),
    );
    this.panels = items.map((item) => this.createPanel(item));

    const tabList = createElement("div", {
      className: "tabs__list",
      attributes: { role: "tablist", "aria-label": label },
    });
    tabList.append(...this.tabs);
    tabList.addEventListener("keydown", (event) => this.handleKeydown(event));
    this.tabs.forEach((tab, index) =>
      tab.addEventListener("click", () => this.select(index)),
    );

    this.container = createElement("div", { className: "tabs" });
    this.container.append(tabList, ...this.panels);
    this.select(0);
  }

  get selectedId(): string {
    return this.items[this.selectedIndex].id;
  }

  focusSelectedTab(): void {
    this.tabs[this.selectedIndex].focus();
  }

  private createPanel(item: TabItem): HTMLDivElement {
    const panel = createElement("div", {
      className: "tabs__panel",
      attributes: {
        role: "tabpanel",
        id: `${item.id}-panel`,
        "aria-labelledby": `${item.id}-tab`,
      },
    });
    panel.append(item.content);

    // A panel without focusable content must be a tab stop itself, or keyboard users cannot reach it.
    if (!item.content.querySelector(FOCUSABLE_SELECTOR)) {
      panel.tabIndex = 0;
    }

    return panel;
  }

  private select(index: number): void {
    this.selectedIndex = index;
    this.tabs.forEach((tab, tabIndex) => {
      const isSelected = tabIndex === index;

      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      this.panels[tabIndex].hidden = !isSelected;
    });
  }

  private handleKeydown(event: KeyboardEvent): void {
    const lastIndex = this.tabs.length - 1;
    const targetIndexByKey: Record<string, number> = {
      ArrowRight: this.selectedIndex === lastIndex ? 0 : this.selectedIndex + 1,
      ArrowLeft: this.selectedIndex === 0 ? lastIndex : this.selectedIndex - 1,
      Home: 0,
      End: lastIndex,
    };
    const targetIndex = targetIndexByKey[event.key];

    if (targetIndex === undefined) {
      return;
    }

    event.preventDefault();
    this.select(targetIndex);
    this.focusSelectedTab();
  }
}
