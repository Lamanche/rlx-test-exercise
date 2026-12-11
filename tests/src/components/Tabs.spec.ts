import { screen } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { Tabs } from "../../../src/components/Tabs";
import type { TabItem } from "../../../src/types";

function createItem(label: string, contentTag: "p" | "button" = "p"): TabItem {
  const content = document.createElement("div");
  const child = document.createElement(contentTag);
  child.textContent = `${label} content`;
  content.append(child);

  return { id: label.toLowerCase(), label, content };
}

function renderTabs(
  items = [createItem("One"), createItem("Two"), createItem("Three")],
) {
  const tabs = new Tabs(items, "Sample views");
  document.body.append(tabs.container);

  return {
    tabs,
    user: userEvent.setup(),
    getTab: (name: string) => screen.getByRole("tab", { name }),
    getSelectedTab: () => screen.getByRole("tab", { selected: true }),
    getVisiblePanel: () => screen.getByRole("tabpanel"),
  };
}

describe("Tabs", () => {
  test("renders a labelled tab list with one tab per item", () => {
    renderTabs();

    expect(screen.getByRole("tablist", { name: "Sample views" })).toBeTruthy();
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "One",
      "Two",
      "Three",
    ]);
  });

  test("starts on the first tab and shows only its page", () => {
    const { tabs, getSelectedTab, getVisiblePanel } = renderTabs();

    expect(getSelectedTab().textContent).toBe("One");
    expect(getVisiblePanel().textContent).toBe("One content");
    expect(tabs.selectedId).toBe("one");
  });

  test("links every tab to the page it controls", () => {
    const { getTab } = renderTabs();
    const tab = getTab("Two");
    const panel = document.getElementById(
      tab.getAttribute("aria-controls") ?? "",
    );

    expect(panel?.getAttribute("role")).toBe("tabpanel");
    expect(panel?.getAttribute("aria-labelledby")).toBe(tab.id);
    expect(panel?.textContent).toBe("Two content");
  });

  test("shows the page of a tab when it is clicked", async () => {
    const { tabs, user, getTab, getSelectedTab, getVisiblePanel } =
      renderTabs();

    await user.click(getTab("Three"));

    expect(getSelectedTab().textContent).toBe("Three");
    expect(getVisiblePanel().textContent).toBe("Three content");
    expect(tabs.selectedId).toBe("three");
  });

  test("keeps only the selected tab in the Tab sequence", async () => {
    const { user, getTab, getVisiblePanel } = renderTabs();

    await user.click(getTab("Two"));
    getTab("Two").blur();
    await user.tab();
    expect(document.activeElement).toBe(getTab("Two"));

    await user.tab();
    expect(document.activeElement).toBe(getVisiblePanel());
  });

  test("moves to the next and previous tab with the arrow keys", async () => {
    const { user, getTab, getVisiblePanel } = renderTabs();

    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(getTab("Two"));
    expect(getVisiblePanel().textContent).toBe("Two content");

    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(getTab("One"));
    expect(getVisiblePanel().textContent).toBe("One content");
  });

  test("wraps around at both ends of the tab list", async () => {
    const { user, getTab } = renderTabs();

    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(getTab("Three"));

    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(getTab("One"));
  });

  test("jumps to the last and first tab with End and Home", async () => {
    const { user, getTab, getSelectedTab } = renderTabs();

    await user.tab();
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(getTab("Three"));
    expect(getSelectedTab()).toBe(getTab("Three"));

    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(getTab("One"));
    expect(getSelectedTab()).toBe(getTab("One"));
  });

  test("ignores keys that are not part of the tab pattern", async () => {
    const { user, getTab, getSelectedTab } = renderTabs();

    await user.tab();
    await user.keyboard("{ArrowDown}a");

    expect(getSelectedTab()).toBe(getTab("One"));
    expect(document.activeElement).toBe(getTab("One"));
  });

  test("makes a page a tab stop only when it has nothing focusable inside", async () => {
    const { user, getTab, getVisiblePanel } = renderTabs([
      createItem("Static"),
      createItem("Interactive", "button"),
    ]);

    expect(getVisiblePanel().tabIndex).toBe(0);

    await user.click(getTab("Interactive"));
    expect(getVisiblePanel().hasAttribute("tabindex")).toBe(false);
  });

  test("can move focus to the selected tab on request", async () => {
    const { tabs, user, getTab } = renderTabs();

    await user.click(getTab("Two"));
    getTab("Two").blur();
    tabs.focusSelectedTab();

    expect(document.activeElement).toBe(getTab("Two"));
  });
});
