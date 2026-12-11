import { screen, within } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { ChatPanel } from "../../../src/components/ChatPanel";
import type { ChatMessage, Player } from "../../../src/types";

const robin: Player = { id: "robin", name: "Robin" };
const mari: Player = { id: "mari", name: "Mari" };
const players: Player[] = [robin, mari];
const messages: ChatMessage[] = [{ author: mari, text: "Good luck everyone!" }];

function renderPanel() {
  const onCloseRequest = vi.fn();
  const panel = new ChatPanel({
    players,
    messages,
    currentPlayer: robin,
    onCloseRequest,
  });
  document.body.append(panel.container);

  return { panel, onCloseRequest, user: userEvent.setup() };
}

function renderOpenPanel() {
  const rendered = renderPanel();
  rendered.panel.open();

  return rendered;
}

const getInput = () =>
  screen.getByRole<HTMLInputElement>("textbox", { name: "Message" });
const getMessages = () =>
  within(screen.getByRole("log")).getAllByRole("listitem");

describe("ChatPanel", () => {
  describe("visibility", () => {
    test("starts hidden", () => {
      const { panel } = renderPanel();

      expect(panel.isOpen).toBe(false);
      expect(screen.queryByRole("complementary")).toBeNull();
    });

    test("is a labelled landmark once opened", () => {
      const { panel } = renderOpenPanel();

      expect(panel.isOpen).toBe(true);
      expect(screen.getByRole("complementary", { name: "Room chat" })).toBe(
        panel.container,
      );
      expect(
        screen.getByRole("heading", { level: 2, name: "Room chat" }),
      ).toBeTruthy();
    });

    test("is hidden again after close", () => {
      const { panel } = renderOpenPanel();

      panel.close();

      expect(panel.isOpen).toBe(false);
      expect(screen.queryByRole("complementary")).toBeNull();
    });

    test("is inert while closed, so focus cannot enter it as it fades out", () => {
      const { panel } = renderOpenPanel();
      expect(panel.container.inert).toBe(false);

      panel.close();
      expect(panel.container.inert).toBe(true);
    });

    test("asks to be closed when the close button is clicked", async () => {
      const { user, onCloseRequest } = renderOpenPanel();

      await user.click(screen.getByRole("button", { name: "Close chat" }));

      expect(onCloseRequest).toHaveBeenCalledOnce();
    });

    test("asks to be closed when Escape is pressed inside it", async () => {
      const { user, onCloseRequest } = renderOpenPanel();

      await user.keyboard("{Escape}");

      expect(onCloseRequest).toHaveBeenCalledOnce();
    });

    test("does not ask to be closed while the user is typing", async () => {
      const { user, onCloseRequest } = renderOpenPanel();

      await user.keyboard("typing a message");

      expect(onCloseRequest).not.toHaveBeenCalled();
    });
  });

  describe("focus on open", () => {
    test("moves to the message field when the Chat tab is selected", () => {
      renderOpenPanel();

      expect(document.activeElement).toBe(getInput());
    });

    test("moves to the selected tab when the Players tab is selected", async () => {
      const { panel, user } = renderOpenPanel();
      const playersTab = screen.getByRole("tab", { name: "Players" });

      await user.click(playersTab);
      panel.close();
      panel.open();

      expect(document.activeElement).toBe(playersTab);
    });
  });

  describe("messages", () => {
    test("shows the given sample messages", () => {
      renderOpenPanel();
      const [message] = getMessages();

      expect(getMessages()).toHaveLength(1);
      expect(within(message).getByText("Mari")).toBeTruthy();
      expect(within(message).getByText("Good luck everyone!")).toBeTruthy();
    });

    test("adds a sent message under the name of the current player and clears the field", async () => {
      const { user } = renderOpenPanel();

      await user.type(getInput(), "Bingo!");
      await user.click(screen.getByRole("button", { name: "Send" }));

      const sent = getMessages()[1];
      expect(getMessages()).toHaveLength(2);
      expect(within(sent).getByText("Robin")).toBeTruthy();
      expect(within(sent).getByText("Bingo!")).toBeTruthy();
      expect(getInput().value).toBe("");
    });

    test("does not add a whitespace-only message", async () => {
      const { user } = renderOpenPanel();

      await user.type(getInput(), "    {Enter}");

      expect(getMessages()).toHaveLength(1);
    });
  });

  describe("font size", () => {
    test("switches between the two presets", async () => {
      const { panel, user } = renderOpenPanel();
      const toggle = screen.getByRole("button", { name: "Large text" });

      expect(panel.container.dataset.fontSize).toBe("default");

      await user.click(toggle);
      expect(panel.container.dataset.fontSize).toBe("large");

      await user.click(toggle);
      expect(panel.container.dataset.fontSize).toBe("default");
    });
  });

  describe("tabs", () => {
    test("shows the chat page first", () => {
      renderOpenPanel();

      expect(
        screen.getByRole("tab", { name: "Chat", selected: true }),
      ).toBeTruthy();
      expect(screen.getByRole("tabpanel", { name: "Chat" })).toBeTruthy();
      expect(screen.queryByRole("tabpanel", { name: "Players" })).toBeNull();
    });

    test("shows the list of players and hides the chat page on the Players tab", async () => {
      const { user } = renderOpenPanel();

      await user.click(screen.getByRole("tab", { name: "Players" }));

      const playersPage = screen.getByRole("tabpanel", { name: "Players" });
      expect(
        within(playersPage)
          .getAllByRole("listitem")
          .map((item) => item.textContent),
      ).toEqual(["RRobin (you)", "MMari"]);
      expect(screen.queryByRole("log")).toBeNull();
      expect(screen.queryByRole("textbox")).toBeNull();
    });

    test("returns to the chat page with its messages intact", async () => {
      const { user } = renderOpenPanel();

      await user.type(getInput(), "Still here{Enter}");
      await user.click(screen.getByRole("tab", { name: "Players" }));
      await user.click(screen.getByRole("tab", { name: "Chat" }));

      expect(getMessages()).toHaveLength(2);
    });
  });
});
