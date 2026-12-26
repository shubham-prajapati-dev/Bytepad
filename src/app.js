import {createEditor,javaEntry} from './editor.js';
import {post,signIn,cachedUser,workspaceKey} from './session.js';
import {languages,versionName,validProgram as valid} from './languages.js';
import {examples} from './examples.js';
import * as bank from './bank.js';
import {questionBody,companyMark} from './practice.js';
import {practiceDraft,sampleMatches} from './practice-draft.js';
import {icon,logo} from './icons.js';
import {strToU8,strFromU8,deflateSync,inflateSync} from 'fflate';

const $ = selector => document.querySelector(selector);
const stdin = $('#stdin'), output = $('#console'), run = $('#run');
const menu = $('#menu'), modal = $('dialog'), body = $('#body');
const element = (tag, text='', cls='') => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    return el;
};
const button = (name, action, cls='', glyph) => {
    const b = element('button', name, cls);
    if (glyph) b.prepend(icon(glyph));
    b.onclick = action;
    return b;
};
function label(el, text) {
    el.title = text;
    el.setAttribute('aria-label',text);
}
let toastTimer;
function toast(text) {
    const el = $('#toast');
    el.textContent = text;
    el.showPopover();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>el.hidePopover(),2600);
}
function dialog(title,items) {
    menu.hidePopover();
    $('#dialog-title').textContent = title;
    body.replaceChildren(...items);
    modal.showModal();
}
$('#cancel').onclick = () => modal.close();
modal.onclick = event => {
    const r = modal.getBoundingClientRect();
    if(event.target===modal && (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)) modal.close();
};
function actions(...children) {
    const box = element('div','','actions');
    box.append(...children);
    return box;
}
function confirmAction(title,text,verb,action) {
    dialog(title,[element('p',text),actions(button('Cancel',()=>modal.close(),'bordered'),button(verb,()=>{
        modal.close();
        action();
    },'danger'))]);
}
let anchor;
menu.addEventListener('beforetoggle',e=>{
    if(e.newState==='closed') {
        anchor?.setAttribute('aria-expanded','false');
        anchor=null;
    }
});
function popover(trigger,items) {
    if(anchor === trigger) {menu.hidePopover();return;}
    menu.hidePopover();
    anchor=trigger;
    menu.replaceChildren(...items);
    trigger.setAttribute('aria-expanded','true');
    const rect=trigger.getBoundingClientRect();
    menu.showPopover({source:trigger});
    menu.style.top=rect.bottom+9+'px';
    menu.style.left=Math.max(10,Math.min(rect.left,innerWidth-menu.offsetWidth-10))+'px';
    menu.querySelector('button')?.focus({preventScroll:true});
}
function choice(text,action,glyph,selected=false) {
    const b=button(text,()=>{menu.hidePopover(); action();},selected?'selected':'',glyph);
    if(selected) b.append(icon('Check'));
    return b;
}
menu.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    const list=[...menu.querySelectorAll('button')];
    const i=list.indexOf(document.activeElement);
    list[(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();
    e.preventDefault();
};
window.addEventListener('resize',()=>menu.hidePopover());
async function copy(text,what) {
    if(!text) return toast('Nothing to copy');
    try {
        await navigator.clipboard.writeText(text);
        toast(what+' copied');
        if(modal.open)modal.close();
    } catch {
        const field=element('textarea');
        field.value=text;
        field.readOnly=true;
        field.style.width='100%';
        field.rows=5;
        dialog('Copy '+what.toLowerCase(),[field,element('p','Select the text and use your device’s copy command.','note')]);
        field.select();
    }
}

const extension=lang=>'.'+lang;
function newExample(lang='cpp',std=languages[lang].standards[0],index=0) {
    const [,name,input,source]=examples[lang][index];
    return {lang,std,name:name+extension(lang),source,input};
}
function dataOf({lang,std,name,source,input,problem}){return {lang,std,name,source,input,problem};}
function read(key,fallback) {
    try{return JSON.parse(localStorage.getItem('bytepad.'+key)) ?? fallback;}catch{return fallback;}
}
const workspace=workspaceKey();
const data=read(workspace.slice(8),{});
const prefs={size:16,spaces:4,wrap:innerWidth<=760,numbers:true,light:false,...data.prefs};
const launch=new URLSearchParams(location.search);
const requested=launch.get('lang');
const requestedFile=launch.get('file');
let {byId,companies}=bank;
async function loadCatalog(){
    if(byId===bank.byId)({byId,companies}=await import('./catalog.js'));
}
const isLeetCode=f=>typeof f?.problem==='string' && f.problem.startsWith('lc-');
if(launch.get('problem')?.startsWith('lc-') || [data.files,data.runs].some(list=>Array.isArray(list)&&list.some(isLeetCode))){
    await loadCatalog();
}
const requestedProblem=byId.get(launch.get('problem'));
const initial=Object.hasOwn(languages,requested)?requested:null;
const example=initial?examples[initial].findIndex(([,name])=>name===launch.get('example')):-1;
const files=Array.isArray(data.files)?data.files.filter(valid):[];
if(!files.length)files.push(requestedProblem ? practiceDraft(requestedProblem,initial||'cpp') :
    newExample(initial||'cpp',undefined,Math.max(0,example)));
let file=files[data.index] || files[0];
const runs=Array.isArray(data.runs)?data.runs.filter(valid):[];
const results=new WeakMap();
const state=$('#saved');
let timer;
let storedWorkspace;
function save() {
    clearTimeout(timer);
    if(workspaceKey()!==workspace)return;
    try{
        const snapshot=JSON.stringify({files,prefs,index:files.indexOf(file),runs});
        localStorage.setItem(workspace,snapshot);
        storedWorkspace=snapshot;
        state.classList.remove('failed');
        state.replaceChildren(icon('CloudCheck'),'Saved locally');
    }catch{
        state.classList.add('failed');
        state.replaceChildren(icon('CloudOff'),'Unsaved');
        state.title='Browser storage unavailable or full. Download your source file to keep a copy.';
    }
}
function changed(){
    state.replaceChildren('Saving…');
    clearTimeout(timer);
    timer=setTimeout(save,350);
}
window.addEventListener('pagehide',save);
function saveOnHide(){if(document.hidden)save();}
document.addEventListener('visibilitychange',saveOnHide);
// Back can restore an older editor from memory after a visit to the homepage.
// Do not let that stale page overwrite drafts saved by a newer editor.
window.addEventListener('pageshow',event=>{
    if(!event.persisted || !storedWorkspace)return;
    try{
        if(workspace===workspaceKey() && localStorage.getItem(workspace)===storedWorkspace)return;
    }catch{return;}
    window.removeEventListener('pagehide',save);
    document.removeEventListener('visibilitychange',saveOnHide);
    location.reload();
});
const editor = createEditor($('#editor'),prefs,()=>{changed();scheduleWarmup();},(line,col)=>{
    $('#position').textContent='Ln '+line+', Col '+col;
});
function syncPrefs(){
    document.documentElement.classList.toggle('light',prefs.light);
    document.documentElement.style.setProperty('--size',prefs.size+'px');
    $('#theme').replaceChildren(icon(prefs.light?'Moon':'Sun'));
    label($('#theme'),prefs.light?'Use dark theme':'Use light theme');
    $('#spaces').textContent='Spaces: '+prefs.spaces;
}
function uniqueName(name,except){
    const [base,ext]=name.split('.');
    let n=2;
    while(files.some(f=>f!==except && f.name===name)) name=base.slice(0,42)+'-'+(n++)+'.'+ext;
    return name;
}
function tabs(){
    const tabs=$('#tabs');
    tabs.replaceChildren();
    for(const f of files){
        const selected=f===file;
        const tab=element('div','','tab'+(selected?' active':''));
        const b=button('',()=>selectFile(f));
        b.append(logo(f.lang),element('span',f.name));
        b.setAttribute('role','tab');
        b.setAttribute('aria-selected',selected);
        b.title=f.name+' • '+versionName(f.lang,f.std);
        const close=button('',()=>closeTab(f),'icon','X');
        label(close,'Close '+f.name);
        tab.append(b,close);
        tabs.append(tab);
    }
    revealTab();
    $('#language').replaceChildren(logo(file.lang),element('span',versionName(file.lang,file.std)),icon('ChevronDown'));
    document.title=file.name+' • Bytepad';
}
function revealTab(){
    const strip=$('#tabs'), active=strip.querySelector('.active');
    if (!active) return;
    const bounds=strip.getBoundingClientRect(), tab=active.getBoundingClientRect();
    if(tab.left<bounds.left || tab.right>bounds.right){
        strip.scrollLeft+=tab.left-bounds.left;
    }
}
new ResizeObserver(revealTab).observe($('#tabs'));
const problemPanel=$('#problem-detail');
function displayProblem(visible){
    problemPanel.hidden=!visible;
    output.hidden=visible;
    $('#show-problem').setAttribute('aria-pressed',String(visible));
    $('#show-output').setAttribute('aria-pressed',String(!visible));
    $('#copy-out').hidden=$('#clear-out').hidden=visible;
}
$('#show-problem').onclick=()=>displayProblem(true);
$('#show-output').onclick=()=>displayProblem(false);
function renderProblem(q){
    $('#output-title').hidden=!!q;
    $('#show-problem').hidden=$('#show-output').hidden=!q;
    problemPanel.replaceChildren();
    displayProblem(!!q);
    if(!q)return;
    const back=element('a','← '+companies[q.company].name+' questions');
    back.href='./#examples/'+q.company;
    const restore=()=>{
        stdin.value=q.input;
        stdin.oninput();
        fold(false);
        toast('Sample input restored');
    };
    problemPanel.append(companyMark(q.company),back,element('h3',q.number+' · '+q.title),questionBody(q,restore));
    if(q.lc)stdin.placeholder='Enter your own test input here';
    problemPanel.scrollTop=0;
}
function selectFile(f){
    file=f;
    editor.open(f);
    stdin.value=f.input;
    stdin.placeholder=({js:'Read input with readLine() or stdin',py:'Enter input for input() or sys.stdin',java:'Enter input for System.in'})[f.lang] || 'Enter program input here...';
    tabs();
    renderProblem(byId.get(f.problem));
    showResult();
    save();
    scheduleWarmup();
}
function openNew(draft){
    draft.name=uniqueName(draft.name);
    files.push(draft);
    zoom();
    selectFile(draft);
    if(draft.input) fold(false);
}
$('#new').onclick=()=>{openNew(newExample(file.lang,file.std));editor.focus();};
function closeTab(f) {
    const close=()=>{
        if(job?.file===f) stop();
        const i=files.indexOf(f);
        files.splice(i,1);
        if(!files.length)files.push(newExample(f.lang,f.std));
        selectFile(f===file ? files[Math.min(i,files.length-1)] : file);
    };
    if(examples[f.lang].some(([, ,input,source])=>input===f.input && source===f.source))close();
    else confirmAction('Close '+f.name+'?','This removes the draft and its input from this browser. Previous runs stay in History.','Close tab',close);
}
$('#reset').onclick=()=>confirmAction('Reset '+file.name+'?',byId.get(file.problem)?.expected?
    'Restore the starter code and sample input, and clear the output.':
    'Replace this program with the starter code and clear its input and output.','Reset',()=>{
    if(job?.file===file)stop();
    const q=byId.get(file.problem);
    editor.replace(q?practiceDraft(q,file.lang).source:newExample(file.lang,file.std).source);
    stdin.value=file.input=q?q.input:'';
    if(q){fold(false);displayProblem(true);}
    results.delete(file);
    showResult(); save(); editor.focus();
});
stdin.oninput=()=>{file.input=stdin.value;changed();};
$('#clear-in').onclick=()=>{stdin.value='';stdin.oninput();stdin.focus();};
$('#copy').onclick=()=>copy(file.source,'Code');
$('#copy-out').onclick=()=>copy(results.get(file)?.output,'Output');
$('#clear-out').onclick=()=>{if(job?.file===file)return;results.delete(file);showResult();};
$('#download').onclick=()=>{
    const a=element('a');
    a.href=URL.createObjectURL(new Blob([file.source],{type:'text/plain;charset=utf-8'}));
    a.download=file.lang==='java' ? javaEntry(file.source).split('.').pop()+'.java' : file.name;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};

function practice(q,lang){
    const previous=files.find(f=>f.problem===q.id && f.lang===lang);
    if(previous){selectFile(previous);fold(false);}
    else openNew(practiceDraft(q,lang));
}
$('#language').onclick=()=>{
    const items=[element('div','Language','caption')];
    for(const [lang,info] of Object.entries(languages)){
        const active=lang===file.lang;
        const previous=active ? file : files.findLast(f=>f.lang===lang && !f.problem);
        const b=choice(info.label,()=>{
            if(!active && byId.has(file.problem))return practice(byId.get(file.problem),lang);
            if(previous)selectFile(previous);else openNew(newExample(lang));
        },null,active);
        b.prepend(logo(lang));
        if(!active) b.append(element('span',info.runtime,'hint'));
        items.push(b);
    }
    const info=languages[file.lang];
    if(info.standards.length>1){
        const group=element('div','','versions');
        for(const std of [...info.standards].sort((a,b)=>a-b)){
            const b=choice(String(std),()=>{file.std=std;tabs();save();scheduleWarmup();},null,false);
            if(std===file.std)b.classList.add('selected');
            label(b,versionName(file.lang,std));
            group.append(b);
        }
        items.push(element('div',info.label+' standard','caption'),group);
    }
    popover($('#language'),items);
};
function choices(){
    return [choice('Company questions',()=>{location.href='./#examples';},'BookOpen'),
        choice('Timed quiz',()=>{location.href='./quiz.html';},'FileCode2'),
        element('div',versionName(file.lang,file.std)+' examples','caption'),
        ...examples[file.lang].map(([name],i)=>choice(name,()=>openNew(newExample(file.lang,file.std,i)),'FileCode2'))];
}
$('#examples').onclick=()=>popover($('#examples'),choices());
function historyMenu(){
    const entries=runs.map(item=>{
        const b=button('',()=>{
            modal.close();
            openNew(dataOf(item));
            toast('Opened a copy of this run');
        },'entry');
        const title=element('span', item.name+' · '+versionName(item.lang,item.std));
        const time=element('small',new Date(item.time).toLocaleString(undefined,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}));
        b.title=item.source.slice(0,350);
        b.append(logo(item.lang),title,time);
        return b;
    });
    if(entries.length)entries.push(actions(button('Clear history',()=>confirmAction('Clear run history?','Remove all saved runs from this browser. Your open programs will stay intact.','Clear history',()=>{runs.length=0;save();}),'bordered')));
    dialog('Run history',[element('p',entries.length?'Select a run to reopen its source and input in a new tab.':'Your last 20 runs will appear here in this browser.'),...entries]);
}
$('#history').onclick=historyMenu;
function theme(){
    prefs.light=!prefs.light;
    syncPrefs();
    save();
}
$('#theme').onclick=theme;
function settings(){
    const fields=[];
    function add(title,key,options,suffix=''){
        const row=element('label',title,'setting');
        if(options){
            const box=element('span','','select-box');
            const select=element('select');
            for(const value of options) select.add(new Option(value+suffix,String(value),false,value===prefs[key]));
            select.onchange=()=>{prefs[key]=Number(select.value);update();};
            box.append(select,icon('ChevronDown'));
            row.append(box);
        } else {
            const toggle=element('input');
            toggle.type='checkbox';
            toggle.checked=prefs[key];
            toggle.onchange=()=>{prefs[key]=toggle.checked;update();};
            row.append(toggle);
        }
        fields.push(row);
    }
    function update(){syncPrefs();editor.configure();save();}
    add('Font size','size',[13,14,15,16,17,18,20,22,24],' px');
    add('Indentation','spaces',[2,4,8],' spaces');
    add('Show line numbers','numbers');
    add('Wrap long lines','wrap');
    const runtime=languages[file.lang];
    const detail=({js:'Use console.log for output, readLine() for a line or stdin for all input. Node.js packages and browser APIs are unavailable.',java:'Use a class with public static void main(String[] args). TeaVM supports a subset of the Java class library.',py:'Use input() or sys.stdin to read the Input panel. Only bundled Python modules are available.'})[file.lang]||'Clang compiles to WebAssembly on this device.';
    const note=element('p',runtime.runtime+' loads about '+runtime.size+' on first use. '+detail+' Programs have 10 seconds to run. ','note');
    const notices=element('a','Licenses');
    notices.href='./notices.txt';
    notices.target='_blank';
    note.append(notices);
    fields.push(note,actions(button('Done',()=>modal.close(),'primary')));
    dialog('Editor settings',fields);
}
$('#settings').onclick=settings;
function share(){
    const raw=strToU8(JSON.stringify(dataOf(file)));
    const large=()=>dialog('Share code',[element('p','This program is too large for a link. Download the source file to share it.'),actions(button('Download',()=>{modal.close();$('#download').click();},'primary','Download'))]);
    if(raw.length>128000)return large();
    const compressed=deflateSync(raw);
    if(compressed.length>9000)return large();
    const link=new URL(location.pathname,location.origin);
    link.hash='code='+btoa(String.fromCharCode(...compressed)).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'');
    const field=element('input');
    field.readOnly=true;
    field.value=link.href;
    field.setAttribute('aria-label','Code link');
    field.onclick=()=>field.select();
    dialog('Share code',[element('p','This link contains your code and input. Anyone with the link can read them. Opening the editor requires access to this site.'),
        field,element('p','Remove any passwords or private data before sharing.','note'),
        actions(button('Copy link',()=>copy(link.href,'Link'),'primary','Link'))]);
}
$('#share').onclick=share;
async function loadLink(){
    if(!location.hash.startsWith('#code='))return;
    const hash=location.hash.slice(6);
    history.replaceState(null,'',location.pathname+location.search);
    try{
        if(hash.length>12000) throw Error();
        const bytes=Uint8Array.from(atob(hash.replaceAll('_','/').replaceAll('-','+')),ch=>ch.charCodeAt(0));
        const unzipped=inflateSync(bytes,{out:new Uint8Array(128001)});
        if(unzipped.length>128000)throw Error();
        const f=JSON.parse(strFromU8(unzipped));
        if(!valid(f)) throw Error();
        if(isLeetCode(f))await loadCatalog();
        openNew(dataOf(f));
        toast('Opened a shared copy. Review it before running.');
    } catch {toast('This code link is incomplete or invalid.');}
}
window.addEventListener('hashchange',loadLink);
$('#more').onclick=()=>popover($('#more'),[
    choice('Save online',cloudSave,'CloudCheck'),
    choice(cachedUser()?'My dashboard':'Sign in',()=>signIn(),'CodeXml'),
    choice('Share code',share,'Share2'),choice('Run history',historyMenu,'History'),
    choice('Editor settings',settings,'Settings'),choice(prefs.light?'Dark theme':'Light theme',theme,prefs.light?'Moon':'Sun'),
    ...(innerWidth<=390?[choice('Reset program',()=>$('#reset').click(),'RotateCcw')]:[]),
    ...(innerWidth<=535?choices():[])
]);

