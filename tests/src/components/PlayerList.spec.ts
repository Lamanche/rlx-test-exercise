import { screen } from "@testing-library/dom";
import { describe, expect, test } from "vitest";
import { PlayerList } from "../../../src/components/PlayerList";
import type { Player } from "../../../src/types";

const robin: Player = { id: "robin", name: "Robin" };
const players: Player[] = [
  robin,
  { id: "mari", name: "Mari" },
  { id: "jaan", name: "Jaan" },
];

function renderList() {
  document.body.append(new PlayerList(players, robin).container);

  return screen.getAllByRole("listitem");
}

describe("PlayerList", () => {
  test("renders one list item per player", () => {
    const items = renderList();

    expect(items).toHaveLength(3);
    expect(screen.getByText("Mari")).toBeTruthy();
    expect(screen.getByText("Jaan")).toBeTruthy();
  });

  test('labels only the current player as "you"', () => {
    renderList();

    expect(screen.getByText("Robin (you)")).toBeTruthy();
    expect(screen.getAllByText(/\(you\)/)).toHaveLength(1);
  });

  test("hides the decorative initials from assistive technology", () => {
    const [firstItem] = renderList();

    expect(firstItem.querySelector('[aria-hidden="true"]')?.textContent).toBe(
      "R",
    );
  });
});
