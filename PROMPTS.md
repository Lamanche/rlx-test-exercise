# AI usage and prompts

## Tool

Claude Code (desktop app), model Claude Fable 5.2. One session: planning, implementation, tests and verification.

## Standing instructions

A personal `CLAUDE.md` file with global preferences was in effect for the whole session. The parts that shaped this work:

- **Workflow:** show a plan first and wait for "go" before changing files; run tests after changes; never commit or push without explicit permission; one logical change per commit.
- **Code:** no comments unless the reason is non-obvious; no error handling for cases that cannot happen; validate only at system boundaries; no new dependencies without asking.
- **Accessibility (WCAG 2.2 AA):** semantic landmarks and heading order; everything keyboard-reachable with a visible `:focus-visible` outline; labels on inputs and icon-only controls; contrast of at least 4.5:1 for text and 3:1 for UI components; `aria-live="polite"` on result regions; a skip link as the first focusable element; `prefers-reduced-motion` disables transitions.

## Prompts

Prompts are verbatim and in order. The notes in italics say what each one was responding to.

### 1. Initial prompt

> Hello, my friend! First of all, get familiar with the codebase we are currently working in. Theres a task in the README that we need to complete. I need you to create a plan for it and when i approve it, implement it. A few things from my side that I can tell you up front. We need to detach the repo from its current remote origin and connect it to my personal github account so I can share it from there. The requirements in the readme are non-negotiable and must be met. The optional tabs feature seems easy enough to implement, so I think it should be included in the plan from the beginning. Do not install any new dependencies. Use what is already there. If an additional dependency is needed, tell me and I will decide what to do about it. Code quality, maintainability and scalability matter, so a clean file structure must be implemented and clean code principles must be applied. Separate types, helper functions, components into their own files. Simplicity is better than unnecessary complexity. No design is required but lets at least try to make it somewhat easy on the eyes to look at. We dont need to create a complex design system but CSS structure also matters. At least put reusable values like colors, spacings, etc into CSS variables. Theres no old browser version support requirement so using modern CSS is fine. All elements the user can interact with should have micro-transitions, like hover, active, focus ring. The chat window should have smooth appear/disappear animation. To make it a bit more realistic, add some kind of bingo game placeholder on the page so we can see how the chat actually fits together with it. Everything must be accessible, like keyboard navigation and live announcements. Prefers-reduced-motion should be respected. If research on accessible chat windows is needed then do it. We dont have a screen reader installed on this machine so we have to use our best judgement based on the code to assess if the messages in the chat are announced correctly or not. All functionality and user journeys must be covered with unit tests. Make sure the tests are robust by breaking them on purpose. If anything needed for component tests is missing, tell me. Create dummy data for a few messages and logged in users. We are on a tight time schedule, so lets try to spend no more then 30min for planning, about 60min for implementation plus review and maybe extra 30min for testing, if need. About 10min is already spent of crafting this prompt. Do not commit anything without my review and approval. Push back on anything you think is unreasonable for this task or doesnt fit in the given time frame and add anything you think is important that I might have missed myself. Like the task requires, meaningful prompts that set direction should be logged in their own file PROMPTS.md and committed along with the rest of the work. Same goes for the plan you create and act upon. Process this information, ask me additional questions if needed and start the planning so I can go over it and approve it for implementation stage.

### 2. Mobile layout

_The first plan proposed a bottom sheet over the game on narrow screens._

> I have to push back on some things. For mobile, I think the bottom sheet is too complex for this example. I think it should be just plain CSS grid. The bingo game on top and chat in the bottom.

### 3. Theme

_The plan proposed a single dark theme._

> Dark theme is not required. Let's keep it as simple as possible.

### 4. Repository visibility

_The plan recommended a private repository._

> When we push it to my own GitHub account, it should not be a private repo.

### 5. Test tooling

_The plan flagged that Testing Library was not installed and defaulted to plain DOM APIs._

> For testing, installing testing library is okay.

### 6. Focus on open

_The plan moved focus to the panel itself when chat opens, to avoid opening the on-screen keyboard on phones._

> About when the chat window opens, you suggested moving focus on the chat window and not on the text field. I will push back on this also. It might be more convenient on the phone, but not on desktop. There is a decision to be made here based on actual user testing, but for now I think we should focus on the text field.

### 7. Initial state

_The plan had the chat open on page load._

> When the page loads, the chat window should start as closed.

### 8. Approval

> Go

### 9. Findings from manual testing

_After the implementation was handed over for review._

> A few observations while testing so far. When I change the font size, the chat window scrolls to the middle. Also, when I change the screen size and switch from desktop to mobile view, the chat window also scrolls to the middle. Keyboard focus rings seem to appear a bit jittery.

### 10. Polish from manual testing

_Sent with a screenshot of the close button._

> Make the chat window appear/disappear animation a bit faster. And the close buttons "X" is not centered correctly.

### 11. Review workflow

_Each chunk was then reviewed and approved on its own with "Commit chunk N and stage chunk N+1"._

> Functionally it seems mostly fine. Stage our work in logical chunks so i can review and approve and then lets see how much time we have left to improve the visuals.

> Stage chunks one by one for each commit so I can review them separately.

### 12. Review question

_Asked while reviewing the feature chunk. The answer: the app renders its own `<main>` next to a header, a skip link and the chat `<aside>`, which cannot sit inside another `<main>`._

> why did you change <main> inside <body> to a div?

### 13. Test scope

_The tests for the bingo placeholder were removed._

> No need to add tests for the bingo game placeholder. Lets keep it clean and include only whats necessary for the task.

### 14. Submission notes

_The first draft of the notes in `README.md` was about 1,780 words. The edits were a line on my own review and a clearer label for the AI accessibility review._

> Make the README edits, cut to 600 words, then commit chunk 5

### 15. Visual polish

_With about 40 minutes left, the AI proposed four CSS-only changes: shadows on the card and the chat panel, a brand mark in the header, solid own-message bubbles, and a larger bingo card on wide screens._

> Go

### 16. Final review

_The tests that only checked static sample data were removed, and the layout now animates when the chat opens and closes._

> Commit the current changes. We have about 15min left. Functionally everything seems as it should be and code seems mostly clean. But i see some unnecessary tests, like "shows the given sample messages". We dont need to test dummy data. Only that actual user interactions required in the task work. Besides that from the overall smoothness, the chat window appears smoothly but the bingo game shifts instantly. can we make the whole experience smoother on both desktop and mobile?

### 17. Mobile scroll

_Sent while prompt 16 was being worked on. The smooth page scroll added for prompt 16 already covers it, so no further change was needed._

> when the chat opens on mobile, scroll to it smoothly

### 18. Open decisions

_Written up in `OPEN_DECISIONS.md`._

> For the last 5 minutes we have left, let's log the open decisions in an appropriate file, what we would have done if we had more time. First thing is that we should have tested on an actual mobile and decide where the focus should land in the chat window when it opens. Does the mobile keyboard interrupt the view somehow for the user when focus lands on the text field, or would it be better to focus the chat window in general? Second thing, while changing the tabs, it's generally not a good practice to switch tab panel automatically when changing the tabs with arrow keys, but in this context it might be okay. This would need a bit more research and user testing. Third, Should the chat messages window be focusable when there is no scroll available as an extra tab stop?

### 19. Known issue

_Reproduced in the browser and added to `OPEN_DECISIONS.md`. Not fixed._

> One more thing that could be improved on smaller screens when user changes the font size in the browser settings. There's currently a slight text overflow that could be improved.