const main=$('main'), panels=$('#panels');
function zoom(key){
    if(!key || main.dataset.zoom===key)delete main.dataset.zoom;
    else main.dataset.zoom=key;
    for(const b of document.querySelectorAll('[data-zoom]:is(button)')){
        const active=b.dataset.zoom===main.dataset.zoom;
        b.replaceChildren(icon(active?'Minimize':'Maximize'));
        label(b,active?'Restore panels':('Expand '+(b.dataset.zoom==='code'?'editor':'output')));
    }
}
for(const b of document.querySelectorAll('button[data-zoom]')) b.onclick=()=>zoom(b.dataset.zoom);
function fold(yes){
    const b=$('#fold');
    panels.classList.toggle('folded',yes);
    b.setAttribute('aria-expanded',String(!yes));
    b.replaceChildren(icon(yes?'ChevronDown':'ChevronUp'));
    label(b,yes?'Expand input':'Collapse input');
}
$('#fold').onclick=()=>fold(!panels.classList.contains('folded'));
function splitter(id,container,axis,property,min,max,initial) {
    const handle=$(id);
    let val=Number(prefs[property] || initial);
    function set(number) {
        val=Math.min(max,Math.max(min,Math.round(number)));
        container.style.setProperty(property,val+'%');
        handle.setAttribute('aria-valuenow',val);
        prefs[property]=val;
    }
    set(val);
    handle.setAttribute('aria-valuemin',min);
    handle.setAttribute('aria-valuemax',max);
    handle.onpointerdown=e=>{handle.setPointerCapture(e.pointerId);handle.classList.add('drag');e.preventDefault();};
    handle.onpointermove=e=>{
        if(!handle.hasPointerCapture(e.pointerId))return;
        const r=container.getBoundingClientRect();
        const padding=parseFloat(getComputedStyle(container).paddingLeft);
        const gap=parseFloat(getComputedStyle(main).getPropertyValue('--gap'));
        set(axis==='x'?100*(e.clientX-r.left-padding-gap/2)/(r.width-2*padding):100*(e.clientY-r.top-gap/2)/r.height);
    };
    handle.onlostpointercapture=()=>{handle.classList.remove('drag');save();};
    handle.ondblclick=()=>{set(initial);save();};
    handle.onkeydown=e=>{
        const key=axis==='x'?['ArrowLeft','ArrowRight']:['ArrowUp','ArrowDown'];
        if(key.includes(e.key)){e.preventDefault();set(val+(key[0]===e.key?-2:2));save();}
    };
}
splitter('#col',main,'x','--col',40,68,60);
splitter('#row',panels,'y','--rowH',19,65,34);

