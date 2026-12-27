# scribble

A 4:3 blank reveal.js deck that grows a page at a time, with no title page and no typeset content.
It is drawn at 2808 x 2106 (portrait.html: 2106 x 2808), the 12.9-inch iPad's shape, on the stage from the `Pat-Laub/lecture-slides` format
extension, vendored as a git subtree in `_extensions/`, so the pad and the
lecture decks share one coordinate system.
Drawing uses the MIT-licensed [perfect-freehand](https://github.com/steveruizok/perfect-freehand) package through the self-contained `annotate.js` tool.

## Using it

The deck starts with one page. Navigate forward from the final page with the next control, a forward key, or a leftward swipe to create another blank page; the accumulated pages are restored in this browser on reload. The options panel can delete the current page (after confirmation) whenever more than one page exists; surviving pages retain their stable IDs and annotations.

The drawing tools are open as soon as the deck starts. The compact rail keeps the pen, highlighter, text box, eraser, lasso selector, undo/redo, and all five colours in immediate reach; its ••• button opens width, pressure, ruled guides, clear, direct PDF download, and file transfer. With the text tool, tap where the box should begin, type normally, use Enter for a new paragraph, and press `Cmd/Ctrl+Enter` or tap elsewhere to finish; tap existing text to edit it, or drag it directly to move it. Circle annotations with the lasso, then drag inside its selection box to move them or drag a corner handle to resize them proportionally. Text boxes participate in the same selection operations as ink. A contextual strip can copy, delete, or continue with the selection: Continue advances one slide, pastes the working at the top margin, and leaves it selected. Copied annotations can also be pasted normally on any slide and are selected immediately for positioning. `Cmd/Ctrl+Enter`, `Cmd/Ctrl+C`, `Cmd/Ctrl+V`, and Delete/Backspace provide the same selection actions from a keyboard. Apple Pencil pressure sensitivity is on by default and can be toggled in the options. Width changes apply to future strokes; finished strokes keep the width they were drawn with. Ruled guides can be toggled and spaced closer together or farther apart; both settings stay local to this browser and appear with each slide's annotations in Overview and in PDF output. `Cmd/Ctrl+Z` undoes, `v` hides or restores annotations, and `r` toggles ruled writing guides. Scribble over a stroke, or hold the right mouse/stylus barrel button, to erase it. A mouse wheel cycles the visible colours, and its middle button alternates the pen and highlighter. On iPad, fingers navigate from the first touch while Pencil input draws; elsewhere, mouse and touch input can doodle. Multi-contact gestures are ignored so a resting palm cannot accidentally navigate.

Annotations are saved locally by each slide's explicit ID and survive reloads, reordering, or insertion of other slides. Use the panel's export/import buttons to move them to another browser or device. Exports also include a bounded, session-only interaction trace and device details for diagnosing input failures; nothing in that trace is sent or persisted by the app. Give every new slide a unique ID; Reveal fragment animations remain part of their containing slide, while uncounted replacement slides need their own IDs.

The writing canvas is 4:3 so it fills a 12.9-inch iPad Pro in either orientation. On screens with a different aspect ratio, a hairline and subtly shaded margins distinguish the space outside the target 4:3 canvas; those local guides are omitted from Overview and PDF output.

Choose **Download annotated PDF** in the options to save a vector PDF directly. Its pages retain the deck's 4:3 shape without depending on the browser's paper-size settings; pen and highlighter strokes remain sharp, and enabled ruled guides use their current spacing on every page. If direct PDF creation is unavailable, the app falls back to Reveal's print view and the browser's PDF dialog.

## Keyboard shortcuts

The full set, as of the bindings in `annotate.js`, `scribble-pages.js` and
`reveal-fixes.html`. The drawing tools are always open, so the annotation keys
are always live.

| Key | Does |
| --- | --- |
| <kbd>V</kbd> | Hide/show the annotations |
| <kbd>R</kbd> | Show/hide the ruled writing guides |
| <kbd>[</kbd> / <kbd>]</kbd> | Shrink/grow the current tool |
| <kbd>Cmd/Ctrl</kbd>+<kbd>Z</kbd>, +<kbd>Shift</kbd> | Undo / redo |
| <kbd>Cmd/Ctrl</kbd>+<kbd>C</kbd> / <kbd>V</kbd> | Copy / paste the selection |
| <kbd>Cmd/Ctrl</kbd>+<kbd>Enter</kbd> | Continue the selection onto the next slide; also finishes a text box |
| <kbd>Delete</kbd> / <kbd>Backspace</kbd> | Delete the selection (lasso tool) |
| <kbd>Esc</kbd> | Close the ••• tray, then clear the selection; in a text box, discard it |
| <kbd>N</kbd> / <kbd>Space</kbd> / <kbd>→</kbd> / <kbd>↓</kbd> | Next slide, appending a fresh blank page at the end |
| Alt/Option-click | Magnify, and again to come back |
| Arrows *while magnified* | Pan the magnified view; <kbd>Shift</kbd> for a bigger step |

Navigation is `linear`, so <kbd>L</kbd> and <kbd>J</kbd> go forward with
<kbd>N</kbd>, and <kbd>H</kbd> and <kbd>K</kbd> go back with <kbd>P</kbd>. The
rest of reveal and Quarto is untouched: <kbd>B</kbd> or <kbd>.</kbd> pauses,
<kbd>O</kbd> or <kbd>Esc</kbd> opens the overview, <kbd>F</kbd> is fullscreen,
<kbd>G</kbd> jumps to a slide, <kbd>M</kbd> opens the menu, <kbd>E</kbd> is PDF
export mode, <kbd>S</kbd> the speaker view, <kbd>?</kbd> reveal's help.

Quarto's `quarto-support` plugin puts its **scroll view** on <kbd>R</kbd> and
drops into it by itself on a viewport under 435px. That view abandons the fixed
16:9 writing surface, so `annotate.js` removes the binding
(`Reveal.removeKeyBinding(82)`), sets `scrollActivationWidth: null`, and
`annotate.scss` hides the matching menu entry. <kbd>R</kbd> is ours.

## Testing

```sh
npm install
npx playwright install chromium firefox webkit
npm run render        # docs/ is what the tests load
npm test              # unit tests, then the browser tests
```

`test/` holds the DOM-free unit tests (`node --test`); `tests/` holds the
Playwright tests, which drive a real browser across chromium, firefox and
webkit. They cover the tools this deck has and the lecture decks do not — text
boxes, lasso selection, copy and paste, growing and deleting pages, and the
ruled guides — so that merging the annotation code with a lecture deck's copy
cannot quietly drop them.

One thing to know when writing more of them: drive input through `.ink-surface`
rather than the ink layers, which is the element that actually takes it —
`tests/support/pad.js` does this.

## Rendering

```sh
quarto preview
quarto render
```

`docs/` is committed intentionally and served directly by GitHub Pages. Render and commit it whenever the deck changes. A post-render step gives each annotation JavaScript asset a content-hashed filename, so browsers fetch changed drawing code without requiring a hard refresh.

## Layout

The drawing tools are the `Pat-Laub/annotate` extension and the fixed 16:9 stage
is `Pat-Laub/lecture-slides`, both vendored as git subtrees under `_extensions/`.
This repo is the app: a blank pad that opts into page growth.

```
index.qmd                 the blank slides
_quarto.yml               reveal.js configuration; `annotate: {pages: true}`
scribble.scss             paper and presentation chrome
scribble-bootstrap.html   PWA manifest and the initial-hash capture
scripts/                  content-hashes the plugin scripts after a render
docs/                     rendered output for GitHub Pages
```

Page growth is opt-in, because growing the deck by navigating past the last
slide is what a blank pad is for and exactly wrong in a lecture deck:

```yaml
    scribble:
      pages: true
```

```
_extensions/Pat-Laub/scribble/
    _extension.yml            the revealjs plugin and its defaults
    annotate.js               pen, highlighter, eraser, text, lasso, persistence
    annotate-geometry.js      portable, DOM-free annotation geometry
    annotate-model.js         portable pressure and stroke model helpers
    annotate-pdf.js           dependency-free vector PDF encoder
    palm-rejection.js         keeps multi-contact palm touches out of reveal swipes
    scribble-pages.js         grows and deletes blank pages (opt-in)
    perfect-freehand.min.js   vendored MIT stroke-shaping library
    annotate.scss             annotation UI styling; a theme layer, since it
                              needs the deck's own colours
_extensions/Pat-Laub/lecture-slides/   the fixed 16:9 stage, a git subtree
index.qmd                 the blank pad
no-pages.qmd              the same tools with page growth off, so the default
                          every other deck relies on is actually tested
scribble.scss             paper and presentation chrome
docs/                     rendered output for GitHub Pages
```

The reveal.js fixes this deck used to carry are now the stage's, which is a
superset of them.
