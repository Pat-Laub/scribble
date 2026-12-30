# Developing scribble

Notes for working on the app itself. To use it, start with the [README](README.md).

## How it is put together

A 4:3 blank reveal.js deck that grows a page at a time, with no title page and no typeset content.
It is drawn at 2808 x 2106 (portrait.html: 2106 x 2808), the 12.9-inch iPad's shape, on the stage from the `Pat-Laub/lecture-slides` format
extension, vendored as a git subtree in `_extensions/`, so the pad and the
lecture decks share one coordinate system.
Drawing uses the MIT-licensed [perfect-freehand](https://github.com/steveruizok/perfect-freehand) package through the self-contained `annotate.js` tool.

## Page growth

Growing the deck by navigating past the last slide is what a blank pad is for and exactly wrong in
a lecture deck, so annotate leaves it off unless a deck asks:

```yaml
annotate:
  pages: true
```

Pages keep stable IDs, and annotations are saved by ID. Give every new slide a unique ID; Reveal
fragment animations remain part of their containing slide, while uncounted replacement slides need
their own IDs.

## Exports

Exports include a bounded, session-only interaction trace and device details for diagnosing input
failures; nothing in that trace is sent or persisted by the app.

## The R key

Quarto's `quarto-support` plugin puts its **scroll view** on <kbd>R</kbd> and
drops into it by itself on a viewport under 435px. That view abandons the fixed
writing surface, so `annotate.js` removes the binding
(`Reveal.removeKeyBinding(82)`), sets `scrollActivationWidth: null`, and
`annotate.scss` hides the matching menu entry. <kbd>R</kbd> is ours.

## Layout

The drawing tools are the `Pat-Laub/annotate` extension and the stage is
`Pat-Laub/lecture-slides`, set here to a 4:3 page, both vendored as git subtrees under `_extensions/`.
This repo is the app: a blank pad that opts into page growth.

```
index.qmd                 the blank pad
portrait.qmd              the same, taller than it is wide
_quarto.yml               reveal.js configuration; `annotate: {pages: true}`
scribble.scss             paper and presentation chrome
scribble-bootstrap.html   PWA manifest and the initial-hash capture
scripts/                  writes the service worker after a render
docs/                     rendered output for GitHub Pages
```

## Rendering

```sh
quarto preview
quarto render
```

`docs/` is committed intentionally and served directly by GitHub Pages. Render and commit it whenever the deck changes.
A post-render step writes `docs/sw.js`, which lets the Home Screen app open without a network. Its cache is named after a hash of the files in it, so any change to the pad gives devices a new copy the next time they open it online.

## Testing

```sh
npm install
npx playwright install chromium firefox webkit
npm run render        # docs/ is what the tests load
npm test
```

The tests are Playwright's, and drive chromium, firefox and
webkit. They cover the tools this deck has and the lecture decks do not — text
boxes, lasso selection, copy and paste, growing and deleting pages, and the
ruled guides — so that merging the annotation code with a lecture deck's copy
cannot quietly drop them.

One thing to know when writing more of them: drive input through `.ink-surface`
rather than the ink layers, which is the element that actually takes it —
`tests/support/pad.js` does this.
