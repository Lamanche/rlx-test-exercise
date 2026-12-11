import { screen } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { FontSizeToggle } from "../../../src/components/FontSizeToggle";

function renderToggle() {
  const onChange = vi.fn();
  document.body.append(new FontSizeToggle(onChange).container);

  return {
    onChange,
    user: userEvent.setup(),
    getToggle: (pressed: boolean) =>
      screen.getByRole("button", { name: "Large text", pressed }),
  };
}

describe("FontSizeToggle", () => {
  test("starts unpressed, on the default size", () => {
    const { getToggle, onChange } = renderToggle();

    expect(getToggle(false)).toBeTruthy();
    expect(onChange).not.toHaveBeenCalled();
  });

  test("switches to the large size when clicked", async () => {
    const { user, getToggle, onChange } = renderToggle();

    await user.click(getToggle(false));

    expect(getToggle(true)).toBeTruthy();
    expect(onChange).toHaveBeenCalledExactlyOnceWith("large");
  });

  test("switches back to the default size when clicked again", async () => {
    const { user, getToggle, onChange } = renderToggle();

    await user.click(getToggle(false));
    await user.click(getToggle(true));

    expect(getToggle(false)).toBeTruthy();
    expect(onChange).toHaveBeenLastCalledWith("default");
  });

  test.each(["{Enter}", " "])(
    "can be toggled from the keyboard with %j",
    async (key) => {
      const { user, getToggle, onChange } = renderToggle();

      await user.tab();
      await user.keyboard(key);

      expect(getToggle(true)).toBeTruthy();
      expect(onChange).toHaveBeenCalledExactlyOnceWith("large");
    },
  );
});
