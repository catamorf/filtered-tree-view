# Filtered Tree View and Property Picker

An [Obsidian](https://obsidian.md) plugin that adds what bases and properties lack:

- **Tree view.** A new view type for bases, **Tree**, shows notes as branches, with a filter on every column. Cells can be edited in place.
- **Property picker.** Property values are picked from a list or a tree instead of typed from memory, in notes and in base tables.

![Tree view with a column filter](images/tree-view.png)

## Requirements

- Obsidian 1.13 or later, desktop or mobile.
- The core plugin **Bases** turned on.

## Tree view

Create a view in any base, choose the type **Tree**, and set the **Hierarchy property**, for example `Parent`: the property in which a note links to its parent.

- The filter, sorting, and columns come from the view. Grouping has no effect.
- A note with several parents appears in each branch. Notes with an empty hierarchy property, or a link to a note that doesn't exist, are at the top level.
- The switch next to the name column shows the same notes as a tree or as a flat list. It is remembered on each device.
- The level menu opens the tree to level 1, 2, or 3, or expands everything.
- Clicking a name opens the note; with Cmd or Ctrl, in a new tab. Going back returns you to the same place in the tree.

### Filters

Every property column has a filter icon; an active one is highlighted. Filters work only in the current tab and never change the base.

- What is ticked is what you see. **All** ticks or unticks everything, and **Only** leaves a single value.
- **(empty)** stands for notes where the property exists but has no value, **(missing)** for notes that don't have the property. You can hide both in the settings.
- Filters on several columns work together. Parents of the notes found stay visible, greyed out.
- The filter of the hierarchy property picks whole branches, nested ones included. **(missing)** or **(empty)** alone shows every note without a parent.
- In a date column, set **From** to see one day, then change **To** to get a range, or click **Today**. A cleared field means no limit on that side.
- Formulas and file data have no filter.

### Editing

Click a cell to edit it, as in Obsidian's own table. Your lists of values work here too. A note that no longer passes the filter leaves the tree when you leave the cell. Formulas and file data are read-only.

### Keyboard

| Key | Action |
| --- | --- |
| ↑ ↓ | Select a row |
| → ← | Expand or collapse; once more, go to the first child or to the parent |
| Enter | Open the note; with Cmd or Ctrl, in a new tab |
| Shift+Enter | Show only the branch of this note; once more, remove the filter |

## Property picker

Put the cursor in a property field of a note, or in a cell of a base table, and the list opens by itself.

- Typing narrows the list. Enter or a click writes the choice, Esc closes the list.
- To write a value of your own, type it and press Enter. Shift+Enter writes the typed text even if there is a match.
- In a tree, the arrow next to a name or the → key expands a branch, and ← collapses it. A greyed note doesn't pass the filter and can't be picked.
- Each list is also a command in the command palette.
- In a base table, the list works only if the file name column is visible.

There are two kinds of lists. If a property has both, the ready values win. If it has neither, the field works as usual.

### Ready values

**Settings → Filtered Tree View and Property Picker → Values for properties.** Add a property and type its values, one per line.

**Only for notes** limits the list to notes that meet a condition, written as in base filters: `Type == "Book" && tags.contains("fiction")`. The condition is checked against the note you are filling in. One property can have several lists with different conditions; the first that matches is used.

Values can also come from a JSON block in a note: set the path to the note and the keys, separated by dots.

### Notes

To pick notes, choose a **rules base** in the settings. In that base, create a view of the type **Tree** and name it after the property, for example `Parent`. Its filter, sorting, and columns define the list.

In the filter, `this` is the note you are filling in:

```
this.Type == "Task"
Type == "Task"
```

- The **Hierarchy property** option makes the list a tree. Without it, the list is flat.
- The view options also set whether a link or plain text is written, and whether the choice is added to the existing values or replaces them.
- The note itself is never in the list. If the tree is built on the property you are filling in, its descendants are left out too, so that no loop appears.
- If the list is empty for a note, Obsidian's default suggestions open.

## Settings

Settings are stored in `data.json`, which you can also edit by hand:

| Key | Meaning |
| --- | --- |
| `base` | Path to the rules base |
| `tree` | Tree view: `fontFamily`, `fontSize`, and `blanks` (`false` hides **(empty)** and **(missing)** in filters) |
| `sets` | Values for properties: `id`, `name`, `targetField`, `multiple`, `when`, and either `values` or `valuesFrom` (`note` and `path`) |

See [example](example) for a sample `data.json` and bases.

## Privacy

The plugin works entirely on your device: no network requests, no telemetry, no account. It changes only the properties you edit or pick.

## Known limits

- Picking in a field and editing in a cell rely on parts of Obsidian that are not documented. If an update changes them, the commands keep working and cells become read-only until the plugin is updated.
- The interface is in English and Ukrainian.

## License

[MIT](LICENSE)