let job, deadline, warmTimer;
const workers=new Map();
const maxWorkers=navigator.deviceMemory<=4 ? 1 : 2;
// At most one compiled program per C-family language in this browser tab.
// Match the entire source and compiler version, never the program input or output.
const builds=new Map();
function rememberBuild({lang,std,source},bytes) {
    if(executableFor({lang,std,source})?.encoded)return;
    let binary='';
    for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    const record={revision:BYTEPAD_REVISION,source,std,encoded:btoa(binary)};
    builds.set(lang,record);
    try {sessionStorage.setItem('bytepad.last.'+lang,JSON.stringify(record));} catch {}
}
function executableFor(draft) {
    const {lang,std,source}=draft;
    if(!BYTEPAD_SAMPLES[lang])return;
    if(std===languages[lang].standards[0]) {
        const path=BYTEPAD_SAMPLES[lang][examples[lang].findIndex(example=>example[3]===source)];
        if(path)return {path};
    }
    if(!builds.has(lang)) {
        let saved;
        try {saved=JSON.parse(sessionStorage.getItem('bytepad.last.'+lang));} catch {}
        builds.set(lang,saved);
    }
    const record=builds.get(lang);
    if(record?.revision===BYTEPAD_REVISION && record.source===source && record.std===std && record.encoded)
        return {encoded:record.encoded};
}

