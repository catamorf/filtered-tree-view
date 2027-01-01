// Tree view, filters, keyboard and settings on Obsidian stubs; the DOM is real, from jsdom. The interface is in Ukrainian here.
const assert = require("assert"), Module = require("module"), { JSDOM } = require("jsdom");
const { window } = new JSDOM('<body><div class="workspace-leaf mod-active"><div class="workspace-leaf-content" data-type="bases" id="leaf"></div></div></body>', { pretendToBeVisual: true });
global.window = window; global.document = window.document; global.activeDocument = window.document;
const E = window.HTMLElement.prototype;
E.createEl = function (tag, o = {}) {
  const el = this.ownerDocument.createElement(tag);
  if (o.cls) el.className = o.cls;
  if (o.text !== undefined) el.textContent = o.text;
  for (const k of ["type", "placeholder"]) if (o[k]) el[k] = o[k];
  for (const [k, v] of Object.entries(o.attr ?? {})) el.setAttribute(k, v);
  this.append(el);
  return el;
};
E.createDiv = function (o) { return this.createEl("div", o); };
E.createSpan = function (o) { return this.createEl("span", o); };
E.empty = function () { this.replaceChildren(); };
E.toggleClass = function (c, on) { this.classList.toggle(c, on); };
E.scrollIntoView = () => {};

let plugin, view, tab, notices = [], opened = [], modal;
class Suggest {} Suggest.prototype.showSuggestions = () => {};
class Control {
  constructor() { this.inputEl = {}; }
  setValue(v) { this.value = v; return this; }
  onChange(f) { this.change = f; return this; }
  addOptions() { return this; } setButtonText() { return this; } setCta() { return this; }
  onClick(f) { this.click = f; return this; }
}
let controls;
class Setting {
  setName(n) { this.name = n; return this; }
  setDesc() { return this; }
  add(f) { const c = new Control(); controls[this.name ?? "button"] = c; f(c); return this; }
}
for (const k of ["Text", "TextArea", "Dropdown", "Toggle", "Button"]) Setting.prototype["add" + k] = Setting.prototype.add;
const stub = {
  AbstractInputSuggest: Suggest, SuggestModal: class {}, Component: class { load() {} unload() {} }, BasesView: class {}, Platform: {}, Setting,
  Modal: class { constructor(app) { this.app = app; this.contentEl = document.createElement("div"); } setTitle() {} open() { modal = this; controls = {}; this.onOpen(); } close() { modal = null; } },
  Notice: class { constructor(m) { notices.push(m); } },
  PluginSettingTab: class { constructor(app) { this.app = app; } update() {} },
  Plugin: class {
    constructor() { this.commands = new Map(); }
    registerBasesView(_, v) { view = v; return true; }
    registerEvent() {} registerDomEvent() {} register() {}
    addSettingTab(t) { tab = t; }
    addCommand(c) { this.commands.set(c.id, c); }
    removeCommand(id) { this.commands.delete(id); }
    async loadData() { return JSON.parse(this.data); }
    async saveData(d) { this.data = JSON.stringify(d); }
  },
  // A condition holds if it contains «так» or ==; anything else gives an empty result, like an error in Bases.
  MarkdownRenderer: { render: async (_, md, host) => {
    const data = /так|Type ==/.test(md) ? [1] : [];
    plugin.queries.get(host)({ data: { data } });
  } },
  Keymap: { isModEvent: (e) => e.metaKey || e.ctrlKey }, setIcon: (el, id) => { el.dataset.icon = id; },
  getLanguage: () => "uk", moment: () => ({ format: () => "2026-12-02" }), getAllTags: (m) => m.frontmatter?.tags?.map((t) => "#" + t), parseYaml: () => ({}),
};
const load = Module._load;
Module._load = (id, ...rest) => (id === "obsidian" ? stub : load(id, ...rest));
const Plugin = require("../main.js");

