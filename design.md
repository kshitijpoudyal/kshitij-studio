# Kshitij Studio: home screen style

A phone home screen. Yellow ground, white panels, one icon per project. The values live at the top of `src/styles.css`; the control center uses the same ones in a plainer way.

- **Type:** Varela Round, one weight, never bold. Size carries the hierarchy.
- **Color:** ground `#ffe9a6`, ink and deep band `#2a1b3d`, sky `#bcdcff`, white panels. Each project has an accent, used for its icon and, mixed to 32% with white, for its page.
- **Shape:** panels 44px, cards 28px, icons 27%, buttons and filters fully round. No shadows.
- **Motion:** soft and quick. Colors 0.4s, presses 0.15s, page changes and filters 0.6s with a small overshoot. An icon opens into its project page and a screenshot moves to its place on the page; going back plays it in reverse. Everything stops under "reduce motion".
- **Words:** plain, first person, sentence case.

## Adding a project

Projects come from `src/data/work.json`, in display order. To give one its own icon, add a drawing with the project's id to `src/components/AppIcon.tsx`. Without one it shows its first letter on its accent color. `featured` client projects appear in "Made for clients" on the home page.

# The second look: open sky, at /v2

The same content as the main site in another style: a sky over dark land, with one sun. It has its own page (`v2/index.html`), code (`src/v2/`) and styles, so changing one site's look never changes the other. Both read `src/data/work.json` and `src/data/site.ts`, but the intro and About words are written in each. Search engines are asked not to list it.

- **Time of day:** the sky, land, sun and text colors follow the visitor's clock: morning, midday, evening or night. Dragging or tapping the sun, or using the arrow keys, changes it. The colors are in `src/v2/daylight.ts`.
- **Type:** Anek Latin, medium for titles, and Anek Devanagari for क्षितिज (Kshitij, "horizon").
- **Motion:** the sun travels to its place on the next page and a screenshot moves to the top of its project page. On the home page, scrolling sets the sun and brings the first three projects with a screenshot up from the horizon.
