# Development

There is no build step: `main.js` is both the source and the file that Obsidian loads. User documentation is in `README.md`.

| Path | What it is |
| --- | --- |
| `main.js`, `styles.css`, `manifest.json` | The plugin |
| `example/` | Sample `data.json`, a rules base, and a base with a Tree view |
| `tests/` | Tests on Obsidian stubs: `logic.js` (checks of `data.json`), `tree.js` (tree, filters, keyboard, settings) |

## Test

```
npm i
npm test
```

## Install by hand

Copy `main.js`, `styles.css`, and `manifest.json` to `<vault>/.obsidian/plugins/filtered-tree-view/` and restart Obsidian.

## Release

1. Set the new version in `manifest.json`, `package.json`, and `versions.json`.
2. Create a GitHub release whose tag is exactly the version, without `v`, and attach `main.js`, `manifest.json`, and `styles.css`.

## Translations

All texts are in `TEXTS` at the top of `main.js`. To add a language, copy the `en` block under its Obsidian code and translate the values.
