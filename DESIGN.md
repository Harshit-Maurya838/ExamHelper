---
name: ExamHelper
description: Photocopied exam notes that quiz you back.
colors:
  paper: "#ffffff"
  sheet: "#fcfbf8"
  toner: "#1c1b19"
  toner-soft: "#4a4843"
  highlighter: "#f6eb2c"
  red-pen: "#a50e27"
  blue-pen: "#1f3fb5"
typography:
  display:
    fontFamily: "Archivo, sans-serif"
    fontSize: "clamp(3rem, 6.4vw, 5.6rem)"
    fontWeight: 900
    lineHeight: 0.94
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "Archivo, sans-serif"
    fontSize: "clamp(1.9rem, 3.4vw, 2.8rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 108"
  title:
    fontFamily: "Tinos, Times New Roman, serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: "Tinos, Times New Roman, serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Tinos, Times New Roman, serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  pen:
    fontFamily: "Kalam, cursive"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.35
rounded:
  sheet: "1px"
  mark: "2px"
  hand: "3px 5px 3px 6px"
  circle: "50%"
spacing:
  stack: "18px"
  gutter: "24px"
  sheet: "34px"
  section: "clamp(48px, 9vh, 104px)"
components:
  button-primary:
    backgroundColor: "{colors.highlighter}"
    textColor: "{colors.toner}"
    rounded: "{rounded.hand}"
    padding: "14px 26px 13px"
  link-pen:
    textColor: "{colors.blue-pen}"
    typography: "{typography.pen}"
  sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.toner}"
    rounded: "{rounded.sheet}"
    padding: "{spacing.sheet}"
  option-letter:
    textColor: "{colors.toner}"
    rounded: "{rounded.circle}"
    size: "30px"
  option-letter-hover:
    backgroundColor: "{colors.toner}"
    textColor: "{colors.sheet}"
  note-red:
    textColor: "{colors.red-pen}"
    typography: "{typography.pen}"
---

# Design System: ExamHelper

## Overview

**Creative North Star: "Xerox-Shop Notes"**

ExamHelper looks like the photocopied notes from the xerox shop outside college, except these notes quiz you back. Everything sits on a clean white table: print is toner-black with a faint bleed, the important phrases are swept in fluorescent highlighter, and the marking is done by hand in red and blue pen. Stapled sheets lie slightly askew on the table, with dark copier edges down their left and top.

There are three voices, and each has one job. Archivo, heavy and wide, is the handout title. Tinos is the photocopied text the student actually reads. Kalam is the pen: annotations, verdicts, explanations and secondary links. The page reads as a stack of real handouts, not as a SaaS template.

Both surfaces use this system. The landing page (`/`, Persuade) uses it at full expression: tilted sheets, scroll-in highlights, pen notes in the margins. The practice app (`/practice`, Operate) uses it with restraint. Its sheets sit straight, and the world contributes its type, palette, the highlighter button and one signature move: the marking of answers in highlighter and red pen. Shared styles live in `app/notes.module.css`, fonts in `app/fonts.js` (applied on `<html>`), and the top bar in `app/chrome.js`. There is no dark mode: this is a paper world, designed light on purpose.

**Practice-only components** (`app/practice/practice.module.css`):
- **Outline button** (`.btn`): Tinos 700 at 17px, toner text on the sheet, a 2px toner border with the same hand-cut corners as the highlighter button. Used for secondary actions (Shuffle, Mock exam, Copy prompt, Back to sets). There is one highlighter button per sheet.
- **Quiet link** (`.quiet`): faded toner with an underline, for Quit and Delete.
- **Progress** (`.progress`): an 8px highlighter stroke running along a 1.5px toner rule, under the running head.
- **Section index**: the TOC rows are buttons, and on hover a highlighter fill sits behind the title.
- **Score**: the result is written in red pen (Kalam 700, 48-72px), ringed with a hand-drawn loop and tilted -4deg, like a teacher's mark.
- **Marking**: a single-answer question is marked the moment you pick it. A "Choose TWO" question waits for "Check answer".
- **Mock exam**: a countdown in Archivo 900 in the running head (it turns red-pen under 5 minutes) and a palette of numbered squares (answered ones are filled toner, the current one is ringed in highlighter). Marking waits until submit, then the review reuses the same pen marks.
- **Share panel**: a dashed toner box holding the link, Copy link (highlighter button), Share… and a QR code.
- **Print paper**: plain black on white in Tinos, with Archivo section heads. The top bar and footer are hidden in print, and the answer key starts on a new page.