function discard(slot) {
    if(!slot || workers.get(slot.engine)!==slot)return;
    workers.delete(slot.engine);
    slot.worker.terminate();
}

// Keep recently used runtimes on larger devices. A single job owns the Run button.
function acquire(engine) {
    let slot=workers.get(engine);
    if(slot)workers.delete(engine);
    else {
        if(workers.size>=maxWorkers)discard(workers.values().next().value);
        const worker=new Worker('./'+engine+'.js',{type:'module'});
        slot={engine,worker};
        worker.onmessage=({data})=>receive(slot,data);
        worker.onerror=event=>receive(slot,{type:'fatal',message:event.message||'Could not load the worker.'});
    }
    workers.set(engine,slot);
    return slot;
}

function scheduleWarmup() {
    const engine=languages[file.lang].engine;
    if(warmTimer?.engine===engine)return;
    clearTimeout(warmTimer?.id);
    warmTimer=null;
    if(job || document.hidden)return;
    for(const slot of workers.values()) {
        if(!slot.ready && slot.engine!==engine)discard(slot);
    }
    if(workers.has(engine))return;
    const connection=navigator.connection;
    if(connection?.saveData || /2g/.test(connection?.effectiveType))return;
    warmTimer={engine,id:setTimeout(()=>{
        warmTimer=null;
        if(job || document.hidden || workers.has(engine) || executableFor(file))return;
        try {acquire(engine).worker.postMessage({type:'warmup'});}
        catch {discard(workers.get(engine));} // A later Run retries normally.
    },350)};
}
document.addEventListener('visibilitychange',scheduleWarmup);
const isMac=/Mac|iPad|iPhone/.test(navigator.platform);
function showResult(){
    output.replaceChildren();
    const data=results.get(file);
    const busy=job?.file===file;
    $('#clear-out').disabled=busy;
    if(!data) output.append($('#idle').content.cloneNode(true));
    else if(busy){
        const empty=element('div','','empty');
        empty.append(element('div','','loading'),element('strong',data.title));
        if(data.note)empty.append(element('p',data.note));
        output.append(empty);
    }else{
        const pre=element('pre',data.output,'terminal'+(data.kind==='error'?' error':''));
        pre.tabIndex=0;
        if(!data.output) pre.append(element('span','No output','none'));
        if(data.diagnostics)pre.prepend(element('span',data.diagnostics+'\n\n','warnings'));
        const status=element('div','','result '+data.kind);
        status.append(icon(({success:'CircleCheck',info:'CircleStop',error:'CircleAlert'})[data.kind]));
        status.append(data.title + (data.exitCode!=null?' · Exit code '+data.exitCode:''));
        if(data.compileMs!=null){
            const ms=data.compileMs+(data.runMs||0);
            const elapsed=element('span',ms<1000?ms+' ms':(ms/1000).toFixed(2)+' s');
            elapsed.title='Compile '+data.compileMs+' ms'+(data.runMs!=null?' • Run '+data.runMs+' ms':'');
            status.append(elapsed);
        }
        output.append(pre,status);
    }
    run.classList.toggle('stop',!!job);
    label(run,job?'Stop '+job.file.name:'Run code ('+(isMac?'⌘':'Ctrl')+' + Enter)');
    if(job)run.replaceChildren(icon('Square'),'Stop');
    else run.replaceChildren(icon('Play'),'Run',element('kbd',isMac?'⌘ ↵':'Ctrl ↵'));
}
function finish(data,reset=false){
    if(!job)return;
    clearTimeout(deadline);
    if(reset)discard(job.slot);
    const f=job.file;
    const q=byId.get(job.draft.problem);
    if(q?.expected!==undefined && data.kind==='success' && job.draft.input===q.input){
        const matched=sampleMatches(q,data.output);
        data.title=matched?'Sample matched':'Sample differs';
        if(!matched)data.kind='info';
    }
    if(q && cachedUser() && !reset){
        post('progress',{id:q.id,solved:data.title==='Sample matched'}).catch(()=>toast('Practice progress could not sync.'));
    }
    results.set(f,data);
    job=null;
    showResult();
    if(f!==file){toast(f.name+' · '+data.title);scheduleWarmup();}
}
function stop(){
    finish({kind:'info',title:'Stopped',output:'Execution stopped.'},true);
}
function timeout(ms,message) {
    clearTimeout(deadline);
    deadline=setTimeout(()=>finish({kind:'error',title:'Time limit reached',output:message},true),ms);
}
function progress(title,note){
    results.set(job.file,{title,note});
    if(file===job.file)showResult();
}
function execute(){
    if(job){stop();return;}
    menu.hidePopover();
    const draft=dataOf(file);
    if(!draft.source.trim())return toast('Write some code first');
    if(draft.source.length+draft.input.length>512000)return toast('Source and input must fit within 512,000 characters');
    if(main.dataset.zoom==='code')zoom();
    displayProblem(false);
    job={file,draft};
    runs.unshift({...draft,time:Date.now()});
    runs.splice(20);
    while(runs.length>1 && JSON.stringify(runs).length>500000)runs.pop();
    save();
    if(draft.lang==='java')draft.mainClass=javaEntry(draft.source);
    if(innerWidth<=760)$('#output').scrollIntoView({block:'nearest',behavior:'smooth'});
    const saved=executableFor(draft);
    start(saved?.encoded && workers.get('worker')?.ready ? null : saved);
}

