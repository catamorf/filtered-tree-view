"use strict";
const {
  AbstractInputSuggest, BasesView, Component, Keymap, MarkdownRenderer, Modal, Notice, Platform, Plugin: ObsidianPlugin,
  PluginSettingTab, Setting, SuggestModal,
  getAllTags, getLanguage, moment, parseYaml, prepareFuzzySearch, renderResults, setIcon,
} = require("obsidian");

// ===== Texts =====
// To add a language, copy the en block under its Obsidian code (es, zh) and translate the values.
// Anything missing in a language falls back to English. {0} and {1} are placeholders.

const TEXTS = {
  en: {
    viewTimeout: 'view "{0}" in "{1}" is not responding',
    noNote: '"{0}": note "{1}" not found',
    noValues: '"{0}": no list "{2}" in "{1}"',
    nothingFound: "No matches found",
    level1: "Level 1 only",
    level2: "Up to level 2",
    level3: "Up to level 3",
    all: "All",
    filterEmpty: "(empty)",
    filterMissing: "(missing)",
    allExcept: "All except {0}",
    none: "None",
    expandAll: "Expand all levels",
    treeField: "Hierarchy property",
    treeFieldEmpty: "None: flat list",
    insertAs: "Picking inserts",
    insertLink: "Link",
    insertText: "Text",
    multiple: "Picking adds to existing values",
    noBase: 'base "{0}" not found',
    baseNotPath: "data.json: base must be a path to a base",
    setsNotList: "data.json: sets must be a list",
    setNoKey: 'data.json: a set has no "{0}"',
    setRepeated: 'data.json: duplicate id "{0}"',
    setFilter: 'data.json: "{0}" has a filter; note lists are now set by a Tree view in the base',
    setSource: 'data.json: "{0}" needs exactly one of: values, valuesFrom',
    setValues: 'data.json: values in "{0}" must be a list',
    setValuesFrom: 'data.json: valuesFrom in "{0}" needs note and path',
    openNote: "open a note first",
    noSet: 'list "{0}" is no longer in the settings',
    nothingToPick: '"{0}": nothing to pick from',
    level: "Level",
    asTree: "Show as tree",
    search: "Search...",
    newSet: "Add values for a property",
    setName: "Command name",
    setNameDesc: "The same choice is available from the command palette.",
    setField: "Property",
    setFrom: "Take values from",
    fromValues: "This list",
    fromNote: "A note",
    setWords: "Values",
    setWordsDesc: "One per line.",
    setNote: "Path to the note",
    setPath: "Keys to the list",
    setPathDesc: "In a JSON block of the note, separated by dots: properties.Type.values",
    setWhen: "Only for notes",
    setWhenDesc: "A condition as in base filters, for example Type == \"Task\". Empty: for all notes.",
    whenBad: "This condition does not work: {0}",
    dateFrom: "From",
    dateTo: "To",
    dated: "(with date)",
    today: "Today",
    only: "Only",
    save: "Save",
    fillIn: "Fill in: {0}",
    optBase: "Base with rules",
    optBaseDesc: "Each Tree view in it is a list of notes for the property with the same name.",
    optTree: "Tree view",
    optBlanks: "Show (empty) and (missing) in filters",
    optBlanksDesc: "Off: notes without a value are visible only while everything is selected.",
    optFont: "Font",
    optFontDesc: "Empty: as in the theme.",
    optFontSize: "Font size",
    optFontSizeBad: "Enter a number or a size such as 1.2em.",
    optSets: "Values for properties",
    optSetsEmpty: "No properties yet.",
  },
  uk: {
    viewTimeout: "вигляд «{0}» у «{1}» не відповідає",
    noNote: "«{0}»: немає нотатки «{1}»",
    noValues: "«{0}»: у «{1}» немає переліку «{2}»",
    nothingFound: "Нічого не знайдено",
    level1: "Лише рівень 1",
    level2: "До рівня 2",
    level3: "До рівня 3",
    all: "Усі",
    filterEmpty: "(порожнє)",
    filterMissing: "(відсутнє)",
    allExcept: "Усі, крім {0}",
    none: "Нічого",
    expandAll: "Розгорнути всі рівні",
    treeField: "Поле ієрархії",
    treeFieldEmpty: "Без поля — плаский список",
    insertAs: "Вибір у полі записує",
    insertLink: "Посилання",
    insertText: "Текст",
    multiple: "Вибір у полі додає до наявних",
    noBase: "немає бази «{0}»",
    baseNotPath: "data.json: base має бути шляхом до бази",
    setsNotList: "data.json: sets має бути списком",
    setNoKey: "data.json: у наборі немає «{0}»",
    setRepeated: "data.json: id «{0}» повторюється",
    setFilter: "data.json: у «{0}» є filter; список нотаток тепер задає вигляд Tree у базі",
    setSource: "data.json: у «{0}» має бути одне з: values, valuesFrom",
    setValues: "data.json: у «{0}» values має бути списком",
    setValuesFrom: "data.json: у «{0}» valuesFrom потребує note і path",
    openNote: "спершу відкрийте нотатку",
    noSet: "списку «{0}» більше немає в налаштуваннях",
    nothingToPick: "«{0}»: немає з чого вибирати",
    level: "Рівень",
    asTree: "Показувати деревом",
    search: "Пошук...",
    newSet: "Додати значення для властивості",
    setName: "Назва команди",
    setNameDesc: "Той самий вибір є в палітрі команд.",
    setField: "Властивість",
    setFrom: "Звідки брати значення",
    fromValues: "Із цього переліку",
    fromNote: "З нотатки",
    setWords: "Значення",
    setWordsDesc: "Кожне з нового рядка.",
    setNote: "Шлях до нотатки",
    setPath: "Ключі до переліку",
    setPathDesc: "У JSON-блоці нотатки, через крапку: properties.Type.values",
    setWhen: "Лише для нотаток",
    setWhenDesc: "Умова, як у фільтрах баз, наприклад Type == \"Task\". Порожньо: для всіх.",
    whenBad: "Ця умова не працює: {0}",
    dateFrom: "Від",
    dateTo: "До",
    dated: "(з датою)",
    today: "Сьогодні",
    only: "Лише",
    save: "Зберегти",
    fillIn: "Заповніть: {0}",
    optBase: "База з правилами",
    optBaseDesc: "Кожен вигляд Tree у ній — список нотаток для властивості з такою самою назвою.",
    optTree: "Вигляд Tree",
    optBlanks: "Показувати «(порожнє)» і «(відсутнє)» у фільтрах",
    optBlanksDesc: "Якщо вимкнено, нотатки без значення видно, лише поки вибрано все.",
    optFont: "Шрифт",
    optFontDesc: "Порожньо: як у темі.",
    optFontSize: "Розмір шрифту",
    optFontSizeBad: "Введіть число або розмір, наприклад 1.2em.",
    optSets: "Значення для властивостей",
    optSetsEmpty: "Властивостей ще немає.",
  },
};

// Changing the language restarts Obsidian, so it is read once.
const texts = { ...TEXTS.en, ...TEXTS[getLanguage?.()] };
const tr = (key, ...args) => texts[key].replace(/\{(\d)\}/g, (_, i) => args[i]);

// ===== Helpers =====

const isBlank = (v) => v == null || (typeof v === "string" && v.trim() === "");
const toList = (v) => (Array.isArray(v) ? v : [v]).filter((x) => !isBlank(x));

// Property names are compared case-insensitively, as Obsidian does.
function findKey(fm, name) {
  if (Object.hasOwn(fm, name)) return name;
  const lower = name.toLowerCase();
  return Object.keys(fm).find((k) => k.toLowerCase() === lower);
}

function getProp(fm, name) {
  const key = findKey(fm, name);
  return key === undefined ? null : fm[key];
}

