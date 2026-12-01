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
