> **Sample content.** Placeholder copy so the Writing templates can be previewed with a realistic length. It is not indexed and should be replaced or deleted before launch.

Most design systems I've seen start with a button. It's the obvious first component: everybody needs one, it has clear states, and it's satisfying to ship. But a button built before its tokens is a button that will be rebuilt, usually twice, and every product team that copied it in the meantime will be carrying a slightly different version.

Starting with tokens feels slower. There's nothing to demo for the first few weeks, and "we named forty colors" is a hard sell in a sprint review. This post is about why I start there anyway, and how to make that early work visible enough that people stop asking when the components are coming.

## What a token actually decides

A token is a decision with a name. `--color-danger` isn't a red; it's the agreement that destructive actions and error states share one color, and that the color can change without anyone hunting through stylesheets.

That framing matters because it changes the conversation with engineers. A hex value in a component is a fact. A token is a contract, and contracts can be versioned, reviewed and tested. When a team sees tokens that way, they stop asking "what's the hex for this?" and start asking "which decision does this use?"

There are three layers I keep separate:

1. **Primitives**: the raw scales. Eleven hues, nine stops each, every stop at the same lightness so that stop numbers predict contrast.
2. **Semantic tokens**: what a color is for. Surface, ink, line, brand, danger, success.
3. **Component tokens**: the few places a component needs its own knob, like a button's hover shadow.

Components only ever read the second and third layers. Primitives are there so the semantic layer has something principled to point at.

![Three stacked layers: raw color swatches at the bottom, a few named colors in the middle with arrows up, and interface components on top.](/assets/img/posts/sample-tokens-before-components/token-layers.jpg "Primitives at the bottom, semantic tokens in the middle, components on top. Components only reach down one layer.")

## The order I build in

Here's the sequence I've settled on, with the rough share of the first month each step takes:

| Step | What ships | Share of month one |
| --- | --- | --- |
| Audit | Every color, size and radius in production, counted | 15% |
| Primitives | Ramps with contrast checked at each stop | 20% |
| Semantic map | Names, light and dark values, a specimen page | 30% |
| First components | Button, input, tag, built only from tokens | 35% |

The audit is the part people skip, and it's the part that wins the argument. When you can show that a product uses 87 distinct grays, nobody needs convincing that a gray scale would help.

## Making slow work visible

The risk with token-first work is that it disappears. Nobody outside the design system team sees a variable rename. So I publish a specimen page from day one: every token, its value in both themes, and a contrast score against the surfaces it's meant to sit on.

> A specimen page turns "we're still working on tokens" into "here's what changed this week, and here's what it fixes."

That page becomes the thing people link to in pull requests. It also becomes the test: if a token change makes a contrast score drop below 4.5:1, the specimen shows it in red before anyone ships it.

![A laptop on a desk showing a grid of color swatches, most checked and one flagged in red.](/assets/img/posts/sample-tokens-before-components/specimen-audit.jpg "A specimen page doubles as a test: one swatch fails contrast and is flagged before it ships.")

## Where this goes wrong

Token-first isn't free. A few failure modes I've run into:

- **Naming paralysis.** Teams can spend weeks debating `surface-raised` versus `surface-2`. Pick a convention, write it down, and allow renames for one release.
- **Too many component tokens.** If every component gets its own color knobs, you've rebuilt the hex problem with longer names.
- **Dark mode as an afterthought.** If dark values aren't defined at the same time as light ones, they get eyeballed later and contrast breaks.

---

The short version: a button is a consequence of decisions about color, type, spacing and motion. Make those decisions first, give them names, and the button almost builds itself.
