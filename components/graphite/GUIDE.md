# Graphite pattern guide

How to add cards that belong to the same family. Written for people and for AI coding tools: give this file, `kit.tsx`, `sand.ts`, `graphite.css` and one finished card to the tool, then ask for the new card.

## The idea

Sand is data. Every grain stands for a part of a real amount, and it moves only when the data, the view or the pointer changes. A card answers one question, and its title or its last sentence says the answer.

## How much sand

| Kind of component | Sand | Example |
|---|---|---|
| Charts, flows, agent work | The picture is made of sand | `RunsCard`, `FlowCard`, `RevenueCard` |
| Chat, approvals, lists | Only while something happens | `AssistantCard` |
| Buttons, inputs, menus | None, only shapes and colours | `Segmented`, `IconButton` in `kit.tsx` |

## The skeleton

```tsx
<Card title subtitle icon control onPour accent busy>
  <div className="gx-well">…the picture or the main content…</div>
  <div className="gx-plate">…controls, details and the answer…</div>
</Card>
```

- **Head:** bubble, title of one or two words, one short line that tells the state, one control at most.
- **Well:** the picture. Add `gx-chart` for a chart with axes.
- **Plate:** what the reader can change or learn. Do not repeat the same row of three or four number tiles in every card.
- `LimitCard.tsx` is a short card with this skeleton. Copy it to start a new one.

## Drawing with sand

- `Plot` holds still sand: bars, dunes, heaps, areas. `River` holds sand that runs from one point to another.
- A `Layout` gets `(w, h, put, count)`. Call `put(i, x, y, tone, alpha)` for each grain. A grain you skip drops out of the bottom.
- Keep the same grain number for the same thing. Then a change of view moves the sand and does not replace it.
- Use `dice(i)` for spread. Never call `Math.random()` in a layout: the sand would jump on every render.
- Return lines as `{ points, tone, width, dash }` for the exact value. Sand alone is not exact enough to read.
- Keep the layout in `useCallback`. About 6,000 grains suit a card of 500 px; stay under 14,000.
- Give a `River` the prop `rest`, so it stops soon after a change. Endless motion pulls the eye away.

## Colour

- Tone `0` is plain sand, `1` the accent. `2` amber, `3` violet, `4` teal, `5` coral and `6` blue tell different things apart.
- Start with plain sand and one accent for the part that matters. Add tones only when the reader must tell things apart.
- Coral means a problem and teal means fine, always with a word or an icon beside it.
- Take every colour from the `--gx-*` variables. `light-dark()` in `graphite.css` holds both themes, so a card needs no code for dark mode.
- The theme follows `color-scheme` on any parent. `--gx-brand` on a parent, or the `accent` prop, changes the accent.

## Shape and type

- Card radius 25 px, well and plate 17 px, rows and fields 9 to 15 px, buttons round.
- Geist for everything. Title 15 px medium, text 14 to 15 px, notes 13 px, one large number at most. Weights 400 and 500.
- People, agents and cards get a `Bubble`. Icons come from `icons.ts`: line paths on a 24 px grid.

## Behaviour

- Works from 340 px up. Use container queries (`@container`), not screen widths.
- Everything the pointer can do also works with the keyboard. Prefer native controls: `Ruler`, `Segmented` and `gx-slide` are real inputs.
- Describe a chart in words with `aria-label`, and announce results with `role="status"`.
- Honour `prefers-reduced-motion`. `Plot`, `River` and `Num` do it already; do the same for your own animation.
- Anything that cannot be taken back gets an Undo or a pause first.

## Words

Plain and short. Say what a control does, not how it is built. An error says what went wrong and what to do next.

## Before you call it done

1. Dark, light and a second accent.
2. 360 px wide and 560 px wide.
3. Keyboard only, then with reduced motion.
4. Empty, one item, very long text and the largest number.
5. `tsc` in strict mode without errors.
