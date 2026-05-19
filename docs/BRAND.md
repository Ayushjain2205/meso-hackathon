# Call It — Brand & Visual System

**Style:** Flat neubrutalism · pop colors · chunky type  
**Vibe:** Sticker sheet meets group chat — loud, fun, zero DeFi  
**Sprint:** Copy tokens into Tailwind; no custom illustrations required

---

## 1. Creative direction

### One sentence
**Call It looks like a game your group chat made — hard edges, loud colors, money feels like collecting points.**

### Neubrutalist rules (non‑negotiable)

| Rule | Spec |
|------|------|
| **Borders** | `2px` or `3px solid #0D0D0D` on cards, buttons, inputs |
| **Shadow** | Hard offset only: `4px 4px 0 #0D0D0D` (no blur, no soft glow) |
| **Press state** | Shadow shrinks + element shifts: `2px 2px 0` and `translate(2px, 2px)` |
| **Corners** | Slightly rounded: `12px`–`16px` — not pill, not sharp square |
| **Fill** | Flat solids only — **no gradients** |
| **Icons** | Outline or emoji — no 3D, no glassmorphism |
| **Photos** | Skip for v1 |

### What we avoid
- Dark purple “Web3” UI
- Casino gold / red felt
- Corporate blue fintech
- Subtle shadows / Apple minimalism

---

## 2. Color palette (pop)

### Base

| Token | Hex | Use |
|-------|-----|-----|
| `ink` | `#0D0D0D` | Text, borders, shadow color |
| `paper` | `#FFFEF5` | Main background (warm white) |
| `card` | `#FFFFFF` | Card fill |

### Brand pops

| Token | Hex | Use |
|-------|-----|-----|
| `pop-coral` | `#FF6B4A` | Primary CTA, logo accent |
| `pop-yellow` | `#FFE14A` | Pot $, highlights, chips |
| `pop-cyan` | `#5CE1E6` | Links, secondary actions |
| `pop-pink` | `#FF4D8D` | **No** side, badges |
| `pop-lime` | `#B8FF3C` | **Yes** side, win state |
| `pop-purple` | `#B388FF` | MEZO perk pill only |
| `pop-blue` | `#4D7CFF` | Info, join code chip |

### Yes / No (high contrast, still readable)

```
Yes  → bg pop-lime   + border ink + text ink
No   → bg pop-pink   + border ink + text ink
```

Selected: shadow + `ring-2 ring-ink` optional; unselected: `opacity-90` not grey wash.

### Semantic

| State | Treatment |
|-------|-----------|
| Win | `pop-lime` bg + “YOU CALLED IT” in Archivo Black |
| Lose | `paper` card + muted text — don’t punish with red screen |
| Error | `pop-coral` banner, ink border |

---

## 3. Typography (pop fonts)

### Pairing (recommended)

| Role | Font | Weight | Source |
|------|------|--------|--------|
| **Display** | **Archivo Black** | 900 | Google Fonts |
| **UI / body** | **Space Grotesk** | 500–700 | Google Fonts |
| **Mono (codes)** | **Space Mono** | 700 | invite `xK9m2` |

**Alt display (if Archivo feels too wide):** **Lexend Mega** or **Bricolage Grotesque** 800.

### Type scale (mobile-first)

| Element | Font | Size | Style |
|---------|------|------|--------|
| Logo | Archivo Black | 40px | Uppercase optional: `CALL IT` or sentence `Call It` |
| Hero | Archivo Black | 32–36px | Line height 1.05 |
| Pot amount | Archivo Black | 48px | `pop-yellow` text on ink-bordered card |
| Question | Space Grotesk | 20px | 700 |
| Body | Space Grotesk | 15–16px | 500 |
| Chips ($1/$3/$5) | Archivo Black | 18px | Inside circle chips |
| Micro | Space Grotesk | 12px | 600, uppercase labels |

### Copy tone (unchanged)
- “Call it.” · “$47 in the pot.” · “You’re on YES for $3.”
- YES/NO can be uppercase in UI for sticker energy.

---

## 4. Logo & mark