**Key Characteristics:**
- Clean white ground (changed from toner-grey at the owner's request, so the highlighter reads bright); the SVG fractal-noise grain lives only on the sheets
- Toner-black print with a 0.6px toner-bleed text-shadow; pen and highlighter ink never bleed
- Highlighter yellow is the one filled accent: the primary action and highlighted phrases
- Red pen marks and judges; blue pen points and links
- Sheets and pen notes sit at small tilts (between -4deg and 1.6deg)

## Colors

A monochrome toner-and-paper base, with three stationery inks that each have a single meaning.

### Primary
- **Fluorescent Highlighter** (`highlighter`): fills the primary call to action, sweeps behind the important phrases (`<mark>`), marks the chosen answer, and is the `::selection` color. It always sits under toner-black text and is never used as a text color.

### Secondary
- **Red Pen** (`red-pen`): judgement and emphasis in the teacher's hand. Ticks, circles around the right answer, strike-throughs on wrong answers, explanation notes, margin callouts and the privacy promise.

### Tertiary
- **Blue Pen** (`blue-pen`): the student's pen. Arrows, bullet dashes, secondary links ("Bring your own syllabus", "Another question"), flow steps and the focus ring.

### Neutral
- **Toner Black** (`toner`): all print, rules, borders on the CTA and option letters, and the staple.
- **Faded Toner** (`toner-soft`): running heads, hints, footers and other secondary print.
- **Copy Paper** (`paper`): the page ground (the table), plain white with no grain.
- **Fresh Sheet** (`sheet`): the brighter paper of a stapled sheet lying on the table.
- Toner tints at fixed alpha over paper do the quiet structural work: dashed rules (35-40%), TOC leader dots (45%), copier-edge bands.

### Named Rules
**The One Ink, One Meaning Rule.** Red pen judges, blue pen points, highlighter marks what matters. Don't swap them: a blue tick or a red link breaks the world.

**The Ink Doesn't Bleed Rule.** Only toner print carries the bleed text-shadow. Pen text, highlighted text and the CTA set `text-shadow: none`.

## Typography

**Display Font:** Archivo (variable width axis), sans-serif fallback
**Body Font:** Tinos, with Times New Roman and serif fallbacks
**Pen Font:** Kalam (400/700), cursive fallback

**Character:** A wide, black handout title above plain photocopied serif text, with an Indian student's handwriting in the margins. All three are self-hosted through `next/font`, so the page works offline.

### Hierarchy
- **Display** (Archivo 900, width 112%, `clamp(3rem, 6.4vw, 5.6rem)`, line-height 0.94, -0.03em): the hero headline. The closing headline is a smaller step (`clamp(2.2rem, 4.6vw, 4rem)`, 15ch max).
- **Headline** (Archivo 900, width 108%, `clamp(1.9rem, 3.4vw, 2.8rem)`, line-height 1): section titles.
- **Title** (Tinos 700, 20px, line-height 1.4): the question on a sheet.
- **Body** (Tinos 400, 18px, line-height 1.5): running text. The lede steps up to 19-22px at 34ch, and section ledes and lists run at 20px within 40-52ch.
- **Label** (Tinos 400, 14-15px, `toner-soft`): running heads, hints, footers. Question numbers and the wordmark use Archivo 800-900 instead.
- **Pen** (Kalam 700, 19-22px, line-height 1.35): verdicts, notes, pen links, flow steps. Flow steps scale up to `clamp(22px, 2.4vw, 30px)`.

### Named Rules
**The Three Hands Rule.** Archivo prints titles, Tinos prints content, Kalam is anything a person wrote on the copy. Never set reading content in Kalam, and never set a pen note in Tinos.

**The Wide Title Rule.** Archivo is always heavy (800-900) and stretched (108-125% width) with tight negative tracking. It never appears at a regular weight or normal width.

## Layout

The layout is a single column of 1180px max width with 24px side gutters. The hero is a two-column grid (`1fr / 0.95fr`) with the pitch on the left and a live sheet on the right. The contents block pairs a sheet with prose (`1.05fr / 1fr`). Section padding comes from viewport-based clamps (around 48-120px). Major sections are divided by 2px toner rules, and the footer by a dashed toner rule.

At 860px and below, both grids collapse to one column: the sheet drops under the headline, the tilts get smaller, the blue-pen arrows rotate to point downward, and the flow stacks vertically. At 480px and below, sheet padding tightens to 30px 18px.

The spacing rhythm is loose and hand-placed (18-34px inside blocks, not a strict 8px grid). Keep it near the spacing tokens rather than snapping it to a grid.

## Elevation & Depth

Depth here is physical paper. The table is flat. A sheet lifts off it with a soft two-part shadow and is darkened from inside by the copier: a faint inner vignette plus a multiply-blended toner band down the left and top edges, speckled by grain. The primary button gets a small paper-lift shadow that grows on hover. Nothing else casts a shadow.

### Shadow Vocabulary
- **Sheet lift** (`0 1px 2px rgba(28,27,25,0.12), 0 18px 34px -18px rgba(28,27,25,0.45)`): sheets resting on the table.
- **Copier vignette** (`inset 0 0 0 1px rgba(28,27,25,0.06), inset 0 0 38px rgba(28,27,25,0.13), inset 6px 0 14px -8px rgba(28,27,25,0.35)`): inside every sheet, together with the `::before` edge band.
- **Button lift** (`0 2px 0 rgba(28,27,25,0.25), 0 10px 22px -12px rgba(28,27,25,0.5)`): the highlighter CTA, deepening on hover.
- **Toner bleed** (`text-shadow: 0 0 0.6px rgba(28,27,25,0.45)`): print text only.

### Named Rules
**The Only Paper Lifts Rule.** Sheets and the highlighter button are the only things that cast shadows. Headings, lists, links and notes sit flat on the paper.

## Shapes

The shapes are paper and pen. Sheets are near-square (1px). Highlighter strokes and the primary button use uneven, hand-cut corners (`3px 5px 3px 6px`), and the answer highlight is a slightly skewed polygon. Option letters sit in toner circles. Pen marks are hand-drawn SVG paths with round caps and joins: ticks, circles, loops around margin notes, curved arrows, a flat two-legged staple. Tilt is part of the form language. Sheets sit at -1.1deg to 1.6deg, the CTA at -1deg, and pen notes at -0.8deg to -4deg. Rules are solid 1.5-2px toner, dashed 1px for secondary breaks, and dotted 2px for TOC leaders.

## Components

### Buttons
- **Primary ("highlighter block"):** a highlighter fill, a 2.5px toner border, hand-cut corners, Archivo 800 at 19px, tilted -1deg. Used for the main action only ("Start AWS practice").
- **Hover / Focus:** straightens to 0deg and rises 2px with a deeper lift; press drops it 1px. Transition is 0.2s `cubic-bezier(0.2, 0.8, 0.2, 1)`. Focus is a 2.5px blue-pen outline with a 3px offset.
- **Pen link (secondary):** Kalam 700 in blue pen with a wavy underline (1.5px, 5-6px offset). Used for secondary actions and in-sheet buttons.

### Sheet (signature container)
- **Corner Style:** 1px.
- **Background:** fresh sheet plus grain.
- **Shadow Strategy:** sheet lift plus copier vignette and edge band (see Elevation).
- **Border:** none. A toner staple sits at the top left, rotated -36deg.
- **Internal Padding:** 34px 34px 26px (30px 18px 20px on small phones).
- **Anatomy:** a running head (faded toner, 14px, 1.5px toner rule below, question number right-aligned in Archivo), then content, then a dashed-rule footer.

### Answer options (signature interaction)
- Each option is a full-width row: a 30px toner-ringed letter circle and the option text. On hover, the letter fills toner with sheet-colored text.
- When an answer is chosen, a highlighter bar sweeps in under the picked text (scaleX over 0.45s, multiply blend). The right answer gets a red-pen tick, or, if the pick was wrong, a red-pen circle around the right letter. A wrong pick is struck through in red, the other options fade to 55% opacity, and the explanation appears as a red pen note.
- Pen strokes draw on with `stroke-dashoffset` over 0.45s after a 0.4s delay. With reduced motion they appear static.

### Highlighted phrase
- `<mark>`: a highlighter band covering 72% of the line height, sitting at 58% height, with soft ragged ends, cloned across line breaks. It sweeps in from the left (0.7s on load, or scroll-driven with `animation-timeline: view()` further down the page). With reduced motion it is static.

### Navigation
- A top strip with the wordmark in Archivo 900 at 125% width, 22px, and plain underlined Tinos links (16px) on the right. The "Star on GitHub" link carries an inline SVG star and bold weight. The footer repeats the links over a dashed rule.

### Pen annotations
- Margin notes (red, Kalam 700, around 21px) circled by a hand-drawn loop, curved blue-pen arrows, and blue-pen dash bullets (14px by 2.5px, rotated -8deg) in place of list dots.

## Do's and Don'ts

### Do:
- **Do** put reading content on a sheet or directly on the paper ground in toner-black Tinos, and keep pen and highlighter for marking it up.
- **Do** keep the highlighter-block button for the one primary action per view. Secondary actions are blue pen links with a wavy underline.
- **Do** tilt sheets and pen notes slightly (within about ±4deg), and reduce the tilt on narrow screens.
- **Do** draw marks (ticks, circles, arrows, staples) as inline SVG paths with round caps, in `currentColor` or a pen ink.
- **Do** honor `prefers-reduced-motion`: sweeps and pen draws resolve to their final static state.
- **Do** use the blue-pen 2.5px outline with a 3px offset for every focus state.

### Don't:
- **Don't** use red pen for links or blue pen for judgement. Each ink has one meaning.
- **Don't** set reading-length text in Kalam, or Archivo below heavy weight.
- **Don't** put toner bleed on pen ink, highlighter text or the CTA.
- **Don't** bring the practice app's legacy look (orange accent, system-ui, rounded white cards) onto surfaces that adopt this world.
