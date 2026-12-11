import { createElement } from "../helpers/dom";
import type { BingoGame } from "../types";

const HEADING_ID = "bingo-heading";
const CALLED_LABEL_ID = "bingo-called-label";

export class BingoCard {
  readonly container: HTMLElement;

  constructor(game: BingoGame) {
    this.container = createElement("section", {
      className: "bingo",
      attributes: { "aria-labelledby": HEADING_ID },
    });
    this.container.append(
      createElement("h2", {
        className: "bingo__heading",
        text: "Your card",
        attributes: { id: HEADING_ID },
      }),
      this.createCalledNumbers(game.calledNumbers),
      this.createCard(game),
    );
  }

  private createCalledNumbers(calledNumbers: string[]): HTMLDivElement {
    const wrapper = createElement("div", { className: "bingo__called" });
    const list = createElement("ol", {
      className: "bingo__calledList",
      attributes: { role: "list", "aria-labelledby": CALLED_LABEL_ID },
    });

    calledNumbers.forEach((calledNumber) =>
      list.append(
        createElement("li", { className: "bingo__ball", text: calledNumber }),
      ),
    );
    wrapper.append(
      createElement("p", {
        className: "bingo__calledLabel",
        text: "Called numbers, latest first",
        attributes: { id: CALLED_LABEL_ID },
      }),
      list,
    );

    return wrapper;
  }

  private createCard({ columns, rows, marked }: BingoGame): HTMLTableElement {
    const table = createElement("table", { className: "bingoCard" });
    table.append(
      createElement("caption", {
        className: "visuallyHidden",
        text: "Bingo card",
      }),
    );

    const headerRow = table.createTHead().insertRow();
    columns.forEach((letter) =>
      headerRow.append(
        createElement("th", { text: letter, attributes: { scope: "col" } }),
      ),
    );

    const body = table.createTBody();
    rows.forEach((row) => {
      const tableRow = body.insertRow();

      row.forEach((label) => {
        const cell = createElement("td", { className: "bingoCard__cell" });
        cell.append(
          createElement("span", {
            className: "bingoCard__number",
            text: label,
          }),
        );

        if (marked.includes(label)) {
          cell.classList.add("bingoCard__cell--marked");
          cell.append(
            createElement("span", {
              className: "visuallyHidden",
              text: " (marked)",
            }),
          );
        }

        tableRow.append(cell);
      });
    });

    return table;
  }
}
