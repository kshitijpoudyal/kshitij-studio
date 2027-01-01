# Kshitij Studio: home screen style

A phone home screen. Yellow ground, white panels, one icon per project. The values live at the top of `src/styles.css`; the control center uses the same ones in a plainer way.

- **Type:** Varela Round, one weight, never bold. Size carries the hierarchy.
- **Color:** ground `#ffe9a6`, ink and deep band `#2a1b3d`, sky `#bcdcff`, white panels. Each project has an accent, used for its icon and, mixed to 32% with white, for its page.
- **Shape:** panels 44px, cards 28px, icons 27%, buttons and filters fully round. No shadows.
- **Motion:** soft and quick. Colors 0.4s, presses 0.15s, page changes and filters 0.6s with a small overshoot. An icon opens into its project page and a screenshot moves to its place on the page; going back plays it in reverse. Everything stops under "reduce motion".
- **Words:** plain, first person, sentence case.

## Adding a project

Projects come from `src/data/work.json`, in display order. To give one its own icon, add a drawing with the project's id to `src/components/AppIcon.tsx`. Without one it shows its first letter on its accent color. `featured` client projects appear in "Made for clients" on the home page.

## Counting visits

`src/lib/count.ts` sends page views and a few named actions to the private admin. It uses no cookies, and it stays off on preview addresses and for visitors who ask not to be tracked. To count a new action, call `count('action', 'What they did')`. Never include anything a visitor typed.
