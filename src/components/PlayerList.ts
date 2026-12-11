import { createElement } from "../helpers/dom";
import type { Player } from "../types";

export class PlayerList {
  readonly container: HTMLUListElement;

  constructor(players: Player[], currentPlayer: Player) {
    this.container = createElement("ul", {
      className: "playerList",
      attributes: { role: "list" },
    });

    players.forEach((player) => {
      const item = createElement("li", { className: "playerList__item" });
      const name =
        player.id === currentPlayer.id ? `${player.name} (you)` : player.name;

      item.append(
        createElement("span", {
          className: "playerList__avatar",
          text: player.name.charAt(0),
          attributes: { "aria-hidden": "true" },
        }),
        createElement("span", { text: name }),
      );
      this.container.append(item);
    });
  }
}
