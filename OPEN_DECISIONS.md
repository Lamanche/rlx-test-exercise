# Open decisions

Three choices in this submission were made on judgement and still need evidence. Each entry says what the code does today, what is unsettled, and how to settle it. One known layout issue is listed at the end.

## 1. Where focus lands when the chat opens

**Today:** opening the chat moves focus to the message field (or to the selected tab when the Players tab is active). Closing returns focus to the Chat button.

**Unsettled:** this was never tried on a real phone. Focusing a text field opens the on-screen keyboard, which can cover the messages the player opened the chat to read. The alternative is to focus the chat panel itself and let the player tap the field when they want to type. The right answer may differ between touch and keyboard users.

**To settle it:**

- Test on iOS Safari and Android Chrome: how much of the message list stays visible with the keyboard open, and whether the page scroll still brings the field into view.
- Watch a few players open the chat on a phone: do they read first or type first?
- If the answers differ by device, consider focusing the field only when a hardware keyboard is likely.

## 2. Tabs change page on arrow keys

**Today:** the Chat and Players tabs use automatic activation. Left and Right move focus and show that tab's page at once.

**Unsettled:** changing content without an explicit action can surprise screen-reader users, and the conservative pattern is manual activation: arrows move focus, Enter or Space shows the page. The ARIA Authoring Practices recommend automatic activation when the page appears without delay, which is the case here with two pages already in the DOM, so the current choice is defensible. It has not been checked with users.

**To settle it:** read current guidance beyond the Authoring Practices, then test both variants with screen-reader users. Revisit if a page ever needs to load data.

## 3. The message list as a tab stop

**Today:** the message list always has `tabindex="0"`, so keyboard users can scroll it with the arrow keys.

**Unsettled:** when the messages fit and nothing scrolls, the list is an extra tab stop with no purpose. That is not a WCAG failure, but it costs every keyboard user one more key press.

**To settle it:**

- Make the list focusable only while it overflows. That needs a size observer, and jsdom has no layout, so it would need a browser-level test.
- Or drop the attribute and rely on browsers that make scroll containers focusable on their own. Check current support first; Safari is the one to verify.

## Known issue: overflow at large browser font sizes on small screens

**Today:** sizes are in `rem`, so they follow the font size set in the browser. At the default 16px and at 20px nothing overflows.

**The issue:** measured at a 375px-wide viewport, with the browser font size at 24px the marked-number circles on the bingo card are 9px wider than their cells and overlap their neighbours; at 32px they are 36px wider. The chat header also wraps its title and the "Large text" button onto two lines. The page itself never scrolls sideways.

**The fix:** the circles grow with the font while the cells are limited by the screen. Cap the circle at the width of its cell (for example `min(var(--card-number-size), 100%)` with a square aspect ratio), let the header controls wrap as a group, and re-check at 320px with 200% text.