const linkTarget = (v) => {
  const m = /^\[\[([^\]|#]+)[^\]]*\]\]$/.exec(String(v).trim());
  return m ? m[1].trim() : null;
};

// ===== Bases queries =====

const QUERY_HOST = "filtered-tree-view-query";
const QUERY_TIMEOUT = 5000;
// An empty result may be an intermediate one, so wait a little for the full one.
const EMPTY_DELAY = 250;

// Obsidian evaluates the filter itself: the base is rendered in a hidden element as if it were embedded
// in the target note, which makes that note `this`. The query only starts once the element is in the document.
async function runQuery(plugin, markdown, target, read, failure) {
  const host = activeDocument.body.createDiv({ cls: QUERY_HOST, attr: { inert: "" } });
  const component = new Component();
  component.load();
  let timer;
  try {
    return await new Promise((resolve, reject) => {
      const finish = (view) => {
        try {
          resolve(read(view));
        } catch (e) {
          reject(e);
        }
      };
      const wait = (ms, fn) => {
        window.clearTimeout(timer);
        timer = window.setTimeout(fn, ms);
      };
      wait(QUERY_TIMEOUT, () => reject(new Error(failure)));
      plugin.queries.set(host, (view) => {
        if (view.data.data.length > 0) finish(view);
        else wait(EMPTY_DELAY, () => finish(view));
      });
      MarkdownRenderer.render(plugin.app, markdown, host, target.path, component).catch(reject);
    });
  } finally {
    window.clearTimeout(timer);
    plugin.queries.delete(host);
    component.unload();
    host.remove();
  }
}

const queryView = (plugin, set, target, read) =>
  runQuery(plugin, `![[${set.base}#${set.view}]]`, target, read, tr("viewTimeout", set.view, set.base));

// Whether a condition, written as in base filters, holds for a note.
function matches(plugin, condition, target) {
  const base = [
    "```base", "filters:", "  and:", "    - file.path == this.file.path", `    - ${JSON.stringify(condition)}`,
    "views:", `  - type: ${TREE_VIEW}`, "    name: when", "```",
  ].join("\n");
  return runQuery(plugin, base, target, ({ data }) => data.data.length > 0, tr("whenBad", condition));
}

// Bases answers an invalid condition with an empty result. For a valid one, either it or its negation holds.
async function checkCondition(plugin, condition) {
  const [target] = plugin.app.vault.getMarkdownFiles();
  if (!target) return;
  const results = await Promise.all([condition, `!(${condition})`].map((c) => matches(plugin, c, target)));
  if (!results.includes(true)) throw new Error(tr("whenBad", condition));
}

const noteField = (id) => (id?.startsWith("note.") ? id.slice("note.".length) : null);

// ===== Options =====
// Option: { text, details, value, isSame }: what to show, what to write, how to recognise a written value;
// notes also have path.

function noteOptions(app, set, target, entries, columns) {
  const cache = app.metadataCache;
  const notes = entries.filter((entry) => entry.file.path !== target.path);

  const seen = new Set();
  const repeated = new Set();
  for (const { file } of notes) (seen.has(file.basename) ? repeated : seen).add(file.basename);

  return notes.map((note) => {
    const { file } = note;
    const details = columns.map((id) => columnText(app, note, id)).filter(Boolean);
    // Notes with the same name are told apart by folder.
    if (repeated.has(file.basename)) details.push(file.parent?.path ?? "/");

    const option = { text: file.basename, details: details.join(" · "), path: file.path };
    if (set.insertAs === "text") return { ...option, ...plainValue(file.basename) };
    return {
      ...option,
      value: `[[${cache.fileToLinktext(file, target.path, true)}]]`,
      // Links are compared by the note they lead to, not by their text.
      isSame: (v) => {
        const link = linkTarget(v);
        return link !== null && cache.getFirstLinkpathDest(link, target.path)?.path === file.path;
      },
    };
  });
}

function columnText(app, entry, id) {
  const field = noteField(id);
  if (field === null) {
    const value = entry.getValue(id);
    return value?.isTruthy() ? value.toString() : "";
  }
  const fm = app.metadataCache.getFileCache(entry.file)?.frontmatter ?? {};
  return toList(getProp(fm, field)).map((v) => linkTarget(v) ?? String(v)).join(", ");
}

const plainValue = (value) => ({ value, isSame: (v) => v === value });

// List from a JSON block in a note: note is the path to it, path is the dot-separated keys.
async function readValues(app, set) {
  const { note, path } = set.valuesFrom;
  const file = app.vault.getFileByPath(note);
  if (!file) throw new Error(tr("noNote", set.name, note));
  const text = await app.vault.cachedRead(file);
  for (const [, , json] of text.matchAll(/^(`{3,})json[ \t]*\r?\n([\s\S]*?)\r?\n\1[ \t]*$/gm)) {
    let value;
    try {
      value = JSON.parse(json);
    } catch {
      continue;
    }
    for (const key of path.split(".")) value = value?.[key];
    if (Array.isArray(value)) return value;
  }
  throw new Error(tr("noValues", set.name, note, path));
}

async function loadOptions(plugin, set, target) {
  const { app } = plugin;
  if (set.view !== undefined) {
    return queryView(plugin, set, target, ({ config, data }) => {
      set.insertAs = config.get("insertAs") ?? "link";
      set.multiple = config.get("multiple") ?? true;
      const columns = config.getOrder().filter((id) => id !== "file.name");
      const options = noteOptions(app, set, target, data.data, columns);
      const treeField = noteField(config.getAsPropertyId("treeField"));
      return new OptionList(options, treeField ? pickerTree(app, set, treeField, target, options) : null);
    });
  }
  const values = set.values ?? (await readValues(app, set));
  return new OptionList(values.map((v) => ({ text: String(v), details: "", ...plainValue(v) })), null);
}

// ===== Tree =====

// A descendant of the open note can't become its parent: that would make a loop.
function pickerTree(app, set, treeField, target, options) {
  const sameField = treeField.toLowerCase() === set.targetField.toLowerCase();
  return buildTree(app, treeField, options, sameField ? target.path : null);
}

// Keeps the nodes that pass keep and returns the top ones. A greyed node is needed only while it holds a note.
function pruneTree(nodes, keep) {
  const kept = new Set();
  const hold = (node) => {
    if (kept.has(node) || !keep(node)) return;
    kept.add(node);
    node.parents.forEach(hold);
  };
  nodes.filter((node) => node.option).forEach(hold);

  const all = nodes.filter((node) => kept.has(node));
  for (const node of all) {
    node.children = node.children.filter((child) => kept.has(child));
    node.parents = node.parents.filter((parent) => kept.has(parent));
  }
  const roots = [];
  const reached = new Set();
  const trail = new Set();
  // Drop links that go back along a loop, and the greyed nodes that hold nothing without them.
  const reach = (node) => {
    reached.add(node);
    trail.add(node);
    node.children = node.children.filter((child) => {
      if (trail.has(child)) return false;
      if (!reached.has(child)) reach(child);
      return child.option || child.children.length > 0;
    });
    trail.delete(node);
  };
  const start = (node) => {
    roots.push(node);
    reach(node);
  };
  all.filter((node) => node.parents.length === 0).forEach(start);
  // The rest hangs on a loop without a root. Climb to the loop itself so that branches below it don't show twice.
  for (const node of all) {
    if (reached.has(node)) continue;
    const seen = new Set();
    let top = node;
    for (; !seen.has(top); [top] = top.parents) seen.add(top);
    start(top);
  }
  return roots;
}

// Branches by treeField. bannedPath and its descendants are left out. A parent that fails the filter stays
// without an option: it holds the structure but can't be picked.
function buildTree(app, treeField, options, bannedPath = null) {
  const cache = app.metadataCache;
  const parentsOf = (path) => {
    const file = app.vault.getFileByPath(path);
    const fm = (file && cache.getFileCache(file)?.frontmatter) ?? {};
    const parents = toList(getProp(fm, treeField))
      .map((v) => linkTarget(v))
      .map((link) => link && cache.getFirstLinkpathDest(link, path)?.path)
      .filter((p) => p && p !== path);
    return [...new Set(parents)];
  };

  const nodes = new Map();
  const add = (path, option) => {
    const node = { path, option, text: option?.text ?? app.vault.getFileByPath(path).basename, children: [] };
    nodes.set(path, node);
    return node;
  };
  for (const option of options) add(option.path, option);
  // Map also iterates over nodes added during the loop, so ancestors are followed up to the root.
  for (const node of nodes.values()) {
    node.parents = parentsOf(node.path).map((p) => nodes.get(p) ?? add(p, null));
    for (const parent of node.parents) parent.children.push(node);
  }

  const banned = new Set();
  const ban = (node) => {
    if (banned.has(node)) return;
    banned.add(node);
    node.children.forEach(ban);
  };
  if (nodes.has(bannedPath)) ban(nodes.get(bannedPath));

  return pruneTree([...nodes.values()], (node) => !banned.has(node));
}

// ===== List rows =====
// Row: { option, text, match, depth, key, hasChildren, open }; a row without an option can't be picked.

const branchKey = (path) => path.map((n) => n.path).join("\n");

class OptionList {
  constructor(options, roots) {
    this.options = options;
    this.roots = roots;
    this.opened = new Set();
  }

  get isEmpty() {
    return this.rows("").length === 0;
  }

  rows(query) {
    const search = query === "" ? null : prepareFuzzySearch(query);
    if (this.roots) return search ? this.foundTree(search) : this.browsedTree();

    const rows = this.options.map((option) => ({
      option, text: option.text, match: search ? search(option.text) : null, depth: 0,
    }));
    return search
      ? rows.filter((r) => r.match).sort((a, b) => b.match.score - a.match.score)
      : rows;
  }

  browsedTree() {
    const rows = [];
    const walk = (nodes, trail) => {
      for (const node of nodes) {
        if (trail.includes(node)) continue;
        const path = [...trail, node];
        // A note with several parents is in each branch, and each copy expands on its own.
        const key = branchKey(path);
        const open = this.opened.has(key);
        rows.push({
          option: node.option, text: node.text, match: null, depth: trail.length,
          path: node.path, key, hasChildren: node.children.length > 0, open,
        });
        if (open) walk(node.children, path);
      }
    };
    walk(this.roots, []);
    return rows;
  }

  // Matches together with their ancestors; branches with better matches come first.
  foundTree(search) {
    const walk = (nodes, trail) => nodes
      .filter((node) => !trail.includes(node))
      .map((node) => {
        const match = node.option ? search(node.text) : null;
        const below = walk(node.children, [...trail, node]);
        const score = Math.max(match ? match.score : -Infinity, ...below.map((b) => b.score));
        const row = { option: node.option, text: node.text, match, depth: trail.length };
        return { score, rows: [row, ...below.flatMap((b) => b.rows)] };
      })
      .filter((branch) => branch.score > -Infinity)
      .sort((a, b) => b.score - a.score);
    return walk(this.roots, []).flatMap((b) => b.rows);
  }

  // Shows levels 1 to level and collapses the rest.
  openTo(level) {
    this.opened.clear();
    const walk = (nodes, trail) => {
      if (trail.length >= level - 1) return;
      for (const node of nodes) {
        if (node.children.length === 0 || trail.includes(node)) continue;
        const path = [...trail, node];
        this.opened.add(branchKey(path));
        walk(node.children, path);
      }
    };
    walk(this.roots, []);
  }

  toggle(row, open = !row.open) {
    if (!row.hasChildren || row.open === open) return false;
    if (open) this.opened.add(row.key);
    else this.opened.delete(row.key);
    return true;
  }
}

function bestMatch(rows) {
  let best = -1;
  rows.forEach((r, i) => {
    if (r.match && (best < 0 || r.match.score > rows[best].match.score)) best = i;
  });
  return best;
}

function renderToggle(el, row, onToggle) {
  const toggle = el.createDiv({ cls: "filtered-tree-view-toggle" });
  if (!row.hasChildren) return;
  setIcon(toggle, row.open ? "chevron-down" : "chevron-right");
  toggle.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    onToggle(row);
  });
}

function renderRow(el, row, isTree, onToggle) {
  el.addClass("mod-complex");
  if (isTree) {
    el.addClass("filtered-tree-view-tree-row");
    el.style.setProperty("--filtered-tree-view-depth", row.depth);
    el.toggleClass("is-context", !row.option);
    renderToggle(el, row, onToggle);
  }
  const content = el.createDiv({ cls: "suggestion-content" });
  const title = content.createDiv({ cls: "suggestion-title" });
  if (row.match) renderResults(title, row.text, row.match);
  else title.setText(row.text);
  if (row.option?.details) content.createDiv({ cls: "suggestion-note", text: row.option.details });
}

// Left and right arrows collapse and expand the selected row while nothing is typed.
// chooser is Obsidian's internal list, shared by the modal and the in-field suggestions.
function registerTreeKeys(scope, getChooser, onToggle) {
  for (const [key, open] of [["ArrowRight", true], ["ArrowLeft", false]]) {
    scope.register([], key, () => {
      const chooser = getChooser();
      const row = chooser?.values?.[chooser.selectedItem];
      return row && onToggle(row, open) ? false : undefined;
    });
  }
}

// ===== Writing =====

async function writeOption(app, target, option, set) {
  await app.fileManager.processFrontMatter(target, (fm) => {
    const key = findKey(fm, set.targetField) ?? set.targetField;
    if (set.multiple === false) {
      fm[key] = Array.isArray(fm[key]) ? [option.value] : option.value;
      return;
    }
    const current = toList(fm[key]);
    if (!current.some(option.isSame)) fm[key] = [...current, option.value];
  });
}

// ===== Picking with a command =====

class PickerModal extends SuggestModal {
  constructor(app, set, list, onPick) {
    super(app);
    this.list = list;
    this.onPick = onPick;
    this.setPlaceholder(set.name);
    this.emptyStateText = tr("nothingFound");
    registerTreeKeys(this.scope, () => this.chooser, (row, open) => this.toggle(row, open));
    // Clicking a branch arrow must not take the focus from the search box.
    this.resultContainerEl.addEventListener("mousedown", (e) => e.preventDefault());
  }
  getSuggestions(query) {
    const rows = this.list.rows(query.trim());
    // The best match, rather than its ancestor, can only be selected after the list is shown.
    const best = bestMatch(rows);
    if (best > 0) queueMicrotask(() => this.chooser?.forceSetSelectedItem?.(best, null));
    return rows;
  }
  renderSuggestion(row, el) {
    renderRow(el, row, Boolean(this.list.roots), (r) => this.toggle(r));
  }
  toggle(row, open) {
    if (!this.list.toggle(row, open)) return false;
    const rows = this.list.rows("");
    this.chooser?.setSuggestions?.(rows);
    this.chooser?.forceSetSelectedItem?.(rows.findIndex((r) => r.key === row.key), null);
    return true;
  }
  selectSuggestion(row, evt) {
    if (row.option) super.selectSuggestion(row, evt);
    else this.toggle(row);
  }
  onChooseSuggestion(row) {
    this.onPick(row.option);
  }
}

// ===== Picking in the field =====

// Value fields: text and list, the same in the properties panel and in base tables. This markup is not
// documented; if it changes, picking in the field is gone but the commands keep working.
const FIELD_INPUTS = ".metadata-input-longtext, .multi-select-input";
const TABLE_CELL = '.bases-td[data-property^="note."], .filtered-tree-view-cell[data-property^="note."]';

class FieldSuggest extends AbstractInputSuggest {
  constructor(plugin, inputEl) {
    super(plugin.app, inputEl);
    this.plugin = plugin;
    this.inputEl = inputEl;
    this.set = null;
    // Shift+Enter keeps the typed text, as in the default suggestions.
    this.scope.register(["Shift"], "Enter", () => {
      this.close();
      if (!this.isList) this.inputEl.blur();
    });
    registerTreeKeys(this.scope, () => this.suggestions, (row, open) => this.toggle(row, open));
  }

  get isList() {
    return this.inputEl.hasClass("multi-select-input");
  }

  // Called on every focus; set = null turns the list off and the default suggestions work.
  prepare(set, file, field) {
    this.set = set;
    this.file = file;
    this.field = field;
    this.initial = this.inputEl.textContent;
    this.list = null;
    this.loading = null;
  }

  // One list per focus, however many times it is requested while being computed.
  load() {
    this.loading ??= (async () => {
      await this.plugin.refreshSets();
      const set = await this.plugin.setForField(this.file, this.field);
      return { set, list: set && (await loadOptions(this.plugin, set, this.file)) };
    })();
    return this.loading;
  }

  // The base view returned nothing for this note: hand the field back to the default suggestions.
  useNative() {
    this.set = null;
    if (this.inputEl.isActiveElement()) this.inputEl.dispatchEvent(new Event("input"));
  }

  // Nothing is selected until something is typed, so that a stray Enter writes nothing.
  showSuggestions(rows, selected = bestMatch(rows)) {
    super.showSuggestions(rows);
    if (rows.length) this.suggestions?.forceSetSelectedItem?.(selected, null);
  }

  toggle(row, open) {
    if (!this.list.toggle(row, open)) return false;
    const rows = this.list.rows("");
    this.showSuggestions(rows, rows.findIndex((r) => r.key === row.key));
    return true;
  }

  async getSuggestions() {
    if (!this.set || this.committing || !this.plugin.active) return [];
    try {
      if (!this.list) {
        const loading = this.load();
        const { set, list } = await loading;
        if (loading !== this.loading) return []; // the focus is already in another note
        if (!set || (set.view !== undefined && list.isEmpty)) {
          this.useNative();
          return [];
        }
        this.set = set;
        this.list = list;
      }
      // The value that was already in the field is not a search.
      const text = this.inputEl.textContent;
      const query = text === this.initial ? "" : text.replace(/^\[\[/, "").trim();
      return this.list.rows(query);
    } catch (e) {
      this.set = null;
      this.plugin.report(e);
      return [];
    }
  }

  renderSuggestion(row, el) {
    renderRow(el, row, Boolean(this.list.roots), (r) => this.toggle(r));
  }

  // Write through the field itself where possible: it keeps its value in memory,
  // would overwrite a write made past it, and saves the typed text on blur.
  selectSuggestion(row) {
    const { inputEl, set } = this;
    const { option } = row;
    if (!option) {
      this.toggle(row);
      return;
    }
    this.close();
    if (set.multiple === false && !this.isList) {
      inputEl.textContent = String(option.value);
      inputEl.blur();
      return;
    }
    if (set.multiple !== false && this.isList && this.addToList(option)) return;
    // Clear the search text, or Obsidian would save it as a value.
    inputEl.textContent = this.initial;
    inputEl.blur();
    writeOption(this.app, this.file, option, set).catch((e) => this.plugin.report(e));
  }

  addToList(option) {
    const { inputEl } = this;
    const fm = this.app.metadataCache.getFileCache(this.file)?.frontmatter ?? {};
    const exists = toList(getProp(fm, this.field)).some(option.isSame);

    this.committing = true;
    inputEl.textContent = exists ? "" : String(option.value);
    inputEl.dispatchEvent(new FocusEvent("blur"));
    this.committing = false;
    return inputEl.textContent === "";
  }
}

// ===== Tree as a base view =====

const TREE_VIEW = "filtered-tree-view";

// Level "all" expands everything. The id is stored in the tab state, hence a string.
const TREE_LEVELS = [
  { id: "1", depth: 1, text: "1", tip: tr("level1") },
  { id: "2", depth: 2, text: "2", tip: tr("level2") },
  { id: "3", depth: 3, text: "3", tip: tr("level3") },
  { id: "all", depth: Infinity, text: tr("all"), tip: tr("expandAll") },
];

const treeViewOptions = () => [
  {
    type: "property",
    key: "treeField",
    displayName: tr("treeField"),
    placeholder: tr("treeFieldEmpty"),
    filter: (id) => id.startsWith("note."),
  },
  {
    type: "dropdown",
    key: "insertAs",
    displayName: tr("insertAs"),
    default: "link",
    options: { link: tr("insertLink"), text: tr("insertText") },
  },
  {
    type: "toggle",
    key: "multiple",
    displayName: tr("multiple"),
    default: true,
  },
];

// ===== Filter menus =====
// The system select can't take several values, and an Obsidian menu closes after each click.

const SEARCH_FROM = 10; // number of values that calls for a search box

// Shared by the menus: placement next to the button, closing. onChange gets the chosen values, or null for no filter.
class FilterMenu {
  constructor(anchorEl, { onChange, onClose }) {
    this.onChange = onChange;
    this.onClose = onClose;
    this.doc = anchorEl.ownerDocument;
    this.el = this.doc.body.createDiv({ cls: "filtered-tree-view-menu", attr: { tabindex: "-1" } });
    this.el.addEventListener("keydown", (e) => this.onKey(e));
    // The filter button handles clicks on itself: otherwise the menu would close and open again at once.
    this.onOutside = (e) => {
      if (!this.el.contains(e.target) && !e.target.closest?.(".filtered-tree-view-icon")) this.close(false);
    };
    this.doc.addEventListener("mousedown", this.onOutside, true);
  }

  place(anchor) {
    const { innerWidth, innerHeight } = this.doc.defaultView;
    const { style } = this.el;
    style.minWidth = `${anchor.width}px`;
    const below = innerHeight - anchor.bottom;
    if (below >= anchor.top) style.top = `${anchor.bottom + 4}px`;
    else style.bottom = `${innerHeight - anchor.top + 4}px`;
    style.maxHeight = `${Math.max(below, anchor.top) - 12}px`;
    style.left = `${Math.max(8, Math.min(anchor.left, innerWidth - this.el.offsetWidth - 8))}px`;
  }

  close(returnFocus = true) {
    this.doc.removeEventListener("mousedown", this.onOutside, true);
    this.el.remove();
    this.onClose(returnFocus);
  }
}

class ChoiceMenu extends FilterMenu {
  constructor(anchorEl, options) {
    super(anchorEl, options);
    const { choices, chosen, multiple } = options;
    this.choices = choices;
    this.chosen = new Set(chosen ?? choices.map((c) => c.value));
    this.multiple = multiple;
    this.current = 0;
    if (choices.length > SEARCH_FROM) {
      this.searchEl = this.el.createEl("input", { type: "search", placeholder: tr("search") });
      this.searchEl.addEventListener("input", () => {
        this.current = 0;
        this.render();
      });
    }
    this.listEl = this.el.createDiv({ cls: "filtered-tree-view-menu-list" });
    this.render();
    this.place(anchorEl.getBoundingClientRect());
    // On a phone, focusing the search box would open the keyboard right away.
    (this.searchEl && !Platform.isMobile ? this.searchEl : this.el).focus();
  }

  get hasAll() {
    return this.choices.every((c) => this.chosen.has(c.value));
  }

  render() {
    const query = this.searchEl?.value.trim().toLowerCase() ?? "";
    this.shown = this.choices.filter((c) => c.text.toLowerCase().includes(query));
    if (this.multiple && query === "") this.shown.unshift({ value: null, text: tr("all") });
    this.listEl.empty();
    this.rowEls = this.shown.map((choice, i) => {
      const row = this.listEl.createDiv({ cls: "filtered-tree-view-menu-item" });
      const checked = choice.value === null ? this.hasAll : this.chosen.has(choice.value);
      const checkEl = row.createDiv({ cls: "filtered-tree-view-menu-check" });
      if (checked) setIcon(checkEl, "check");
      row.createSpan({ text: choice.text });
      if (this.multiple && choice.value !== null && this.choices.length > 1) {
        row.createDiv({ cls: "filtered-tree-view-menu-only", text: tr("only") }).addEventListener("click", (e) => {
          e.stopPropagation();
          this.current = i;
          this.chosen = new Set([choice.value, ...(choice.inside ?? [])]);
          this.commit();
          this.render();
        });
      }
      row.toggleClass("is-selected", i === this.current);
      // The focus stays in the list, or the keys would stop working after a click.
      row.addEventListener("mousedown", (e) => e.preventDefault());
      row.addEventListener("click", () => {
        this.current = i;
        this.pick(choice);
      });
      return row;
    });
  }

  // "All" ticks or unticks everything; a branch (inside) is toggled together with the nested ones.
  pick({ value, inside = [] }) {
    if (!this.multiple) {
      this.onChange([value]);
      this.close();
      return;
    }
    const isOn = value === null ? this.hasAll : this.chosen.has(value);
    const values = value === null ? this.choices.map((c) => c.value) : [value, ...inside];
    for (const v of values) {
      if (isOn) this.chosen.delete(v);
      else this.chosen.add(v);
    }
    this.commit();
    this.render();
  }

  commit() {
    this.onChange(this.hasAll ? null : [...this.chosen]);
  }

  onKey(e) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      this.current = Math.max(0, Math.min(this.current + step, this.shown.length - 1));
      this.rowEls.forEach((row, i) => row.toggleClass("is-selected", i === this.current));
      this.rowEls[this.current]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" || (e.key === " " && e.target !== this.searchEl)) {
      if (this.shown[this.current]) this.pick(this.shown[this.current]);
    } else if (e.key === "Escape" || e.key === "Tab") {
      this.close();
    } else {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
  }
}

// A date or a range above the same list. While both dates are equal, the second follows the first,
// so setting "From" is enough to pick one day. The filter is [from, to, ...ticked rows].
class DateMenu extends ChoiceMenu {
  constructor(anchorEl, options) {
    super(anchorEl, { ...options, multiple: true, chosen: options.chosen?.slice(2) });
    this.range = options.chosen?.slice(0, 2) ?? ["", ""];
    this.inputs = [tr("dateFrom"), tr("dateTo")].map((text, i) => this.addInput(text, i));
    const todayEl = this.el.createEl("button", { text: tr("today") });
    this.listEl.before(todayEl);
    todayEl.addEventListener("click", () => {
      const today = moment().format("YYYY-MM-DD");
      this.setRange([today, today]);
    });
    this.listEl.tabIndex = 0;
    this.render();
    this.place(anchorEl.getBoundingClientRect());
    this.inputs[0].focus();
  }

  addInput(text, i) {
    const label = this.el.createEl("label", { cls: "filtered-tree-view-menu-date" });
    this.listEl.before(label);
    label.createSpan({ text });
    const input = label.createEl("input", { type: "date" });
    input.value = this.range[i];
    input.addEventListener("change", () => this.setDate(i, input.value));
    return input;
  }

  // There is no range yet during super().
  get hasRange() {
    return Boolean(this.range?.some(Boolean));
  }

  get hasAll() {
    return super.hasAll && !this.hasRange;
  }

  render() {
    super.render();
    // Nothing but dates: the "All" row is enough.
    if (this.choices.length === 1) this.rowEls.pop()?.remove();
  }

  setDate(i, date) {
    // While the year is being typed, the field yields dates like 0002-12-30.
    if (date && date < "1000") return;
    const [from, to] = this.range;
    const range = [from, to];
    range[i] = date;
    if (i === 0 && (to === from || (to && to < date))) range[1] = date;
    if (i === 1 && date && date < from) range[0] = date;
    this.setRange(range);
  }

  setRange(range) {
    const hadRange = this.hasRange;
    this.range = range;
    // A date hides the notes without one until they are ticked again.
    if (!hadRange && this.hasRange) this.chosen = new Set([DATED]);
    else if (hadRange && !this.hasRange && this.chosen.size === 1) this.chosen = new Set(this.choices.map((c) => c.value));
    this.commit();
    this.render();
  }

  pick(choice) {
    if (choice.value === null && this.hasRange) {
      this.range = ["", ""];
      this.chosen.clear(); // "All" drops the limits and ticks everything
    }
    super.pick(choice);
  }

  commit() {
    if (!this.chosen.has(DATED)) this.range = ["", ""];
    this.inputs.forEach((input, i) => {
      if (input.value !== this.range[i]) input.value = this.range[i];
    });
    this.onChange(this.hasAll ? null : [...this.range, ...this.chosen]);
  }

  // Keys pressed in the date fields belong to them.
  onKey(e) {
    if (!e.target.matches("input, button") || e.key === "Escape") super.onKey(e);
    else if (e.key === "Enter" && e.target.type === "date") this.close();
  }
}

// ===== Column filters =====
// A filter is an array of text values and one match is enough; an empty array lets nothing through.
// An empty property and a property the note doesn't have are values of their own.
// For a date column the array starts with the limits [from, to], both inclusive; an empty one is no limit.

const DATE = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}.*)?$/;

const EMPTY = "";
const MISSING = "\0";
const DATED = "\u0001"; // one row instead of all the dates in a date column

const byText = (a, b) => a.text.localeCompare(b.text, undefined, { numeric: true });

// Column values of a note; null for columns without a filter (formulas, file size and times).
function filterValues(app, file, id) {
  const meta = app.metadataCache.getFileCache(file) ?? {};
  const field = id === "file.tags" ? "tags" : noteField(id);
  if (field === null) return null;
  const fm = meta.frontmatter ?? {};
  const raw = id === "file.tags" ? getAllTags(meta) ?? [] : toList(getProp(fm, field));
  if (raw.length === 0) return [findKey(fm, field) === undefined ? MISSING : EMPTY];
  if (field.toLowerCase() === "tags") return [...new Set(raw.map((v) => String(v).replace(/^#/, "")))];
  return raw.map((v) => linkTarget(v)?.split("/").pop() ?? String(v));
}

function valueText(value) {
  if (value === EMPTY) return tr("filterEmpty");
  if (value === MISSING) return tr("filterMissing");
  if (value === DATED) return tr("dated");
  return value.split("/").pop().replace(/\.md$/, "");
}

const passes = (values, wanted) => wanted.some((w) => values.includes(w));

const passesDates = (values, [from, to, ...wanted]) => values.some((v) => {
  if (!DATE.test(v)) return wanted.includes(v);
  const day = v.slice(0, 10);
  return wanted.includes(DATED) && (!from || day >= from) && (!to || day <= to);
});

// "(empty)" and "(missing)" close the list unless turned off in the settings (blanks).
function toChoices(values, blanks) {
  const isBlankValue = (v) => v === EMPTY || v === MISSING;
  const real = values.filter((v) => !isBlankValue(v));
  const isDates = real.length > 0 && real.every((v) => DATE.test(v));
  const special = blanks ? [EMPTY, MISSING].filter((v) => values.includes(v)) : [];
  const choices = isDates ? [] : real.map((v) => ({ value: v, text: v })).sort(byText);
  return [...choices, ...[...(isDates ? [DATED] : []), ...special].map((v) => ({ value: v, text: valueText(v) }))];
}

const isDateList = (choices) => choices?.[0]?.value === DATED;

// A column without a single value needs no filter.
function filterChoices(lists, blanks) {
  const choices = toChoices([...new Set(lists.flat())], blanks);
  const isUseful = choices.length > 1 || choices.some((c) => c.value !== EMPTY && c.value !== MISSING);
  return isUseful ? choices : null;
}

// All distinct nodes under roots, roots included.
function treeNodes(roots) {
  const found = new Set(roots);
  for (const node of found) node.children.forEach((child) => found.add(child));
  return [...found];
}

// Tree or flat list: kept per device, shared by all trees in the vault.
const LAYOUT_KEY = "filtered-tree-view-layout";

const PAGE = 100; // rows drawn at a time

// ===== View =====

class TreeView extends BasesView {
  constructor(controller, containerEl, plugin) {
    super(controller);
    this.type = TREE_VIEW;
    this.plugin = plugin;
    this.el = containerEl.createDiv({ cls: "filtered-tree-view-view", attr: { tabindex: "0" } });
    this.opened = new Set();
    this.level = "1"; // null once branches are expanded by hand
    this.filters = new Map(); // column → chosen values; no entry means no filter
    this.before = null; // what was expanded before filtering: { opened, level }
    this.selected = null; // selected row: { key, path }
    this.layout = { flat: false, ...plugin.app.loadLocalStorage(LAYOUT_KEY) };
    this.scroll = 0;
    // Without rows the scroll position is always 0 and must not replace the saved one.
    this.el.addEventListener("scroll", () => {
      if (!this.rows?.length) return;
      this.scroll = this.el.scrollTop;
      this.drawVisible();
    });
    this.el.addEventListener("keydown", (e) => this.onKey(e));
    // Update postponed while editing. The focus moves with a delay, so check a moment later.
    this.el.addEventListener("focusout", () => window.setTimeout(() => {
      if (this.isStale && !this.isEditing()) this.update();
    }));
    this.applySettings();
    plugin.trees.add(this);
  }

  onunload() {
    this.menu?.close(false);
    this.plugin.trees.delete(this);
    this.el.remove();
  }

  // An empty value keeps the theme font.
  applySettings() {
    const { fontFamily, fontSize } = this.plugin.settings.tree ?? {};
    const { style } = this.el;
    style.setProperty("--filtered-tree-view-font", fontFamily || "inherit");
    style.setProperty("--filtered-tree-view-font-size",
      typeof fontSize === "number" ? `${fontSize}px` : fontSize || "inherit");
    if (this.entries) this.update();
  }

  // Obsidian keeps this state in the tab history and restores it on "back".
  getEphemeralState() {
    const { before } = this;
    return {
      opened: [...this.opened],
      level: this.level,
      before: before && { opened: [...before.opened], level: before.level },
      filters: [...this.filters],
      selected: this.selected,
      scroll: this.scroll,
    };
  }

  setEphemeralState(state) {
    if (Array.isArray(state?.opened)) {
      this.opened = new Set(state.opened);
      this.level = state.level ?? null;
      this.before = state.before ? { ...state.before, opened: new Set(state.before.opened) } : null;
      this.filters = new Map((state.filters ?? []).filter(([, values]) => Array.isArray(values)));
      this.selected = state.selected ?? null;
      this.scroll = state.scroll ?? 0;
    }
    if (!this.list) return;
    this.buildList();
    this.render();
  }

  // The base itself sets the notes, their order and the columns.
  onDataUpdated() {
    const host = this.el.closest(`.${QUERY_HOST}`);
    if (host) {
      this.plugin.queries.get(host)?.(this);
      return;
    }
    // New rows would take the cursor out of the cell, so wait until it is left.
    this.isStale = this.isEditing();
    if (!this.isStale) this.update();
  }

  isEditing() {
    const { activeElement } = this.el.ownerDocument;
    return this.el.contains(activeElement) && activeElement.type !== "checkbox"
      && Boolean(activeElement.closest(".filtered-tree-view-cell"));
  }

  update() {
    this.isStale = false;
    const { config, data } = this;
    this.treeField = config.getAsPropertyId("treeField");
    this.entries = data.data.map((entry) => ({ text: entry.file.basename, path: entry.file.path, entry }));
    this.columns = config.getOrder().filter((id) => id !== "file.name");
    this.buildChoices();
    this.buildList();
    this.render();
  }

  // Choices for each column filter. The tree property picks branches, a note with all its descendants;
  // notes with neither parents nor children go by what the property holds.
  buildChoices() {
    const { app, entries, treeField } = this;
    const blanks = this.plugin.settings.tree?.blanks !== false;
    if (!blanks) this.dropBlanks();
    this.values = new Map();
    this.choices = new Map();
    for (const id of this.columns) {
      if (id === treeField) continue;
      const lists = entries.map((o) => filterValues(app, o.entry.file, id));
      const choices = lists.includes(null) ? null : filterChoices(lists, blanks);
      if (!choices) continue;
      this.choices.set(id, choices);
      this.values.set(id, new Map(entries.map((o, i) => [o.path, lists[i]])));
    }
    const nodes = treeNodes(this.tree(entries));
    const isBranch = (node) => node.children.length > 0;
    this.branches = new Map(nodes.filter(isBranch)
      .map((node) => [node.path, treeNodes([node]).filter(isBranch).map((n) => n.path)]));
    this.rootValues = new Map(nodes.filter((node) => node.option && node.parents.length === 0)
      .map((node) => [node.path, filterValues(app, node.option.entry.file, treeField)]));
    if (this.branches.size > 0) {
      this.choices.set(treeField, [
        ...nodes.filter(isBranch).map((n) => ({ value: n.path, text: n.text, inside: this.branches.get(n.path) })).sort(byText),
        ...toChoices([...new Set([...this.rootValues.values()].flat())], blanks),
      ]);
    }
  }

  // Turned off in the settings: also drop these rows from filters set earlier.
  dropBlanks() {
    for (const [id, wanted] of this.filters) {
      const rest = wanted.filter((v, i) => v !== MISSING && (v !== EMPTY || (i < 2 && wanted.includes(DATED))));
      if (rest.length === wanted.length) continue;
      if (rest.length > 0) this.filters.set(id, rest);
      else this.filters.delete(id);
    }
  }

  pickBranches(roots, wanted) {
    const { branches, rootValues } = this;
    // Only "(empty)" or "(missing)" looks for every note without parents, including those that have a branch.
    const onlyRoots = !wanted.some((v) => branches.has(v));
    return pruneTree(treeNodes(roots), ({ path, parents }) => {
      if (rootValues.has(path) && (onlyRoots || !branches.has(path))) return passes(rootValues.get(path), wanted);
      return branches.has(path) ? wanted.includes(path) : parents.some((p) => wanted.includes(p.path));
    });
  }

  tree(entries) {
    return buildTree(this.app, noteField(this.treeField) ?? "", entries);
  }

  buildList() {
    const { filters, treeField } = this;
    const entries = this.entries.filter((o) => [...this.values].every(([id, lists]) =>
      !filters.has(id) || (isDateList(this.choices.get(id)) ? passesDates : passes)(lists.get(o.path), filters.get(id))));
    const roots = this.tree(entries);
    const byBranch = this.choices.has(treeField) && filters.has(treeField);
    const shown = byBranch ? this.pickBranches(roots, filters.get(treeField)) : roots;
    this.list = new OptionList(entries, this.isFlat ? this.flatten(entries, shown) : shown);
    this.list.opened = this.opened;
  }

  // Without a hierarchy there is no switch and the list is flat anyway.
  get isFlat() {
    return this.layout.flat && this.choices.has(this.treeField);
  }

  // The same notes without branches, in the order of the base, each one once.
  flatten(entries, roots) {
    const paths = new Set(treeNodes(roots).map((node) => node.path));
    return entries.filter((o) => paths.has(o.path))
      .map((option) => ({ path: option.path, option, text: option.text, children: [], parents: [] }));
  }

  switchLayout() {
    this.layout.flat = !this.layout.flat;
    this.app.saveLocalStorage(LAYOUT_KEY, this.layout);
    this.menu?.close(false);
    this.buildList();
    // Filters changed in the flat list may have reset the expanded branches.
    if (!this.isFlat && this.level) this.list.openTo(this.levelDepth());
    this.scroll = 0;
    this.render();
  }

  levelDepth() {
    return TREE_LEVELS.find((l) => l.id === this.level).depth;
  }

  // A filter expands the tree to show what was found; removing it restores the previous state.
  setFilter(id, values) {
    if (this.filters.size === 0) this.before = { opened: new Set(this.opened), level: this.level };
    if (!values) this.filters.delete(id);
    else this.filters.set(id, values);
    if (this.filters.size === 0 && this.before) {
      ({ opened: this.opened, level: this.level } = this.before);
      this.before = null;
    }
    this.buildList();
    this.scroll = 0;
    if (this.filters.size > 0) this.openTo("all");
    else this.render();
  }

  openTo(id) {
    this.level = id;
    this.list.openTo(this.levelDepth());
    this.scroll = 0;
    this.render();
  }

  toggle(row, open) {
    if (!this.list.toggle(row, open)) return;
    this.level = null;
    this.render();
  }

  // ----- Keyboard -----

  onKey(e) {
    if (e.target !== this.el || !this.rows?.length || e.altKey) return;
    const i = this.selectedIndex();
    const row = this.rows[i];
    const withMod = e.ctrlKey || e.metaKey;
    if (e.key === "Enter") {
      if (!row) return;
      if (e.shiftKey) this.toggleBranch(row);
      else this.open(row, e);
    } else if (withMod || e.shiftKey) {
      return;
    } else if (e.key === "ArrowDown") {
      this.select(Math.min(i + 1, this.rows.length - 1), true);
    } else if (e.key === "ArrowUp") {
      this.select(Math.max(i - 1, 0), true);
    } else if (e.key === "ArrowRight" && row) {
      if (row.hasChildren && row.open) this.select(i + 1, true);
      else this.toggle(row, true);
    } else if (e.key === "ArrowLeft" && row) {
      if (row.open) this.toggle(row, false);
      else this.select(this.rows.findLastIndex((r, n) => n < i && r.depth < row.depth), true);
    } else {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
  }

  // A filter changes the key of a branch, then look for the same note.
  selectedIndex() {
    const { rows, selected } = this;
    if (!selected) return -1;
    const exact = rows.findIndex((r) => r.key === selected.key);
    return exact >= 0 ? exact : rows.findIndex((r) => r.path === selected.path);
  }

  select(i, reveal = false) {
    const row = this.rows[i];
    if (!row) return;
    this.selected = { key: row.key, path: row.path };
    while (reveal && i >= this.rowEls.length) this.drawPage();
    this.rowEls.forEach((el, n) => el.toggleClass("is-selected", n === i));
    if (reveal) this.rowEls[i].scrollIntoView({ block: "nearest" });
  }

  open(row, e) {
    this.app.workspace.openLinkText(row.path, "", Keymap.isModEvent(e));
  }

  // Repeating it on the same note removes the filter. A note without children has no branch.
  toggleBranch({ path }) {
    const branch = this.branches.get(path);
    if (!branch) return;
    const now = this.filters.get(this.treeField) ?? [];
    const isSame = now.length === branch.length && branch.every((p) => now.includes(p));
    this.setFilter(this.treeField, isSame ? null : branch);
    this.select(this.selectedIndex(), true);
  }

  // The cell editor calls this when it is done.
  focus() {
    this.takeFocus();
  }

  // Lets the keys work right after opening a base or going back. Embedded bases don't take the focus.
  takeFocus() {
    if (this.menu) return; // between day and month a date field loses the focus for a moment
    const { activeElement, body } = this.el.ownerDocument;
    const own = this.el.closest('.workspace-leaf.mod-active .workspace-leaf-content[data-type="bases"]');
    if (own && activeElement === body) this.el.focus({ preventScroll: true });
  }

  // ----- Rendering -----

  render() {
    const { el, columns, config } = this;
    el.empty();
    el.style.setProperty("--filtered-tree-view-columns", columns.length);

    const header = el.createDiv({ cls: "filtered-tree-view-row is-header" });
    const nameEl = header.createDiv({ cls: "filtered-tree-view-name" });
    nameEl.createSpan({ text: config.getDisplayName("file.name") });
    // Icons don't depend on the filter, so they don't shift when it hides something.
    if (this.choices.has(this.treeField)) this.renderSwitch(nameEl);
    if (this.choices.has(this.treeField) && !this.isFlat) this.renderLevels(nameEl);
    // The tree property usually has no column of its own, but its filter is still needed.
    if (!columns.includes(this.treeField)) this.renderFilter(nameEl, this.treeField);
    for (const id of columns) {
      const titleEl = header.createDiv({ cls: "filtered-tree-view-title" });
      titleEl.createSpan({ text: config.getDisplayName(id) });
      this.renderFilter(titleEl, id);
    }

    this.rows = this.list.rows("");
    this.rowEls = [];
    this.drawVisible();
    if (this.rows.length === 0) el.createDiv({ cls: "filtered-tree-view-empty", text: tr("nothingFound") });
    this.select(this.selectedIndex());
    // The header is sticky, so the selected row must not hide under it.
    el.style.scrollPaddingTop = `${header.offsetHeight}px`;
    el.scrollTop = this.scroll;
    this.takeFocus();
  }

  // Rows are drawn in pages: cell editors are expensive, and a large base has thousands of notes.
  drawVisible() {
    const { el, rows, rowEls } = this;
    while (rowEls.length < rows.length
      && (rowEls.length === 0 || el.scrollHeight < this.scroll + 2 * el.clientHeight)) this.drawPage();
  }

  drawPage() {
    const from = this.rowEls.length;
    this.rowEls.push(...this.rows.slice(from, from + PAGE).map((row, i) => this.renderRow(row, from + i)));
    this.rowEls[this.selectedIndex()]?.toggleClass("is-selected", true);
  }

  renderFilter(parentEl, id) {
    const known = this.choices.get(id);
    if (!known) return;
    const chosen = this.filters.get(id);
    const name = this.config.getDisplayName(id);
    const onChange = (values) => this.setFilter(id, values);
    if (isDateList(known)) {
      const [from, to, ...wanted] = chosen ?? [];
      const days = [...new Set([from, to])].map((day) => day || "…").join(" – ");
      const text = chosen && [from || to ? days : null, ...known.map((c) => c.value).filter((v) => wanted.includes(v)
        && !(v === DATED && (from || to))).map(valueText)].filter(Boolean).join(", ");
      this.renderMenuIcon(parentEl, "list-filter", name, chosen ? text || tr("none") : tr("all"), DateMenu,
        { choices: known, chosen, onChange }).toggleClass("is-active", Boolean(chosen));
      return;
    }
    // A chosen value may be gone from the notes; keep it in the list so that it can be unticked.
    const lost = (chosen ?? []).filter((v) => !known.some((c) => c.value === v)).map((v) => ({ value: v, text: valueText(v) }));
    const choices = [...known, ...lost];
    this.renderMenuIcon(parentEl, "list-filter", name, this.filterText(choices, chosen), ChoiceMenu,
      { choices, chosen, multiple: true, onChange }).toggleClass("is-active", Boolean(chosen));
  }

  // The shorter of the two lists: what is chosen or what is left out.
  filterText(choices, chosen) {
    if (!chosen) return tr("all");
    if (chosen.length === 0) return tr("none");
    const names = (isOn) => choices.filter((c) => chosen.includes(c.value) === isOn).map((c) => c.text);
    const [on, off] = [names(true), names(false)];
    return off.length > 0 && off.length < on.length ? tr("allExcept", off.join(", ")) : on.join(", ");
  }

  renderLevels(parentEl) {
    const text = TREE_LEVELS.find((l) => l.id === this.level)?.text ?? "–";
    this.renderMenuIcon(parentEl, "layers", tr("level"), text, ChoiceMenu, {
      choices: TREE_LEVELS.map(({ id, tip }) => ({ value: id, text: tip })),
      chosen: [this.level],
      multiple: false,
      onChange: ([id]) => this.openTo(id),
    });
  }

  renderSwitch(parentEl) {
    const { flat } = this.layout;
    const button = this.renderIcon(parentEl, "list-tree", tr("asTree"), () => this.switchLayout());
    button.setAttribute("aria-pressed", String(!flat));
    button.toggleClass("is-on", !flat);
  }

  // The icon doesn't show the choice, so the tooltip does. Menus are told apart by label: the header may be redrawn.
  renderMenuIcon(parentEl, icon, label, text, Menu, options) {
    const button = this.renderIcon(parentEl, icon, `${label}: ${text}`, () => {
      const isSame = this.menuLabel === label;
      this.menu?.close();
      if (isSame) return;
      this.menuLabel = label;
      this.menu = new Menu(button, {
        ...options,
        onClose: (returnFocus) => {
          this.menu = this.menuLabel = null;
          if (returnFocus) this.el.focus({ preventScroll: true });
        },
      });
    });
    return button;
  }

  renderIcon(parentEl, icon, label, onClick) {
    const button = parentEl.createDiv({
      cls: "clickable-icon filtered-tree-view-icon", attr: { role: "button", tabindex: "0", "aria-label": label },
    });
    setIcon(button, icon);
    button.addEventListener("click", onClick);
    button.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return button;
  }

  renderRow(row, i) {
    const rowEl = this.el.createDiv({ cls: "filtered-tree-view-row filtered-tree-view-tree-row" });
    rowEl.dataset.path = row.path;
    rowEl.toggleClass("is-context", !row.option);
    rowEl.addEventListener("click", () => this.select(i));

    const nameEl = rowEl.createDiv({ cls: "filtered-tree-view-name" });
    nameEl.style.setProperty("--filtered-tree-view-depth", row.depth);
    if (!this.isFlat) {
      renderToggle(nameEl, row, () => {
        this.select(i);
        this.toggle(row);
      });
    }
    const link = nameEl.createEl("a", { cls: "internal-link suggestion-title", text: row.text });
    link.addEventListener("click", (e) => {
      e.preventDefault();
      this.select(i);
      this.open(row, e);
    });

    for (const id of this.columns) {
      const cell = rowEl.createDiv({ cls: "filtered-tree-view-cell", attr: { "data-property": id } });
      if (row.option) this.renderCell(cell, id, row.option.entry);
    }
    return rowEl;
  }

  // The editor of Obsidian's own table: createRenderer is in BasesView but not in the API typings.
  // Without it, cells only show their values.
  renderCell(cell, id, entry) {
    if (noteField(id) === null || !this.createRenderer) {
      entry.getValue(id)?.renderTo(cell, this.app.renderContext);
      return;
    }
    const renderer = this.createRenderer(id, cell);
    renderer.render(entry);
    cell.addEventListener("click", (e) => {
      const editor = renderer.propertyEditor;
      if (e.target === cell && editor && editor.type !== "checkbox") editor.focus("end");
    });
  }
}

// ===== Settings =====

function checkSet(s) {
  for (const key of ["id", "name", "targetField"]) {
    if (typeof s?.[key] !== "string" || !s[key].trim()) throw new Error(tr("setNoKey", key));
  }
  if (s.filter !== undefined) throw new Error(tr("setFilter", s.name));
  if ((s.values === undefined) === (s.valuesFrom === undefined)) throw new Error(tr("setSource", s.name));
  if (s.values !== undefined && !Array.isArray(s.values)) throw new Error(tr("setValues", s.name));
  if (s.valuesFrom && !(typeof s.valuesFrom.note === "string" && typeof s.valuesFrom.path === "string")) {
    throw new Error(tr("setValuesFrom", s.name));
  }
}

// Values for a property: changes apply on "Save" only, as a half-finished set would break the others.
class SetModal extends Modal {
  constructor(plugin, set, onSave) {
    super(plugin.app);
    this.plugin = plugin;
    this.set = set;
    this.onSave = onSave;
    this.draft = {
      name: set.name ?? "",
      targetField: set.targetField ?? "",
      source: set.valuesFrom ? "note" : "values",
      values: (set.values ?? []).map(String).join("\n"),
      note: set.valuesFrom?.note ?? "",
      path: set.valuesFrom?.path ?? "",
      multiple: set.multiple !== false,
      when: set.when ?? "",
    };
  }

  onOpen() {
    this.setTitle(this.set.targetField ?? tr("newSet"));
    this.render();
  }

  render() {
    const { contentEl, draft } = this;
    contentEl.empty();
    const row = (name, desc = "") => new Setting(contentEl).setName(name).setDesc(desc);
    const text = (key, name, desc) => row(name, desc)
      .addText((c) => c.setValue(draft[key]).onChange((v) => { draft[key] = v; }));

    text("targetField", tr("setField"));
    text("name", tr("setName"), tr("setNameDesc"));
    row(tr("setFrom")).addDropdown((c) => c
      .addOptions({ values: tr("fromValues"), note: tr("fromNote") })
      .setValue(draft.source)
      .onChange((v) => {
        draft.source = v;
        this.render();
      }));
    if (draft.source === "values") {
      row(tr("setWords"), tr("setWordsDesc")).addTextArea((c) => {
        c.setValue(draft.values).onChange((v) => { draft.values = v; });
        c.inputEl.rows = 8;
      });
    } else {
      text("note", tr("setNote"));
      text("path", tr("setPath"), tr("setPathDesc"));
    }
    row(tr("multiple")).addToggle((c) => c.setValue(draft.multiple).onChange((v) => { draft.multiple = v; }));
    text("when", tr("setWhen"), tr("setWhenDesc"));
    new Setting(contentEl).addButton((c) => c.setButtonText(tr("save")).setCta().onClick(() => this.save()));
  }

  async save() {
    try {
      const { draft } = this;
      // Keys without a control are kept; the id never changes because the hotkey is tied to it.
      const set = { ...this.set, name: draft.name.trim(), targetField: draft.targetField.trim() };
      delete set.values;
      delete set.valuesFrom;
      delete set.when;
      if (!set.name) throw new Error(tr("fillIn", tr("setName")));
      if (!set.targetField) throw new Error(tr("fillIn", tr("setField")));
      if (draft.source === "values") {
        const lines = draft.values.split("\n").map((line) => line.trim()).filter(Boolean);
        if (lines.length === 0) throw new Error(tr("fillIn", tr("setWords")));
        // Numbers from data.json stay numbers.
        set.values = lines.map((line) => this.set.values?.find((v) => String(v) === line) ?? line);
      } else {
        set.valuesFrom = { note: draft.note.trim(), path: draft.path.trim() };
        if (!set.valuesFrom.path) throw new Error(tr("fillIn", tr("setPath")));
        await readValues(this.app, set);
      }
      set.multiple = draft.multiple;
      if (draft.when.trim()) {
        set.when = draft.when.trim();
        await checkCondition(this.plugin, set.when);
      }
      await this.onSave(set);
      this.close();
    } catch (e) {
      new Notice(e.message, 8000);
    }
  }
}

// Obsidian builds the tab from these definitions.
class SettingsTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  // A key may point inside an object: "tree.fontSize".
  getControlValue(key) {
    const value = key.split(".").reduce((o, k) => o?.[k], this.plugin.settings);
    return typeof value === "number" ? String(value) : value;
  }

  async setControlValue(key, value) {
    const { settings } = this.plugin;
    if (key === "base") settings.base = value;
    else {
      const name = key.slice("tree.".length);
      const isPixels = name === "fontSize" && /^\d+(\.\d+)?$/.test(value.trim());
      settings.tree = { ...settings.tree, [name]: isPixels ? Number(value) : value };
    }
    await this.plugin.saveSettings();
  }

  getSettingDefinitions() {
    const { settings } = this.plugin;
    const sets = Array.isArray(settings.sets) ? settings.sets : [];
    const save = async () => {
      settings.sets = sets;
      await this.plugin.saveSettings();
      this.update();
    };
    const edit = (old) => new SetModal(this.plugin, old, (set) => {
      sets[sets.indexOf(old)] = set;
      return save();
    }).open();
    const add = () => new SetModal(this.plugin, {}, (set) => {
      let id = `list-${set.targetField.toLowerCase().replace(/\s+/g, "-")}`;
      while (sets.some((s) => s.id === id)) id += "-2";
      sets.push({ id, ...set });
      return save();
    }).open();

    return [
      {
        name: tr("optBase"),
        desc: tr("optBaseDesc"),
        control: { type: "file", key: "base", filter: (file) => file.extension === "base" },
      },
      {
        type: "group",
        heading: tr("optTree"),
        items: [
          {
            name: tr("optBlanks"),
            desc: tr("optBlanksDesc"),
            control: { type: "toggle", key: "tree.blanks", defaultValue: true },
          },
          {
            name: tr("optFont"),
            desc: tr("optFontDesc"),
            control: { type: "text", key: "tree.fontFamily", placeholder: "Georgia, serif" },
          },
          {
            name: tr("optFontSize"),
            desc: tr("optFontDesc"),
            control: {
              type: "text",
              key: "tree.fontSize",
              placeholder: "14",
              validate: (v) => (/^(\d+(\.\d+)?(px|pt|em|rem|%)?)?$/.test(v.trim()) ? undefined : tr("optFontSizeBad")),
            },
          },
        ],
      },
      {
        type: "list",
        heading: tr("optSets"),
        emptyState: tr("optSetsEmpty"),
        addItem: { name: tr("newSet"), action: add },
        onReorder: (from, to) => {
          sets.splice(to, 0, ...sets.splice(from, 1));
          save();
        },
        onDelete: (index) => {
          sets.splice(index, 1);
          save();
        },
        items: sets.map((s) => ({
          name: String(s?.targetField ?? ""),
          desc: Array.isArray(s?.values) ? s.values.join(", ") : `${s?.valuesFrom?.note}: ${s?.valuesFrom?.path}`,
          searchable: false,
          action: () => edit(s),
        })),
      },
    ];
  }
}

// ===== Plugin =====

class FilteredTreeViewPlugin extends ObsidianPlugin {
  async onload() {
    this.active = true;
    this.sets = [];
    this.fields = new WeakMap();
    this.queries = new Map();
    this.trees = new Set();
    this.settings = {};
    // false when the core plugin Bases is off.
    this.hasViews = this.registerBasesView(TREE_VIEW, {
      name: "Tree",
      icon: "list-tree",
      factory: (controller, containerEl) => new TreeView(controller, containerEl, this),
      options: treeViewOptions,
    });
    this.settings = (await this.loadData()) ?? {};
    this.trees.forEach((tree) => tree.applySettings());
    this.addSettingTab(this.settingsTab = new SettingsTab(this.app, this));
    this.replaceNativeSuggest();
    this.watchFields(window.document);
    this.registerEvent(this.app.workspace.on("window-open", (_, win) => this.watchFields(win.document)));
    // The rules base is only visible once the vault has loaded.
    this.app.workspace.onLayoutReady(() => this.start());
  }

  onunload() {
    this.active = false;
  }

  async start() {
    this.started = true;
    try {
      await this.refreshSets();
      this.refreshCommands();
    } catch (e) {
      this.report(e);
    }
  }

  refreshCommands() {
    this.commandIds?.forEach((id) => this.removeCommand?.(id));
    this.commandIds = this.sets.map((set) => set.id);
    for (const { id, name } of this.sets) {
      this.addCommand({ id, name, icon: "list-filter", callback: () => this.run(id) });
    }
  }

  async saveSettings() {
    await this.saveData(this.settings);
    await this.applySettings();
  }

  // data.json was changed outside the settings: by sync or in an editor.
  async onExternalSettingsChange() {
    this.settings = (await this.loadData()) ?? {};
    await this.applySettings();
    this.settingsTab?.update?.();
  }

  async applySettings() {
    this.trees.forEach((tree) => tree.applySettings());
    if (this.started) await this.start();
  }

  // Catch the focus before the field does, so that the list opens on this same focus.
  watchFields(doc) {
    this.registerDomEvent(doc, "focus", (e) => this.onFieldFocus(e.target), { capture: true });
  }

  onFieldFocus(el) {
    if (!el?.matches?.(FIELD_INPUTS)) return;
    const cell = el.closest(TABLE_CELL);
    const field = cell ? noteField(cell.dataset.property) : el.closest(".metadata-property")?.dataset.propertyKey;
    if (!field) return;

    let set = null;
    let file = null;
    // A field that isn't the last one in a list edits an existing value: leave it alone.
    const isEdit = el.hasClass("multi-select-input") && el.nextElementSibling;
    if (!isEdit) {
      file = cell ? this.fileOfRow(cell) : this.fileOf(el);
      // The when condition is checked when the list opens; hold the default suggestions back until then.
      if (file) set = this.setsFor(field)[0] ?? null;
    }

    let suggest = this.fields.get(el);
    if (!suggest) {
      if (!set) return;
      suggest = new FieldSuggest(this, el);
      this.fields.set(el, suggest);
    }
    suggest.prepare(set, file, field);
  }

  // The note the field belongs to: the properties panel may be in a tab that isn't active.
  fileOf(el) {
    let file = null;
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (leaf.view.containerEl.contains(el)) file = leaf.view.file;
    });
    return file ?? this.app.workspace.getActiveFile();
  }

  // A table doesn't tell the note of a row; its path is only in the file name column.
  fileOfRow(cell) {
    const treeRow = cell.closest(".filtered-tree-view-tree-row");
    if (treeRow) return this.app.vault.getFileByPath(treeRow.dataset.path);
    const link = cell.closest(".bases-tr")?.querySelector('[data-property="file.name"] [data-href]');
    return link ? this.app.vault.getFileByPath(link.dataset.href) : null;
  }

  // Lists from the settings come before base views.
  setsFor(field) {
    return this.sets.filter((s) => s.targetField.toLowerCase() === field.toLowerCase());
  }

  async setForField(file, field) {
    for (const set of this.setsFor(field)) {
      if (!set.when || (await matches(this, set.when, file))) return set;
    }
    return null;
  }

  // The default suggestions don't open in fields where our list works.
  replaceNativeSuggest() {
    const proto = AbstractInputSuggest.prototype;
    const original = proto.showSuggestions;
    if (typeof original !== "function") return;
    const { fields } = this;
    const patched = function (...args) {
      const own = fields.get(this.textInputEl);
      if (own?.set && own !== this) return this.close();
      return original.apply(this, args);
    };
    proto.showSuggestions = patched;
    this.register(() => {
      if (proto.showSuggestions === patched) proto.showSuggestions = original;
    });
  }

  async refreshSets() {
    const { base, sets } = this.checkedSettings();
    this.sets = [...sets, ...(await this.loadViews(base))];
  }

  // Rules for note lists: Tree views of the base; the name of a view is the name of the property.
  async loadViews(base) {
    if (!base || !this.hasViews) return [];
    const file = this.app.vault.getFileByPath(base);
    if (!file) {
      // Lists from data.json work without the base, so only warn, and only once.
      if (this.missingBase !== base) this.report(new Error(tr("noBase", base)));
      this.missingBase = base;
      return [];
    }
    this.missingBase = null;
    const views = parseYaml(await this.app.vault.cachedRead(file))?.views;
    const names = (Array.isArray(views) ? views : [])
      .filter((v) => v?.type === TREE_VIEW && typeof v.name === "string")
      .map((v) => v.name);
    return [...new Set(names)].map((name) => (
      { id: `view-${name}`, name, targetField: name, base, view: name }
    ));
  }

  // data.json can also be edited by hand, so check everything.
  checkedSettings() {
    const { base, sets = [] } = this.settings;
    if (base !== undefined && typeof base !== "string") throw new Error(tr("baseNotPath"));
    if (!Array.isArray(sets)) throw new Error(tr("setsNotList"));
    const ids = new Set();
    for (const s of sets) {
      checkSet(s);
      if (ids.has(s.id)) throw new Error(tr("setRepeated", s.id));
      ids.add(s.id);
    }
    return { base, sets };
  }

  async run(id) {
    try {
      const target = this.app.workspace.getActiveFile();
      if (!target || target.extension !== "md") throw new Error(tr("openNote"));

      await this.refreshSets();
      const set = this.sets.find((s) => s.id === id);
      if (!set) throw new Error(tr("noSet", id.replace(/^view-/, "")));

      const list = await loadOptions(this, set, target);
      if (list.isEmpty) throw new Error(tr("nothingToPick", set.name));

      // A focused property field doesn't see outside changes and would overwrite this write.
      const focused = activeDocument.activeElement;
      if (focused?.closest(".metadata-container")) focused.blur();

      new PickerModal(this.app, set, list, (option) => {
        writeOption(this.app, target, option, set).catch((e) => this.report(e));
      }).open();
    } catch (e) {
      this.report(e);
    }
  }

  report(e) {
    console.error("Filtered Tree View", e);
    new Notice(`Filtered Tree View: ${e.message}`, 8000);
  }
}

module.exports = FilteredTreeViewPlugin;