function start(saved) {
    const {draft}=job;
    const engine=saved?'sample':languages[draft.lang].engine;
    try {
        const slot=job.slot=acquire(engine);
        loading(slot);
        slot.worker.postMessage(saved ? {...saved,input:draft.input} : draft);
    } catch(error) {
        if(saved){discard(job.slot);return start();}
        finish({kind:'error',title:'Could not start',output:error.message},true);
    }
}

function loading(slot) {
    // Measure inactivity, so a slow connection making progress can finish.
    timeout(120000,'The download stalled. Check your connection and run again to resume.');
    if(slot.engine==='sample')return progress('Loading program…');
    if(slot.ready)return progress('Starting…');
    const info=languages[job.draft.lang];
    const {received,total}=slot.download||{};
    if(!total)return progress('Loading '+info.runtime+'…','About '+info.size+' on first use');
    if(received===total)return progress('Preparing '+info.runtime+'…');
    const mb=n=>(n/1e6).toFixed(1);
    progress('Loading '+info.runtime+'… '+Math.floor(100*received/total)+'%',
        mb(received)+' of '+mb(total)+' MB · Cached for future runs');
}

function receive(slot,data) {
    if(workers.get(slot.engine)!==slot)return;
    if(data.type==='ready' || data.type==='stage')slot.ready=true;
    if(data.type==='progress')slot.download=data;
    if(data.type==='fatal' || data.type==='fallback') {
        discard(slot);
        if(job?.slot!==slot)return;
        if(slot.engine==='sample'){
            builds.delete(job.draft.lang);
            try {sessionStorage.removeItem('bytepad.last.'+job.draft.lang);} catch {}
            return start();
        }
        return finish({kind:'error',title:'Runtime unavailable',output:data.message+'\nCheck your connection and use a current browser with WebAssembly support.'},true);
    }
    if(job?.slot!==slot)return;
    switch(data.type) {
        case 'built': rememberBuild(job.draft,data.bytes);break;
        case 'progress': loading(slot);break;
        case 'stage':
            progress(data.stage+'…');
            if(data.stage==='Running')timeout(10000,'The program ran for 10 seconds. Check for an infinite loop.');
            else timeout(45000,'Compilation exceeded 45 seconds. Try a smaller program.');
            break;
        case 'result': finish(data);break;
    }
}
run.onclick=execute;
document.addEventListener('keydown',e=>{
    if(modal.open)return;
    if((e.ctrlKey||e.metaKey) && e.key==='Enter'){
        e.preventDefault();e.stopPropagation();if(!e.repeat)execute();
    }else if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='s'){
        e.preventDefault();save();toast(state.textContent);
    }else if(e.key==='Escape'&&!anchor && main.dataset.zoom)zoom();
},true);
function openWorkspace(){
    // Consume the launch request once. Refreshing resumes the current edit.
    if(launch.has('problem') && !requestedProblem)toast('Question unavailable');
    if(launch.has('lang') || launch.has('file') || launch.has('problem')){
        for(const key of ['lang','example','file','problem'])launch.delete(key);
        const rest=launch.toString();
        history.replaceState(null,'',location.pathname+(rest?'?'+rest:'')+location.hash);
    }
    if(requestedProblem)return practice(requestedProblem,initial||'cpp');
    if(example>=0){
        const draft=newExample(initial,undefined,example);
        const match=files.find(f=>f.lang===initial && f.std===draft.std &&
            f.source===draft.source && f.input===draft.input);
        if(!match)return openNew(draft);
        file=match;
    }else if(initial){
        if(file.lang!==initial || file.problem){
            const match=files.findLast(f=>f.lang===initial && !f.problem);
            if(!match)return openNew(newExample(initial));
            file=match;
        }
    }else if(requestedFile){
        file=files.find(f=>f.name===requestedFile)||file;
    }
    selectFile(file);
}
syncPrefs();
openWorkspace();
loadLink();

