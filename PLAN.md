# Implementation plan

The plan agreed before any code was written, including the changes made during review (see `PROMPTS.md` for the prompts that shaped it).

## Approach

Plain TypeScript classes that each expose a `container` element, which is the starter's own convention. The root component passes data and callbacks down. No store, no UI framework.

## Requirements → implementation → test

| README requirement                  | Implementation                                                                                                                      | Covered by                                           |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Close and reopen, state decision    | "Chat" toggle in the page header (`aria-expanded`, `aria-controls`), close button in the panel, Escape; panel toggled with `hidden` | `ExerciseApp.spec`                                   |
| Sample messages                     | `data/messages.ts` rendered by `MessageList`                                                                                        | `MessageList.spec`                                   |
| Input, Send, whitespace rule        | `MessageForm` plus `normalizeMessageText`                                                                                           | `message.spec`, `MessageForm.spec`, `ChatPanel.spec` |
| Font-size toggle, two presets       | `aria-pressed` button sets `data-font-size`, which drives a CSS variable                                                            | `FontSizeToggle.spec`, `ChatPanel.spec`              |
| Narrow and wide, semantic, keyboard | CSS grid; native `button`, `form`, `input`; tabs with arrow keys                                                                    | specs for semantics and keyboard, browser for layout |
| Optional tabs                       | Generic `Tabs` plus `PlayerList`                                                                                                    | `Tabs.spec`, `PlayerList.spec`                       |

**State after closing:** retained (messages, draft, font size, active tab). The panel is hidden, not destroyed, so closing chat to look at the card never loses a half-typed message. In-memory only; a reload resets it.

## File structure

```
index.html              mount point; the app renders its own header/main/aside
src/
  main.ts               mount
  ExerciseApp.ts        shell: skip link, header + Chat toggle, game, panel; owns open/close and focus
  components.ts         barrel
  types.ts              shared types
  data/                 players, messages, bingo card
  helpers/              dom.ts (typed createElement), message.ts (trim → string | null)
  components/           BingoCard, ChatPanel, Tabs, MessageList, MessageForm, PlayerList, FontSizeToggle
  css/
    style.css           entry, @imports only
    tokens.css          colors, spacing, radii, type, motion, layout sizes
    base.css            reset, focus ring, buttons, visually-hidden, skip link
    layout.css          page grid and responsive rules
    bingo.css, chat.css
tests/
  setup.ts              DOM cleanup between tests
  src/*.spec.ts         one spec per unit
```

## Layout and CSS

- **Narrow:** one CSS grid, stacked: header, game, chat. The page scrolls normally and the chat has a capped height with the message list scrolling inside it.
- **Wide (≥ 48rem):** game on the left, chat as a right column.
- **Bingo placeholder:** a static 5×5 card as a `<table>`, plus a row of called numbers. Not interactive.
- **Panel animation:** CSS only, `@starting-style` and `transition … display allow-discrete` on `[hidden]`. State flips synchronously in JS; no timers, no `transitionend`.
- **Motion:** every duration comes from a token; `prefers-reduced-motion: reduce` sets the tokens to `0s`.
- **Styling hooks:** state is styled through `[hidden]`, `[aria-selected]`, `[aria-pressed]`, `[aria-expanded]` and `[data-font-size]`, so the look cannot drift from the accessible state.
- **Theme:** one light theme with a minimal palette in CSS variables. Contrast is computed for each pair.

## Accessibility

- **Landmarks and headings:** skip link first, then `header` (h1), `main` (h2 for the card), `aside` (h2 for the chat).
- **Messages:** `role="log"` with explicit `aria-live="polite"` and a label. New messages are appended as text nodes, so they are announced and cannot inject HTML.
- **Message list scrolling:** focusable so it can be scrolled by keyboard; scrolls to the newest message.
- **Focus:** chat starts closed. Opening moves focus to the message field (or the selected tab when the Players tab is active). Closing or Escape returns focus to the Chat toggle. After Send, focus returns to the field.
- **Tabs:** roving tabindex, Left/Right with wrap, Home/End, `aria-selected` and `aria-controls`.
- **Form:** real `<label>`, `maxlength`, Enter submits natively.
- **WCAG 2.2 extras:** targets at least 44px, reflow checked at 320px.

## Verification

1. **Unit tests** with Vitest, `@testing-library/dom` and `@testing-library/user-event`: send by click and by Enter, whitespace rule, clearing, close/reopen, focus hand-off, Escape, state retention, font toggle, tab keyboard behaviour, players, HTML-injection safety, ARIA wiring.
2. **Deliberate breaks:** one-line breaks in `src`, one per behaviour, each required to turn a named test red, then restored.
3. **Build:** `npm run build` type-checks the tests too; the built CSS is checked for the modern at-rules.
4. **Browser:** narrow and wide viewports for layout, animation, focus ring, Tab order.
5. **Accessibility review** of the finished code.

## Out of scope

Server, persistence, real-time messages, timestamps, unread badge, emoji, dark theme, interactive bingo, end-to-end browser tests.

## Not verifiable on this machine

Screen-reader output (no screen reader installed) and reduced motion (no emulation available) are assessed by reading the code against the specs.

## Delivery

Nothing is committed or pushed without review. After approval: logical commits, then a public GitHub repository under the author's own account.