### Wordmark
```
┌─────────────────────┐
│  CALL IT            │  Archivo Black, ink
│      ▀▀             │  coral underline bar (4px thick, offset)
└─────────────────────┘
```

- **“IT”** can be `pop-coral` while **CALL** stays `ink`
- Or entire word ink with **yellow** highlight box behind “IT” only (highlighter effect)

### App icon (favicon)
- `paper` square, `3px` ink border, hard shadow
- Split block: left `pop-lime` / right `pop-pink` — abstract Yes/No
- Or: speech bubble shape in `pop-cyan` with ink outline

---

## 5. Core components

### Card (default)
```css
background: #FFFFFF;
border: 3px solid #0D0D0D;
border-radius: 14px;
box-shadow: 4px 4px 0 #0D0D0D;
```

### Button — primary (coral)
```css
background: #FF6B4A;
color: #0D0D0D;
border: 3px solid #0D0D0D;
border-radius: 14px;
box-shadow: 4px 4px 0 #0D0D0D;
font: Archivo Black 16px;
```
**Active:** `transform: translate(4px, 4px); box-shadow: 0 0 0 #0D0D0D;`

### Button — secondary (cyan)
Same structure, `background: #5CE1E6`.

### Pot display (hero component)
```
┌──────────────────────────────┐  ← pop-yellow fill
│         $ 4 7              │  ← Archivo Black 48px, ink
│      IN THE POT            │  ← Space Grotesk 11px uppercase
└──────────────────────────────┘
   4px 4px 0 ink shadow
```

### Yes / No tiles (side by side)
- Min height 72px
- Unselected: white fill, ink border
- Selected Yes: `pop-lime` fill + shadow
- Selected No: `pop-pink` fill + shadow
- Label: **YES** / **NO** Archivo Black

### Amount chips ($1 · $3 · $5)
- 56px circles, `pop-yellow` fill, ink border, shadow
- Selected: scale `1.05` + thicker border (no bounce animation needed)

### Invite code chip
- `pop-blue` background, Space Mono bold, ink border
- `call.it/r/xK9m2`

### MEZO badge
- Small pill: `pop-purple` + ink border
- Text: `MEZO · NO FEES` Space Grotesk 10px bold

### Activity row
```
[ emoji avatar ]  Marcus     YES · $3
                  ████████░░  (lime progress segment, flat)
```
- Avatar = 40px square, ink border, emoji centered (no images)

---

## 6. Screen layouts

### Landing
- `paper` bg
- Floating sticker decorations (optional CSS only):
  - Rotated `-6deg` yellow square “$”
  - Rotated `8deg` pink “!”
  - Keep behind content, `pointer-events: none`
- Stack: Logo → tagline → **[ START A ROOM ]** coral → **[ JOIN CODE ]** cyan outline
- Bottom: `Powered by MUSD` — small, ink, no Mezo red

### Room
- Sticky header: room name (Archivo) + emoji in bordered box
- Pot card centered — yellow, biggest element on screen
- Question card — white
- YES / NO row
- Feed — white cards, stacked with `12px` gap

### Bet drawer
- Slides up, **top border 3px ink** (no blur backdrop — use `paper` scrim at 60% or solid overlay)
- Chips row + **CALL IT · $3 ON YES** full-width coral button

### Settle (host)
- Two giant cards: YES WON (lime) / NO WON (pink)
- Subcopy: *Only call it with people you trust.* — Space Grotesk italic optional

### Win
- Full-screen `pop-lime` flash (optional 200ms)
- Card: “YOU CALLED IT” + amount in Archivo
- Confetti: **flat rectangles** only (yellow, pink, cyan, lime) — no circles, no blur

---

## 7. Motion

| Event | Animation |
|-------|-----------|
| Tap button | Press translate + shadow collapse (100ms) |
| Pot update | Number **tick** count-up 300ms |
| New bet | Feed item `slide-in` from bottom, stiff easing |
| Settle | Pot card **shake** once then swap to winner |
| Page enter | Stagger cards 50ms — optional, cut if late |

No spring physics, no blur transitions.

---