const online=new WeakMap();
function cloudSave(){
    const target=file;
    const draft=dataOf(target);
    if(!cachedUser()){
        sessionStorage.setItem('bytepad.pending',JSON.stringify(draft));
        return signIn('editor.html?pending=1');
    }
    const prior=online.get(target);
    const name=element('input');
    name.value=prior?.title||draft.name;
    name.maxLength=70;
    name.setAttribute('aria-label','Program title');
    const submit=button(prior?'Update program':'Save online',async()=>{
        submit.disabled=true;
        try{
            const result=await post('save',{id:prior?.id,version:prior?.version,title:name.value,file:draft});
            online.set(target,result.program);
            modal.close();
            toast('Saved to My programs');
        }catch(error){
            if(error.status===401){
                sessionStorage.setItem('bytepad.pending',JSON.stringify(draft));
                return signIn('editor.html?pending=1');
            }
            note.textContent=error.message;
            submit.disabled=false;
        }
    },'primary','CloudCheck');
    const note=element('p','This saves the source code and input to your account. Keep passwords and secret keys out of your program.','note');
    dialog('Save online',[name,note,actions(button('Cancel',()=>modal.close(),'bordered'),submit)]);
    name.focus();name.select();
}
$('#cloud').onclick=cloudSave;
async function cloudOpen(){
    const id=launch.get('cloud');
    if(!id && !launch.has('pending'))return;
    history.replaceState(null,'',location.pathname);
    try{
        const entry=id?(await post('open',{id})).program:{file:JSON.parse(sessionStorage.getItem('bytepad.pending'))};
        if(!valid(entry.file))throw Error('Could not open this program.');
        if(isLeetCode(entry.file))await loadCatalog();
        openNew(entry.file);
        if(id)online.set(file,entry);
        else{
            sessionStorage.removeItem('bytepad.pending');
            cloudSave();
        }
    }catch(error){toast(error.message);}
}
cloudOpen();

