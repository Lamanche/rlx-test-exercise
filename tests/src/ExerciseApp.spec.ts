import { screen, within } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { ExerciseApp } from "../../src/components";

function renderApp() {
  document.body.append(new ExerciseApp().container);

  return { user: userEvent.setup() };
}

const getChatToggle = () => screen.getByRole("button", { name: "Chat" });
const getPanel = () => screen.getByRole("complementary", { name: "Room chat" });
const queryPanel = () =>
  screen.queryByRole("complementary", { name: "Room chat" });
const getInput = () =>
  screen.getByRole<HTMLInputElement>("textbox", { name: "Message" });
const getMessages = () =>
  within(screen.getByRole("log")).getAllByRole("listitem");

describe("ExerciseApp", () => {
  describe("page structure", () => {
    test("renders the page landmarks and the page heading", () => {
      renderApp();

      expect(screen.getByRole("banner")).toBeTruthy();
      expect(screen.getByRole("main")).toBeTruthy();
      expect(
        screen.getByRole("heading", { level: 1, name: "Bingo night" }),
      ).toBeTruthy();
    });

    test("offers a skip link to the main content as the first focusable element", async () => {
      const { user } = renderApp();

      await user.tab();

      const skipLink = screen.getByRole("link", {
        name: "Skip to main content",
      });
      const main = screen.getByRole("main");
      expect(document.activeElement).toBe(skipLink);
      expect(skipLink.getAttribute("href")).toBe(`#${main.id}`);
      expect(main.getAttribute("tabindex")).toBe("-1");
    });
  });

  describe("opening and closing the chat", () => {
    test("starts with the chat closed", () => {
      renderApp();

      expect(queryPanel()).toBeNull();
      expect(getChatToggle().getAttribute("aria-expanded")).toBe("false");
    });

    test("opens the chat from the toggle and moves focus to the message field", async () => {
      const { user } = renderApp();

      await user.click(getChatToggle());

      expect(getChatToggle().getAttribute("aria-expanded")).toBe("true");
      expect(getChatToggle().getAttribute("aria-controls")).toBe(getPanel().id);
      expect(document.activeElement).toBe(getInput());
    });

    test("shows the sample messages once open", async () => {
      const { user } = renderApp();

      await user.click(getChatToggle());

      expect(getMessages()).toHaveLength(5);
    });

    test("closes from the close button and returns focus to the toggle", async () => {
      const { user } = renderApp();

      await user.click(getChatToggle());
      await user.click(screen.getByRole("button", { name: "Close chat" }));

      expect(queryPanel()).toBeNull();
      expect(getChatToggle().getAttribute("aria-expanded")).toBe("false");
      expect(document.activeElement).toBe(getChatToggle());
    });

    test("closes with Escape and returns focus to the toggle", async () => {
      const { user } = renderApp();

      await user.click(getChatToggle());
      await user.keyboard("{Escape}");

      expect(queryPanel()).toBeNull();
      expect(getChatToggle().getAttribute("aria-expanded")).toBe("false");
      expect(document.activeElement).toBe(getChatToggle());
    });

    test("closes when the toggle is used again", async () => {
      const { user } = renderApp();

      await user.click(getChatToggle());
      await user.click(getChatToggle());

      expect(queryPanel()).toBeNull();
      expect(getChatToggle().getAttribute("aria-expanded")).toBe("false");
    });

    test("can be reopened after closing", async () => {
      const { user } = renderApp();

      await user.click(getChatToggle());
      await user.click(screen.getByRole("button", { name: "Close chat" }));
      await user.click(getChatToggle());

      expect(getPanel()).toBeTruthy();
      expect(document.activeElement).toBe(getInput());
    });
  });

  describe("keyboard only", () => {
    test("opens the chat, sends a message and closes it without a mouse", async () => {
      const { user } = renderApp();

      await user.tab();
      await user.tab();
      expect(document.activeElement).toBe(getChatToggle());

      await user.keyboard("{Enter}");
      await user.keyboard("Bingo!{Enter}");

      const messages = getMessages();
      expect(
        within(messages[messages.length - 1]).getByText("Bingo!"),
      ).toBeTruthy();
      expect(getInput().value).toBe("");
      expect(document.activeElement).toBe(getInput());

      await user.keyboard("{Escape}");
      expect(queryPanel()).toBeNull();
      expect(document.activeElement).toBe(getChatToggle());
    });

    test("follows the visual order when tabbing through the open chat", async () => {
      const { user } = renderApp();
      const visitedByTab: (Element | null)[] = [];

      await user.click(getChatToggle());
      getChatToggle().focus();
      for (let stop = 0; stop < 6; stop++) {
        await user.tab();
        visitedByTab.push(document.activeElement);
      }

      expect(visitedByTab).toEqual([
        screen.getByRole("button", { name: "Large text" }),
        screen.getByRole("button", { name: "Close chat" }),
        screen.getByRole("tab", { name: "Chat" }),
        screen.getByRole("log"),
        getInput(),
        screen.getByRole("button", { name: "Send" }),
      ]);
    });

    test("skips the closed chat when tabbing", async () => {
      const { user } = renderApp();

      getChatToggle().focus();
      await user.tab();

      expect(document.activeElement).toBe(document.body);
    });
  });

  describe("state after closing", () => {
    test("keeps sent messages, the draft, the font size and the selected tab", async () => {
      const { user } = renderApp();

      await user.click(getChatToggle());
      await user.keyboard("Good luck!{Enter}");
      await user.keyboard("half-typed dra");
      await user.click(screen.getByRole("button", { name: "Large text" }));
      await user.click(screen.getByRole("button", { name: "Close chat" }));
      await user.click(getChatToggle());

      const messages = getMessages();
      expect(messages).toHaveLength(6);
      expect(within(messages[5]).getByText("Good luck!")).toBeTruthy();
      expect(getInput().value).toBe("half-typed dra");
      expect(getPanel().dataset.fontSize).toBe("large");
      expect(
        screen.getByRole("button", { name: "Large text", pressed: true }),
      ).toBeTruthy();
    });

    test("reopens on the Players tab when it was selected, with focus on that tab", async () => {
      const { user } = renderApp();

      await user.click(getChatToggle());
      await user.click(screen.getByRole("tab", { name: "Players" }));
      await user.keyboard("{Escape}");
      await user.click(getChatToggle());

      const playersTab = screen.getByRole("tab", {
        name: "Players",
        selected: true,
      });
      expect(document.activeElement).toBe(playersTab);
      expect(
        within(screen.getByRole("tabpanel", { name: "Players" })).getAllByRole(
          "listitem",
        ),
      ).toHaveLength(5);
    });
  });
});
