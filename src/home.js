import {languages,validProgram} from './languages.js';
import {cachedUser,workspaceKey} from './session.js';
import {examples} from './examples.js';
import {showCompanies} from './companies.js';
import {logo} from './icons.js';
import {createElement,Search,Sun,Moon,ChevronDown,ArrowRight,ArrowUpRight,
    CodeXml,BookOpen,Folder,FolderOpen,Github,X,SearchX} from 'lucide';

const $=selector=>document.querySelector(selector);
const workspace=workspaceKey();
if(cachedUser())$('.account-link').textContent='Dashboard';
const glyphs={search:Search,down:ChevronDown,arrow:ArrowRight,external:ArrowUpRight,code:CodeXml,
    book:BookOpen,folder:Folder,github:Github,close:X};
const icon=shape=>createElement(shape,{'aria-hidden':'true',width:20,height:20,'stroke-width':1.8});
for(const mark of document.querySelectorAll('[data-icon]'))mark.replaceWith(icon(glyphs[mark.dataset.icon]));

const el=(tag,cls,text)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text)node.textContent=text;
    return node;
};
function languageLogo(lang){
    if(lang==='java'){
        const cup=el('img','lang-logo');
        cup.alt='';
        cup.src='./java.svg';
        return cup;
    }
    return logo(lang);
}
function link(params,cls){
    const a=el('a',cls);
    a.href='./editor.html?'+new URLSearchParams(params);
    return a;
}
function saved(){
    try {return JSON.parse(localStorage.getItem(workspace))||{};} catch {return {};}
}
function theme(light){
    document.documentElement.classList.toggle('light',light);
    const button=$('#theme');
    button.replaceChildren(icon(light?Moon:Sun));
    button.title=light?'Use dark theme':'Use light theme';
    button.setAttribute('aria-label',button.title);
}
$('#theme').onclick=()=>{
    const light=!document.documentElement.classList.contains('light');
    theme(light);
    const data=saved();
    data.prefs={...data.prefs,light};
    try {localStorage.setItem(workspace,JSON.stringify(data));} catch {}
};

const order=['cpp','py','js','java','c'];
const languageItems=order.map(lang=>({lang,title:languages[lang].label,params:{lang}}));
const exampleItems=order.flatMap(lang=>examples[lang].map(([title,example])=>
    ({lang,title,params:{lang,example}})));
const menu=$('#languages');
for(const {lang,title,params} of languageItems){
    const item=link(params);
    item.append(languageLogo(lang),title);
    $('#language-menu').append(item);
}
document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false;});
menu.addEventListener('focusout',e=>{if(!menu.contains(e.relatedTarget))menu.open=false;});

for(const [lang,name,art] of [['py','main','byte'],['cpp','sum','calculator'],['js','fibonacci','steps']]){
    const {title,params}=exampleItems.find(item=>item.lang===lang && item.params.example===name);
    const a=link(params,'pick '+art);
    const label=el('span','label');
    label.append(languageLogo(lang),languages[lang].label);
    const image=el('img','art');
    image.src='./'+art+'.svg';
    image.alt='';
    a.append(label,el('h3','',title),image,icon(ArrowUpRight));
    $('.picks').append(a);
}

