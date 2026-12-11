import { screen } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { MessageForm } from "../../../src/components/MessageForm";

function renderForm() {
  const onSend = vi.fn();
  document.body.append(new MessageForm(onSend).container);

  return {
    onSend,
    user: userEvent.setup(),
    input: screen.getByRole<HTMLInputElement>("textbox", { name: "Message" }),
    sendButton: screen.getByRole("button", { name: "Send" }),
  };
}

describe("MessageForm", () => {
  test("limits the length of a message", () => {
    const { input } = renderForm();

    expect(input.maxLength).toBe(200);
  });

  test("sends the typed message when Send is clicked", async () => {
    const { user, input, sendButton, onSend } = renderForm();

    await user.type(input, "Two more to go");
    await user.click(sendButton);

    expect(onSend).toHaveBeenCalledExactlyOnceWith("Two more to go");
  });

  test("sends the typed message when Enter is pressed in the field", async () => {
    const { user, input, onSend } = renderForm();

    await user.type(input, "Bingo!{Enter}");

    expect(onSend).toHaveBeenCalledExactlyOnceWith("Bingo!");
  });

  test("sends the message without surrounding whitespace", async () => {
    const { user, input, onSend } = renderForm();

    await user.type(input, "   nice one  {Enter}");

    expect(onSend).toHaveBeenCalledExactlyOnceWith("nice one");
  });

  test("clears the field after sending", async () => {
    const { user, input } = renderForm();

    await user.type(input, "Good game{Enter}");

    expect(input.value).toBe("");
  });

  test("does not send an empty message", async () => {
    const { user, input, sendButton, onSend } = renderForm();

    await user.click(sendButton);
    await user.type(input, "{Enter}");

    expect(onSend).not.toHaveBeenCalled();
  });

  test("does not send a whitespace-only message", async () => {
    const { user, input, sendButton, onSend } = renderForm();

    await user.type(input, "     ");
    await user.click(sendButton);
    await user.type(input, "{Enter}");

    expect(onSend).not.toHaveBeenCalled();
  });

  test("stops the browser from reloading the page on submit", () => {
    const { input } = renderForm();
    const submitEvent = new Event("submit", {
      bubbles: true,
      cancelable: true,
    });

    input.form?.dispatchEvent(submitEvent);

    expect(submitEvent.defaultPrevented).toBe(true);
  });

  test("returns focus to the field after Send is clicked", async () => {
    const { user, input, sendButton } = renderForm();

    await user.type(input, "Hello");
    await user.click(sendButton);

    expect(document.activeElement).toBe(input);
  });
});
