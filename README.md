# Take-home exercise: Chat panel

Build a small, responsive chat panel for a bingo game using the starter project in this directory. The goal is to understand how you approach a frontend problem, not to produce a finished chat service.

## Timebox

Please spend **no more than two hours** on the exercise, including tests and notes. If you run out of time, submit what you have and describe what remains. You may use AI tools.

You are responsible for reviewing and understanding any AI-generated code you submit. We value code that is clear, maintainable by other developers, and appropriate for the task. Be prepared to explain your implementation and how you checked AI-generated suggestions.

## Getting started

Use Node.js 20 or later and npm. From this directory:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Run `npm test` for the tests and `npm run build` for a type check and production build. The existing test is a small example of the test setup; it does not count as the required interaction test below.

The starter uses TypeScript, plain DOM APIs, CSS, Vite, and Vitest with jsdom. No UI framework or backend is needed. You may organize the code as you see fit. You can use CSS or SCSS; if you choose SCSS, add the necessary tooling and update the lockfile.

## Requirements

- Provide a close button that hides the panel and a way to reopen it. Decide whether state is retained after closing and explain your choice.
- Show a few locally defined sample chat messages, each with a player name and message.
- Provide a text input, a **Send** button, and a font-size toggle with two preset sizes. Sending a non-empty message adds it to the chat and clears the input. A message containing only whitespace must not be added.
- Make the panel usable on narrow and wide screens. Use semantic controls and support keyboard interaction.
- Write at least **one automated test for a meaningful interaction**, such as sending a message or closing the panel.

**Optional:** Add **Chat** and **Player** tabs. Selecting a tab shows its page; the Player page displays a short list of sample players.

Use local data only. There is no need to implement a server, persistence, real-time communication, moderation, or an emoji picker. A clear, functional interface is more important than polished artwork.

## Submission

Submit the project source and lockfile, excluding `node_modules` and build output. Add a short note to this README or a separate file covering:

- Your run instructions if they differ from those above.
- Key decisions and trade-offs, what you verified, and what you would improve with more time.
- If you used AI, the tools used and the **prompts you supplied**, including meaningful follow-up prompts. Record them in a text or Markdown file in the submission so we can discuss them in the interview. Do not include credentials or other sensitive information. If you did not use AI, say so.

## What we look for

We will consider correctness, structure and TypeScript usage, CSS and responsive behavior, accessibility, and how you verify your work. We value clear reasoning and appropriate trade-offs over feature count.

In the follow-up interview, be ready to walk through your solution, discuss your decisions and testing, and explain how you evaluated any AI-generated suggestions.

---

# Submission notes

## Run

Unchanged: `npm ci`, then `npm run dev`, `npm test` and `npm run build`.

## What is here

A bingo page with a static card standing in for the game, and a chat panel opened from the **Chat** button in the header. The panel has a close button, a font-size toggle, and the optional **Chat** and **Players** tabs.

## Key decisions and trade-offs

- **State is retained after closing.** The panel is hidden, not destroyed, so messages, a half-typed draft, the font size and the selected tab survive. Closing the chat to look at the card should cost nothing. A reload resets it.
- **The chat starts closed, and opening it focuses the message field.** Closing, by button or Escape, returns focus to the Chat button. Focusing the panel instead would keep the on-screen keyboard closed on phones; that needs user testing.
- **One CSS grid, and the page scrolls at every width.** Narrow screens stack the game and the chat; from 48rem the chat is a sticky right-hand column. A bottom sheet was dropped as too complex.
- **The panel animation is CSS only.** JavaScript flips `hidden` synchronously, so state cannot get stuck and the tests do not depend on timing. On wide screens the chat column animates as well, so the game glides aside.
- **State lives in DOM attributes** (`hidden`, `aria-expanded`, `aria-pressed`, `aria-selected`) and the CSS reads them, so the visuals cannot drift from what assistive technology is told.
- **A whitespace-only message is silently ignored** and Send stays enabled, because a disabled button is skipped by the keyboard and explains nothing.
- **The tab is labelled "Players"**, not "Player", because it shows a list.
- **Two dev dependencies were added** for the tests: `@testing-library/dom` and `@testing-library/user-event`.

## Accessibility

- Skip link, `header`, `main` and a labelled `aside`. The message list is a focusable `role="log"` with `aria-live="polite"`.
- Tabs follow the ARIA Authoring Practices pattern: roving tabindex, arrow keys with wrap, Home and End.
- Nothing relies on colour alone, controls are at least 44px, contrast was computed for every colour pair, and `prefers-reduced-motion` sets every duration to `0s`.

## What was verified

- **66 unit tests** cover sending by click and by Enter, the whitespace rule, open, close and reopen, the focus hand-off, Escape, state retention, font size and tab keyboard behaviour.
- **Deliberate breaks.** Before the suite was trimmed to interaction tests, 37 one-line breaks were applied to the source one at a time to check that the tests can fail. All were caught.
- **Browser (Chromium)** at 320, 375 and 1024px: no horizontal overflow, both layouts, the animation, and a keyboard-only run.
- **A separate AI accessibility review** against WCAG 2.2 AA: no blockers, three findings fixed.
- **Manual testing** found what jsdom cannot see: the list lost the newest message when the font size or viewport changed, and the focus ring jittered. Both were fixed in CSS.

## Not verified

Screen-reader output (none was available, so announcements were judged from the code), reduced motion through the OS setting, and Windows contrast themes.

## With more time

- Test with NVDA and VoiceOver.
- Browser-level tests (Playwright and an axe scan) for layout, animation and focus visibility.
- Add linter and formatter configs; the code uses Prettier defaults, which differ from the starter's style.
- Settle the three choices in `OPEN_DECISIONS.md`: where focus lands on a phone, how the tabs activate, and whether the message list should always be a tab stop. The same file describes a known overflow at large browser font sizes on small screens.

## AI usage

The work was done with Claude Code. `PROMPTS.md` holds the prompts in order, and `PLAN.md` is the plan agreed before any code was written.

The AI wrote the code, the tests and the first draft of these notes. Its output was checked in the ways listed above, including a separate AI accessibility review whose findings changed the layout. I tested the result by hand in the browser, which surfaced the scroll, focus-ring and close-button issues (prompts 9 and 10), and reviewed the diff commit by commit before approving each one.
