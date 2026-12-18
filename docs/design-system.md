# Luminary design system

Luminary shares its design language with Sandra's other apps (understated luxury, champagne gold,
moon-ivory text, serif reading type, fine hairlines, a soft glow behind the page) and keeps its own
identity: its own name, its own logo (her navy and gold artwork, never recoloured or redrawn), Aura's
orb exactly as it is, and a deep navy night in place of plum.

Everything lives in one module, `src/lib/theme.ts`, read by web and native alike.

## Colour tokens (dark only)

| Token | Hex | Use |
|---|---|---|
| background | #08102E | page; matches the edge of the logo artwork |
| backgroundDeep | #050A1E | deepest wells |
| surfaceRaised | #111A3C | cards, raised panels |
| glow | #141B44 | radial glow behind the top of the page (matches the top of the logo) |
| brand | #2A3A80 | navy, used translucent: door cards 22%, selected chips 35%, hover 38% |
| gold | #E5C787 | titles, active tabs, buttons, key values |
| goldDeep | #C4A66A | pressed or secondary gold |
| silver | #A8B8D0 | links, data, lines |
| text | #F3EFE8 | body text |
| textSoft | #CFC8BC | secondary text, italic lines |
| textMuted | #8F95A6 | labels, hints, dates |
| rose | #C07A8C | delete, warnings |

Derived: surface white 3.5%, hairline white 8%, accentSoft gold 10%, accentLine gold 28%, dividers gold 10–16%, card borders gold 22%.

## Type

Cormorant Garamond for headings and reading text; Inter 400/500 for small capitals, labels, tabs,
buttons, inputs and hints. Scale in `type` (page title, eyebrow, subtitle, section header, label,
body, reading, italic, hint, value). Lining numerals everywhere, tabular for figures.

## Layout and chrome

`src/components/chrome.tsx`: the glow (`Backdrop`), the top bar (logo centred at 170px as the home
button, one row of five tabs, gold hairline), back link and `✦ TITLE ✦` on inner pages, and the footer.
Each tab stays lit across its group of inner screens (`ROUTES`). One centred column, max 700px;
narrow 460, reading 640, wide 980. Radii: 4 buttons, 6 inputs, 8 panels, 10 cards, 999 chips.

## Components (`src/components/ui.tsx`)

Screen, Button (gold outline; `secondary` smaller; `help` in rose), TextLink, Field, Chip, Panel,
Card, InfoCard, DoorCard, Heading, Eyebrow, Italic, Hint, Checkbox, ScalePicker, PremiumTag, Divider,
FadeIn (fade and rise 10px over 0.7s; off under reduced motion).

## Voice

Calm, assured full sentences. Not chummy (no exclamation marks, emoji or slang), not cold. Greetings
are simple ("Good evening.") followed by one specific, useful line. Show where figures come from.

## Page length: lobbies and contents

No page should scroll endlessly. Measured at iPhone 15 Pro size (393 × 852), main tabs fit in about 3 screens, and anything over about 4 is a problem.

- **Lobbies** (the five tabs, The evidence, the Rafi Programme) use `<Screen width="lobby">`, which widens to 1000pt on iPad and desktop. Building blocks are in `src/components/lobby.tsx`:
  - `DoorGrid`: the most important doors, as tiles (icon and name), 4 across on a phone, never one alone on the last row, fewer columns with very large text.
  - `Shelf`: one category per row that swipes sideways, with "All N ›" that opens the row in place. Rows run to the screen edges.
  - `MoreDoor`: one door that opens a page's secondary areas in place.
  - Decorative content (quotes, long notes) goes at the foot. Content is never removed, only moved behind a door.
- **Reading pages** wrap each part in `<Section title="…">` from `src/components/contents.tsx`. With 3 or more sections the page shows "On this page" chips under its title, and a floating Contents button after one screen of scrolling. From 1100pt wide (iPad landscape, desktop) the contents sit in the left margin with "Back to the top" instead. Sections register themselves; positions are measured on screen when a chip is tapped, so new sections need no wiring. Pages whose title is inside the content use `<Screen contents="manual">` and place `<ContentsChips />` under it.
- Every card in a lobby uses `cardLook()` from `lobby.tsx` (brand navy fill, fine gold line, gold on touch). Links are silver. Doors with a `description` lay out as one clear row each on a phone (Discover, You).
- Settings pages show each setting on one line with its current value in gold; tapping opens the reason and the choices (Training preferences).
- Long sections can fold: `<Section fold summary="…">` shows a heading row and a one-line summary until opened, and a contents chip opens it before scrolling. Training preferences, Focus tools and the Rafi Programme's "Read this first" use it.
- Inner pages use a compact top bar: Sandra's logo small in the corner beside the tabs (44pt, 38pt on phones, 32pt at 320pt wide). The five tab pages keep the large centred logo.
- Reading text stays at 700pt. Pure rules (columns, bleed, margin, scroll target) are in `src/lib/pagelayout.ts` and tested in `tests/pagelayout.test.ts`.