const notes = {
  Root: { Progress: "Active", tags: ["a"] }, Kid: { Parent: ["[[Root]]"], Progress: "New", tags: ["b"], Date: "2026-12-01" },
  Grand: { Parent: ["[[Kid]]"], Progress: "Active" }, Other: { Date: "2026-12-02" }, Low: { Parent: "[[Other]]", Progress: "Done" }, Void: { Parent: "[[Other]]", Progress: null },
};
const file = (n) => ({ path: n + ".md", basename: n });
const storage = {};
const app = {
  loadLocalStorage: (k) => storage[k] ?? null, saveLocalStorage: (k, v) => { storage[k] = JSON.parse(JSON.stringify(v)); },
  metadataCache: { getFileCache: (f) => ({ frontmatter: notes[f.basename] }), getFirstLinkpathDest: (l) => (notes[l] ? file(l) : null) },
  vault: { getMarkdownFiles: () => [file("Root")], getFileByPath: (p) => file(p.slice(0, -3)) },
  workspace: { onLayoutReady: (f) => f(), on() {}, openLinkText: (p, _, mod) => opened.push(p + (mod ? "+" : "")) },
};

(async () => {
  plugin = new Plugin(app);
  plugin.app = app;
  plugin.data = JSON.stringify({ tree: { fontSize: 14 }, sets: [{ id: "n", name: "Числа", targetField: "N", values: [1, 2] }] });
  await plugin.onload();
  await new Promise((r) => setTimeout(r));
  assert.deepEqual([...plugin.commands.keys()], ["n"]);

  const tree = view.factory(null, document.getElementById("leaf"));
  tree.app = app;
  tree.data = { data: Object.keys(notes).map((n) => ({ file: file(n), getValue: () => null })) };
  tree.config = { getAsPropertyId: () => "note.Parent", getOrder: () => ["file.name", "note.Progress", "note.tags", "note.Date"], getDisplayName: (i) => i.split(".").pop() };
  tree.onDataUpdated();

  const shown = () => tree.rows.map((r) => "-".repeat(r.depth) + r.text + (r.option ? "" : "*")).join(" ");
  const is = (rows, note) => assert.equal(shown(), rows, note);
  const key = (k, o = {}) => document.activeElement.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...o }));
  const buttons = () => [...tree.el.querySelectorAll(".filtered-tree-view-icon:not([aria-pressed])")];
  const labels = () => buttons().map((b) => b.getAttribute("aria-label"));
  const items = () => [...document.querySelectorAll(".filtered-tree-view-menu-item")];
  const press = (el) => { el.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true, cancelable: true })); el.click(); };
  const pick = (text) => press(items().find((i) => i.querySelector("span").textContent === text));
  const only = (text) => press(items().find((i) => i.querySelector("span").textContent === text).querySelector(".filtered-tree-view-menu-only"));
  const current = () => tree.el.querySelector(".is-selected .suggestion-title")?.textContent;

  is("Root Other");
  assert.deepEqual(labels(), ["Рівень: 1", "Parent: Усі", "Progress: Усі", "tags: Усі", "Date: Усі"]);
  assert.equal(tree.el.style.getPropertyValue("--filtered-tree-view-font-size"), "14px");
  assert.equal(document.activeElement, tree.el, "фокус одразу в дереві");

  // Keyboard
  key("ArrowDown"); assert.equal(current(), "Root");
  key("ArrowRight"); is("Root -Kid Other"); assert.equal(labels()[0], "Рівень: –");
  key("ArrowRight"); assert.equal(current(), "Kid");
  key("Enter"); key("Enter", { metaKey: true }); assert.deepEqual(opened, ["Kid.md", "Kid.md+"]);
  key("Enter", { shiftKey: true }); is("Kid -Grand", "Shift+Enter показує гілку"); assert.equal(current(), "Kid");
  assert.equal(labels()[1], "Parent: Kid");
  key("ArrowDown"); key("Enter", { shiftKey: true }); is("Kid -Grand", "у листка гілки немає");
  key("ArrowLeft"); assert.equal(current(), "Kid");
  key("Enter", { shiftKey: true }); is("Root -Kid Other", "повторно — знято"); assert.equal(current(), "Kid");
  key("ArrowLeft"); assert.equal(current(), "Root"); key("ArrowLeft"); is("Root Other");
  key("ArrowUp"); assert.equal(current(), "Root");

  // Ticks: All toggles everything, each value on its own
  const ticked = () => items().filter((i) => i.querySelector("[data-icon=check]")).map((i) => i.querySelector("span").textContent).join(" ");
  press(buttons()[2]); assert.equal(ticked(), "Усі Active Done New (порожнє) (відсутнє)");
  pick("New"); is("Root -Kid* --Grand Other -Low -Void"); assert.equal(ticked(), "Active Done (порожнє) (відсутнє)"); assert.equal(labels()[2], "Progress: Усі, крім New");
  pick("New"); assert.equal(ticked(), "Усі Active Done New (порожнє) (відсутнє)"); assert.equal(labels()[2], "Progress: Усі"); is("Root Other");
  pick("Усі"); assert.equal(ticked(), ""); is(""); assert.equal(labels()[2], "Progress: Нічого");
  pick("Active"); is("Root -Kid* --Grand"); pick("Done"); is("Root -Kid* --Grand Other* -Low"); assert.equal(labels()[2], "Progress: Active, Done");
  const state = JSON.parse(JSON.stringify(tree.getEphemeralState()));
  press(buttons()[2]); assert.equal(items().length, 0, "клік по кнопці закриває");
  tree.setFilter("note.Progress", ["\0"]); is("Other"); tree.setFilter("note.Progress", [""]); is("Other* -Void"); tree.setFilter("note.Progress", null);
  press(document.body); is("Root Other");

  // Only
  press(buttons()[2]); only("Done"); is("Other* -Low"); assert.equal(ticked(), "Done"); only("(порожнє)"); is("Other* -Void"); pick("Усі"); is("Root Other"); press(document.body);
  press(buttons()[1]); only("Root"); is("Root -Kid --Grand"); assert.equal(ticked(), "Kid Root"); pick("Усі"); press(document.body);

  // Branches: nested ones are toggled together
  press(buttons()[1]); assert.equal(ticked(), "Усі Kid Other Root (відсутнє)");
  pick("Root"); assert.equal(ticked(), "Other (відсутнє)"); is("Other -Low -Void"); pick("Kid"); is("Other -Low -Void Kid -Grand");
  pick("Root"); assert.equal(labels()[1], "Parent: Усі"); is("Root Other"); pick("Kid"); is("Root Other -Low -Void");
  pick("Усі"); pick("Усі"); is(""); pick("(відсутнє)"); is("Root Other", "нотатки без Parent, хоч вони й гілки"); pick("Усі"); is("Root Other");
  press(document.body); assert.equal(items().length, 0, "клік повз закриває");
  press(buttons()[2]); key(" "); is(""); key("Escape"); assert.equal(items().length, 0); assert.equal(document.activeElement, tree.el);
  tree.setEphemeralState(state); is("Root -Kid* --Grand Other* -Low", "після «назад»");
  press(buttons()[2]); pick("Усі"); is("Root Other"); press(document.body);
  tree.setEphemeralState({ opened: [], filters: [["note.Progress", "Active"]] }); is("Root Other", "стан із 0.6");
  tree.setFilter("note.tags", ["a"]); is("Root"); tree.setFilter("note.tags", null); tree.openTo("1");

  // Levels
  press(buttons()[0]); pick("До рівня 2"); is("Root -Kid Other -Low -Void"); assert.equal(labels()[0], "Рівень: 2"); assert.equal(items().length, 0);
  press(buttons()[0]); pick("Лише рівень 1"); is("Root Other");

  // Settings
  await tab.setControlValue("tree.fontSize", "1.2em"); assert.equal(tree.el.style.getPropertyValue("--filtered-tree-view-font-size"), "1.2em");
  await tab.setControlValue("tree.fontSize", "15"); assert.equal(JSON.parse(plugin.data).tree.fontSize, 15); assert.equal(tab.getControlValue("tree.fontSize"), "15");
  const list = () => tab.getSettingDefinitions().find((d) => d.type === "list");
  const save = async () => { await modal.save(); };
  list().items[0].action(0); controls["Значення"].change("1\n2\nтри"); await save(); assert.deepEqual(JSON.parse(plugin.data).sets[0], { id: "n", name: "Числа", targetField: "N", values: [1, 2, "три"], multiple: true });
  list().addItem.action(); await save(); assert.equal(notices.pop(), "Заповніть: Назва команди");
  controls["Назва команди"].change("Пріоритет"); controls["Властивість"].change("Priority"); controls["Значення"].change("A\nB"); controls["Лише для нотаток"].change("Type = 'x'"); await save(); assert.match(notices.pop(), /Ця умова не працює/);
  controls["Лише для нотаток"].change("Type == 'x'"); await save(); assert.equal(modal, null);
  assert.deepEqual([...plugin.commands.keys()], ["n", "list-priority"], "команда з'являється одразу");
  list().onReorder(0, 1); await new Promise((r) => setTimeout(r)); assert.deepEqual(JSON.parse(plugin.data).sets.map((s) => s.id), ["list-priority", "n"]);
  list().onDelete(0); await new Promise((r) => setTimeout(r)); assert.deepEqual([...plugin.commands.keys()], ["n"]);
  plugin.data = '{"tree":{"fontSize":9}}'; await plugin.onExternalSettingsChange(); assert.equal(tree.el.style.getPropertyValue("--filtered-tree-view-font-size"), "9px");
  assert.deepEqual(notices, []);

  // Dates: one day, a range, an open limit
  const date = (i, v) => { const el = document.querySelectorAll(".filtered-tree-view-menu input[type=date]")[i]; el.value = v; el.dispatchEvent(new window.Event("change")); };
  const dates = () => [...document.querySelectorAll(".filtered-tree-view-menu input[type=date]")].map((e) => e.value).join(" ");
  press(buttons()[4]); date(0, "0002-12-01"); is("Root Other"); date(0, "2026-12-01"); is("Root* -Kid"); assert.equal(dates(), "2026-12-01 2026-12-01"); assert.equal(labels()[4], "Date: 2026-12-01");
  date(1, "2026-12-05"); is("Other Root* -Kid"); assert.equal(labels()[4], "Date: 2026-12-01 – 2026-12-05"); date(0, "2026-12-02"); is("Other"); assert.equal(dates(), "2026-12-02 2026-12-05");
  date(1, "2026-12-01"); is("Root* -Kid"); date(0, ""); date(1, "2026-12-01"); assert.equal(labels()[4], "Date: … – 2026-12-01"); is("Root* -Kid"); assert.equal(ticked(), "(з датою)"); pick("(відсутнє)"); is("Root -Kid --Grand Other* -Low -Void"); assert.equal(labels()[4], "Date: … – 2026-12-01, (відсутнє)");
  only("(відсутнє)"); assert.equal(dates(), " "); is("Root -Kid* --Grand Other* -Low -Void"); assert.equal(labels()[4], "Date: (відсутнє)");
  date(0, "2026-12-02"); is("Other"); date(0, ""); is("Root Other"); assert.equal(labels()[4], "Date: Усі"); pick("Усі"); is(""); assert.equal(labels()[4], "Date: Нічого"); pick("Усі"); is("Root Other"); press(document.body);

  press(buttons()[4]); document.querySelector(".filtered-tree-view-menu button").click(); is("Other"); assert.equal(labels()[4], "Date: 2026-12-02"); assert.equal(dates(), "2026-12-02 2026-12-02"); pick("Усі"); is("Root Other"); press(document.body);

  // Without (empty) and (missing)
  tree.setFilter("note.Progress", ["Done", ""]); is("Other* -Low -Void"); await tab.setControlValue("tree.blanks", false); is("Other* -Low"); tree.setFilter("note.Progress", null);
  press(buttons()[2]); assert.equal(ticked(), "Усі Active Done New"); pick("New"); is("Root -Kid* --Grand Other* -Low"); pick("New"); is("Root Other"); press(document.body);
  press(buttons()[4]); assert.equal(ticked(), "Усі"); date(0, "2026-12-01"); is("Root* -Kid"); pick("Усі"); is("Root Other"); press(document.body);
  await tab.setControlValue("tree.blanks", true);

  // Paging
  const many = Array.from({ length: 250 }, (_, i) => "N" + i); many.forEach((n) => { notes[n] = {}; });
  tree.data = { data: many.map((n) => ({ file: file(n), getValue: () => null })) }; tree.onDataUpdated(); assert.equal(tree.rows.length, 250); assert.equal(tree.rowEls.length, 100);
  tree.select(150, true); assert.equal(tree.rowEls.length, 200); assert.equal(current(), "N150"); many.forEach((n) => { delete notes[n]; });
  tree.selected = null; tree.data = { data: Object.keys(notes).map((n) => ({ file: file(n), getValue: () => null })) }; tree.onDataUpdated();

  // Tree or list
  const flip = () => tree.el.querySelector("[aria-pressed]").click();
  tree.setFilter("note.Progress", ["Active"]); is("Root -Kid* --Grand"); assert(buttons()[2].classList.contains("is-active"));
  flip(); is("Root Grand", "плаский список без сірих"); tree.setFilter("note.Parent", ["Kid.md"]); is("Grand");
  assert.deepEqual(storage["filtered-tree-view-layout"], { flat: true });
  const other = view.factory(null, document.getElementById("leaf")); assert.equal(other.layout.flat, true); other.onunload();
  tree.setFilter("note.Parent", null); flip(); is("Root -Kid* --Grand", "назад у дерево з фільтром"); tree.setFilter("note.Progress", null); is("Root Other");

  // A loop: Boss ⇄ Firm. Notes below it show once
  Object.assign(notes, { Post: { Parent: "[[Boss]]", tags: ["w"] }, Post2: { Parent: "[[Boss]]", tags: ["w"] }, Boss: { Parent: "[[Firm]]" }, Firm: { Parent: "[[Boss]]" } });
  tree.data = { data: Object.keys(notes).map((n) => ({ file: file(n), getValue: () => null })) }; tree.onDataUpdated();
  tree.setFilter("note.tags", ["w"]); is("Boss* -Post -Post2"); tree.setFilter("note.tags", null); tree.openTo("all"); is("Root -Kid --Grand Other -Low -Void Boss -Post -Post2 -Firm");
  for (const n of ["Post", "Post2", "Boss", "Firm"]) delete notes[n];

  // Editing: rows are not redrawn while the cursor is in a cell
  tree.createRenderer = (id, el) => ({ render: () => { el.createEl("input"); } }); tree.data = { data: Object.keys(notes).map((n) => ({ file: file(n), getValue: () => null })) }; tree.onDataUpdated(); tree.openTo("1");
  const input = tree.el.querySelector(".filtered-tree-view-cell input"); input.focus(); notes.Root.Progress = "Done"; tree.onDataUpdated(); assert(input.isConnected); assert(tree.isStale);
  assert.equal(plugin.fileOfRow(input.parentElement).path, "Root.md"); input.blur(); await new Promise((r) => setTimeout(r, 5)); assert(!input.isConnected); assert(!tree.isStale); delete tree.createRenderer;

  // Conditions: the first that matches
  plugin.sets = [{ id: "a", targetField: "S", when: "ні" }, { id: "b", targetField: "s", when: "так" }, { id: "c", targetField: "S" }];
  assert.equal((await plugin.setForField(file("Kid"), "S")).id, "b"); plugin.sets.splice(1, 1); assert.equal((await plugin.setForField(file("Kid"), "S")).id, "c");

  tree.onunload(); assert.equal(plugin.trees.size, 0);
  console.log("ALL OK");
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
