// Checks of data.json: each error gives one notice and no command.
const assert=require('assert'),fs=require('fs'),path=require('path'),Module=require('module');
let notices=[],lastModal;
const el=()=>({cls:[],kids:[],addClass(c){this.cls.push(c)},createDiv(o){const k=el();Object.assign(k,o);this.kids.push(k);return k}});
globalThis.window??=globalThis;
const stub={BasesView:class{},
 Notice:class{constructor(m){notices.push(m)}},
 Plugin:class{constructor(app){this.app=app;this.cmds=[]}addCommand(c){this.cmds.push(c)}registerDomEvent(){}registerEvent(){}register(){}addSettingTab(){}async loadData(){return this.data}},
 SuggestModal:class{constructor(app){this.app=app;this.scope={register(){}};this.resultContainerEl={addEventListener(){}}}setPlaceholder(){}open(){lastModal=this}renderSuggestion(m,e){e.text=this.getItemText(m.item)}},
 Modal:class{},PluginSettingTab:class{},Platform:{},Component:class{},AbstractInputSuggest:class{showSuggestions(){}},prepareFuzzySearch(){},renderResults(){},
 getAllTags:c=>{const t=c.frontmatter?.tags;const l=(t==null?[]:[].concat(t)).map(x=>'#'+x);return l.concat(c.inline??[])}};
global.document={};global.activeDocument={activeElement:null};const orig=Module._load;Module._load=(r,...a)=>r==='obsidian'?stub:orig(r,...a);
const Plugin=require('../main.js');
const mk=(p,fm,o={})=>({path:p,name:p.split('/').pop(),basename:p.split('/').pop().replace(/\.md$/,''),extension:'md',stat:{mtime:o.m??0},fm,inline:o.inline});
function app(files,active,resolved={}){const find=(l)=>files.find(f=>f.basename===l||f.path===l||f.path===l+'.md')??null;
 return {workspace:{on(){},onLayoutReady(){},getActiveFile:()=>active},vault:{getMarkdownFiles:()=>files},
 metadataCache:{getFileCache:f=>({frontmatter:f.fm,inline:f.inline}),resolvedLinks:resolved,unresolvedLinks:{},fileToLinktext:f=>files.filter(x=>x.basename===f.basename).length>1?f.path.replace('.md',''):f.basename,getFirstLinkpathDest:find},
 fileManager:{processFrontMatter:async(f,cb)=>{f.fm??={};cb(f.fm)}}}}
const base={id:'x',name:'X',targetField:'Parent',insertAs:'link',showFields:['Parent','Progress']};
(async()=>{
 const A=mk('1/Active.md',{Type:'Task'}),F=[A];
 for(const d of [{sets:{}},{sets:[{id:'a'}]},{base:1},{sets:[{id:'x',name:'X',targetField:'P',filter:'N'}]},{sets:[{id:'x',name:'X',targetField:'P'}]},{sets:[{id:'x',name:'X',targetField:'P',values:[],valuesFrom:{note:'a',path:'b'}}]},{sets:[{id:'x',name:'X',targetField:'P',valuesFrom:{}}]},{sets:[{id:'x',name:'X',targetField:'P',values:[]},{id:'x',name:'X',targetField:'P',values:[]}]}]){notices=[];const p=new Plugin(app(F,A));p.registerBasesView=()=>false;p.data=d;await p.onload();await p.start();assert(notices.length===1&&!p.cmds.length,JSON.stringify(d));console.log(notices[0])}
 console.log('ALL OK');
})().catch(e=>{console.error(e);process.exit(1)});