const query=$('#query'),results=$('#results'),tabs=[...document.querySelectorAll('[data-view]')];
const compact=matchMedia('(max-width: 520px)');
let view='languages',selection='';
function hint(){
    if(compact.matches)query.placeholder=view==='examples'?'Search companies or topics…':'Search Bytepad…';
    else query.placeholder=view==='examples'?'Search companies, topics or questions…':
        'Search languages, companies, questions, or files…';
}
compact.addEventListener('change',hint);
function choose(next,id=''){
    view=next;
    selection=id;
    query.value='';
    hint();
    render();
}
function render(){
    const text=query.value.trim().toLowerCase();
    const data=saved();
    const files=(Array.isArray(data.files)?data.files:[]).filter(validProgram)
        .map(f=>({lang:f.lang,title:f.name,params:{file:f.name}}));
    const groups={languages:languageItems,examples:exampleItems,files};
    let total=0;
    results.replaceChildren();
    $('#search kbd').hidden=!!query.value;
    $('#clear').hidden=!query.value;
    for(const tab of tabs)tab.setAttribute('aria-pressed',String(!text && view===tab.dataset.view));
    const current=data.files?.[data.index]?.lang;
    const lang=Object.hasOwn(languages,current)?current:'cpp';
    if(view==='examples'){
        total+=showCompanies(results,text,selection,lang);
        if(!text)results.append(el('h2','group-title','Starter examples'));
    }
    for(const [group,items] of Object.entries(groups)){
        if(!text && view!==group)continue;
        if(text && group==='files' && view!=='examples')total+=showCompanies(results,text,'',lang);
        const list=el('div','grid '+group);
        for(const {lang,title,params} of items){
            const label=languages[lang].label;
            const fields=[title.toLowerCase(),label.toLowerCase(),lang,languages[lang].runtime.toLowerCase()];
            const matches=word=>word==='c'||word==='java'?lang===word:fields.some(s=>s.includes(word));
            if(text && !text.split(/\s+/).every(matches))continue;
            const card=link(params,'card');
            const mark=languageLogo(lang);
            if(group==='languages')card.append(el('span','',title),mark);
            else {
                const info=el('div');
                info.append(el('strong','',title),el('small','',label));
                card.append(mark,info,icon(ArrowUpRight));
            }
            list.append(card);
            total++;
        }
        if(!list.childElementCount)continue;
        if(text)results.append(el('h2','group-title',{languages:'Languages',examples:'Examples',files:'My files'}[group]));
        results.append(list);
    }
    if(!total){
        const blank=el('div','blank');
        const message=text?'No results for “'+query.value.trim()+'”':'No files saved in this browser yet.';
        blank.append(icon(text?SearchX:FolderOpen),el('span','',message));
        if(text){
            const clear=el('button','','Clear search');
            clear.onclick=clearSearch;
            blank.append(clear);
        }else{
            const start=el('a','','Start coding');
            start.href='./editor.html';
            blank.append(start);
        }
        results.append(blank);
    }
    $('#status').textContent=total+(total===1?' result':' results');
}
function clearSearch(){
    query.value='';
    render();
    query.focus();
}
function openExamples(){
    choose('examples',location.hash.split('/')[1]);
    $('#search').scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',()=>{
    if(location.hash.startsWith('#examples'))openExamples();
    else if(!location.hash)choose('languages');
});
for(const tab of tabs)tab.onclick=()=>{
    const next=tab.dataset.view;
    history.replaceState(null,'',location.pathname+location.search+(next==='examples'?'#examples':''));
    choose(next);
};
$('#all').onclick=()=>{
    tabs[1].click();
    $('#search').scrollIntoView({block:'start'});
    tabs[1].focus({preventScroll:true});
};
document.querySelector('nav a[href="#examples"]').onclick=()=>{
    if(location.hash==='#examples')openExamples();
};
$('#clear').onclick=clearSearch;
query.oninput=render;
$('#search').onsubmit=e=>{
    e.preventDefault();
    const first=results.querySelector('.card,.practice');
    if(first?.classList.contains('practice') && results.querySelectorAll('.practice').length>1){
        results.querySelector('.question-tools').scrollIntoView({block:'start'});
    }else first?.click();
};
document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.open){
        menu.open=false;
        menu.querySelector('summary').focus();
    }else if(e.key==='/' && !e.ctrlKey && !e.altKey && !e.metaKey && document.activeElement!==query){
        e.preventDefault();
        query.focus();
        query.select();
    }
});
function refresh(){
    theme(!!saved().prefs?.light);
    render();
}
window.addEventListener('pageshow',event=>{
    if(event.persisted && (view==='examples'||query.value))theme(!!saved().prefs?.light);
    else refresh();
});
window.addEventListener('storage',e=>{if(e.key===workspace)refresh();});
hint();
if(location.hash.startsWith('#examples'))openExamples();
else refresh();
