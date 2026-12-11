import { screen, within } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { MessageList } from "../../../src/components/MessageList";
import type { ChatMessage, Player } from "../../../src/types";

const robin: Player = { id: "robin", name: "Robin" };
const mari: Player = { id: "mari", name: "Mari" };
const messages: ChatMessage[] = [
  { author: mari, text: "Good luck everyone!" },
  { author: robin, text: "Thanks, you too." },
];

function renderList() {
  const messageList = new MessageList(messages, robin);
  document.body.append(messageList.container);
  const log = screen.getByRole("log", { name: "Chat messages" });

  return {
    messageList,
    log,
    getItems: () => within(log).getAllByRole("listitem"),
  };
}

describe("MessageList", () => {
  test("renders every message with its player name and text", () => {
    const { getItems } = renderList();
    const [first, second] = getItems();

    expect(getItems()).toHaveLength(2);
    expect(within(first).getByText("Mari")).toBeTruthy();
    expect(within(first).getByText("Good luck everyone!")).toBeTruthy();
    expect(within(second).getByText("Robin")).toBeTruthy();
    expect(within(second).getByText("Thanks, you too.")).toBeTruthy();
  });

  test("announces additions politely through a live log", () => {
    const { log } = renderList();

    expect(log.getAttribute("aria-live")).toBe("polite");
  });

  test("can be reached with the keyboard so it can be scrolled", async () => {
    const { log } = renderList();

    await userEvent.setup().tab();

    expect(document.activeElement).toBe(log);
  });

  test("appends a new message after the existing ones", () => {
    const { messageList, getItems } = renderList();

    messageList.add({ author: mari, text: "One away!" });

    const items = getItems();
    expect(items).toHaveLength(3);
    expect(within(items[2]).getByText("Mari")).toBeTruthy();
    expect(within(items[2]).getByText("One away!")).toBeTruthy();
  });

  test("renders message text as plain text, never as HTML", () => {
    const { messageList, log } = renderList();
    const markup = '<img src="x" onerror="alert(1)"><b>bold</b>';

    messageList.add({ author: mari, text: markup });

    expect(log.querySelector("img, b")).toBeNull();
    expect(within(log).getByText(markup)).toBeTruthy();
  });

  test("marks only the messages of the current player as their own", () => {
    const { getItems } = renderList();
    const [fromMari, fromRobin] = getItems();

    expect(fromMari.classList.contains("message--own")).toBe(false);
    expect(fromRobin.classList.contains("message--own")).toBe(true);
  });

  test("scrolls to the newest message when one is added", () => {
    const { messageList, log } = renderList();
    Object.defineProperty(log, "scrollHeight", { value: 480 });

    messageList.add({ author: mari, text: "Newest" });

    expect(log.scrollTop).toBe(480);
  });
});
