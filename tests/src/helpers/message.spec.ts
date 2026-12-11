import { describe, expect, test } from "vitest";
import { normalizeMessageText } from "../../../src/helpers/message";

describe("normalizeMessageText", () => {
  test("removes whitespace around the message", () => {
    expect(normalizeMessageText("  hello world \n")).toBe("hello world");
  });

  test("keeps whitespace inside the message", () => {
    expect(normalizeMessageText("hello   world")).toBe("hello   world");
  });

  test.each(["", " ", "    ", "\t", "\n", " \t\n "])(
    "returns null for the empty or whitespace-only value %j",
    (value) => {
      expect(normalizeMessageText(value)).toBeNull();
    },
  );
});