## 8. Tailwind config (copy-paste)

```ts
// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      colors: {
        ink: "#0D0D0D",
        paper: "#FFFEF5",
        pop: {
          coral: "#FF6B4A",
          yellow: "#FFE14A",
          cyan: "#5CE1E6",
          pink: "#FF4D8D",
          lime: "#B8FF3C",
          purple: "#B388FF",
          blue: "#4D7CFF",
        },
      },
      fontFamily: {
        display: ["var(--font-archivo-black)", "sans-serif"],
        sans: ["var(--font-space-grotesk)", "sans-serif"],
        mono: ["var(--font-space-mono)", "monospace"],
      },
      borderRadius: {
        brutal: "14px",
      },
      boxShadow: {
        brutal: "4px 4px 0 0 #0D0D0D",
        "brutal-sm": "2px 2px 0 0 #0D0D0D",
        "brutal-press": "0 0 0 0 #0D0D0D",
      },
      borderWidth: {
        brutal: "3px",
      },
    },
  },
};
export default config;
```

### Utility classes

```css
/* globals.css */
@layer components {
  .brutal-card {
    @apply bg-white border-brutal border-ink rounded-brutal shadow-brutal;
  }
  .brutal-btn {
    @apply font-display border-brutal border-ink rounded-brutal shadow-brutal
           active:translate-x-1 active:translate-y-1 active:shadow-brutal-press;
  }
  .brutal-btn-primary {
    @apply brutal-btn bg-pop-coral text-ink;
  }
  .brutal-btn-secondary {
    @apply brutal-btn bg-pop-cyan text-ink;
  }
}
```

### Next.js fonts

```tsx
// app/layout.tsx
import { Archivo_Black, Space_Grotesk, Space_Mono } from "next/font/google";

const archivoBlack = Archivo_Black({
  weight: "900",
  subsets: ["latin"],
  variable: "--font-archivo-black",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});
const spaceMono = Space_Mono({
  weight: "700",
  subsets: ["latin"],
  variable: "--font-space-mono",
});
```

---

## 9. shadcn overrides

If using shadcn, set in `globals.css`:

```css
:root {
  --background: 60 100% 99%;        /* paper */
  --foreground: 0 0% 5%;             /* ink */
  --primary: 11 100% 65%;            /* pop-coral */
  --radius: 0.875rem;
  --border: 0 0% 5%;
}
```

Use **custom brutal components** for primary actions — don’t rely on default subtle shadcn buttons.

---

## 10. OG / demo assets

| Asset | Spec |
|-------|------|
| Social preview | 1200×630 `paper` bg, logo, yellow pot card, tagline |
| Demo room name | `🎯 DEMO TABLE` |
| Demo call | `SHIP BEFORE MIDNIGHT?` |
| Stickers | 3–5 rotated color blocks in Figma — 10 min |

---

## 11. Mezo / MUSD in neubrutalist UI

| Element | Treatment |
|---------|-----------|
| All amounts | `$3` Archivo on yellow chip or white |
| Connect wallet | Cyan outline button — not “Connect Web3” |
| Explorer link | Underlined mono, small |
| MEZO | Purple pill only — never coral/yellow |

---

## 12. Quick reference

```
Background     #FFFEF5  paper
Border/shadow  #0D0D0D  ink
CTA            #FF6B4A  pop-coral
Pot            #FFE14A  pop-yellow
Yes            #B8FF3C  pop-lime
No             #FF4D8D  pop-pink
Join / info    #4D7CFF  pop-blue
MEZO           #B388FF  pop-purple

Display font   Archivo Black
UI font        Space Grotesk
Code font      Space Mono

Shadow         4px 4px 0 #0D0D0D
Border         3px solid #0D0D0D
Radius         14px
```

---

## 13. PRD alignment

- **Supernormal:** dollars not tokens; brutal UI still shows `$` first  
- **One-day:** 3 fonts via `next/font`, 6 color tokens, 4 CSS components  
- **Demo pop:** Judges remember yellow pot + lime/pink YES/NO instantly  

---

*Call It — call it with your crew. Stake a few bucks.*
