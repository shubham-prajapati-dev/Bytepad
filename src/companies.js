import {companies,questions,findQuestions,perCompany} from './catalog.js';
import {companies as featured} from './bank.js';
import {languages} from './languages.js';
import {questionBody,companyMark,leetcodeLink} from './practice.js';
import {createElement,ChevronDown,ArrowRight} from 'lucide';

const groups={service:'Service-based',product:'Product-based'};
const keys=Object.keys(companies);
const count=n=>n.toLocaleString('en-US');
const questionCount=n=>count(n)+(n===1?' question':' questions');
function make(tag,cls='',text=''){
    const node=document.createElement(tag);
    node.className=cls;
    node.textContent=text;
    return node;
}
function icon(shape){
    return createElement(shape,{'aria-hidden':'true',width:16,height:16});
}
function selector(name,options,change){
    const select=make('select');
    select.setAttribute('aria-label',name);
    for(const [key,label] of options)select.add(new Option(label,key));
    select.onchange=()=>change(select.value);
    return select;
}
function companyCard(id){
    const card=make('a','company');
    card.href='#examples/'+id;
    const info=make('span');
    info.append(make('strong','',companies[id].name),make('small','',questionCount(perCompany.get(id).length)));
    card.append(companyMark(id),info);
    return card;
}
function directory(box,type,active){
    const bar=make('div','company-bar');
    const heading=make('h2','','Companies');
    const ids=keys.filter(id=>!type||companies[id].type===type);
    heading.append(make('small','',String(ids.length)));
    bar.append(heading);
    const filters=make('div','company-filters');
    for(const [key,name] of Object.entries({'':'All companies',...groups})){
        const filter=make('a','',name);
        filter.href='#examples'+(key?'/'+key:'');
        if(!active && (groups[key]||'')===type)filter.setAttribute('aria-current','true');
        filters.append(filter);
    }
    bar.append(filters);
    box.append(bar);
    if(active)return;
    const cards=make('div','company-grid');
    const guide=make('div','company-guide');
    const more=make('button');
    const all=make('a','','View all '+questionCount(questions.length));
    all.href='#examples/all';
    all.append(icon(ArrowRight));
    const first=Object.keys(featured).filter(id=>ids.includes(id));
    function toggle(open){
        const selected=open?ids:first;
        cards.replaceChildren(...selected.map(companyCard));
        if(open)bar.after(guide);
        else cards.after(guide);
        more.textContent=open?'Show featured companies':'Browse all '+ids.length+' companies';
        more.setAttribute('aria-expanded',String(open));
    }
    toggle(false);
    more.onclick=()=>{
        const open=more.getAttribute('aria-expanded')!=='true';
        toggle(open);
        bar.scrollIntoView({block:'start'});
        if(open)cards.querySelector('a')?.focus({preventScroll:true});
    };
    guide.append(more,all);
    box.append(cards,guide);
}

function row(q,lang,mixed){
    const entry=make('div','exercise');
    const details=make('details');
    const summary=make('summary');
    const name=companies[q.company].name;
    summary.append(icon(ChevronDown));
    if(mixed)summary.append(companyMark(q.company));
    const label=make('span','question-label');
    const prefix=(mixed?name+' · ':'')+(q.lc?'LC ':'')+q.number;
    label.append(make('span','qid',prefix),make('span','q-title',q.title));
    summary.append(label);
    if(q.lc){
        summary.append(make('span','level '+q.difficulty,q.difficulty));
    }else summary.append(make('span','topic',q.topic));
    details.append(summary);
    details.ontoggle=()=>{
        if(details.open && !details.querySelector('.problem-body'))details.append(questionBody(q));
    };
    const practice=make('a','practice','Practice');
    practice.href='./editor.html?'+new URLSearchParams({lang,problem:q.id});
    practice.setAttribute('aria-label','Practice '+name+' '+q.number+' '+q.title);
    practice.append(icon(ArrowRight));
    const actions=make('div','exercise-actions');
    if(q.lc)actions.append(leetcodeLink(q));
    actions.append(practice);
    entry.append(details,actions);
    return entry;
}

let preferred;
function list(box,matches,initial){
    const toolbar=make('div','question-tools');
    const heading=make('h3');
    const company=matches[0].company;
    const mixed=matches.some(q=>q.company!==company);
    const label=mixed?'Company questions':companies[company].name;
    if(!mixed)heading.append(companyMark(company));
    const amount=make('span');
    heading.append(label,amount);
    const rows=make('div','exercises');
    const pager=make('div','pager');
    const pageSize=50;
    const sources=[['','All lists'],['local','Bytepad practice'],['lc','LeetCode'],
        ['ranked','Ranked'],['additional','Additional']];
    function accepts(key,q){
        if(!key)return true;
        if(key==='local')return !q.lc;
        if(key==='lc')return !!q.lc;
        return q.list===key;
    }
    const types=sources.map(([key,title])=>{
        const n=matches.filter(q=>accepts(key,q)).length;
        return [key,n?title+' ('+count(n)+')':''];
    }).filter(([,title])=>title);
    const source=selector('Question list',types,()=>{
        section.value=topic.value=level.value='';
        update();
    });
    const fields=(prop,title)=>[['','All '+title],...[...new Set(matches.map(q=>q[prop]).filter(Boolean))].map(v=>[v,v])];
    const section=selector('Section',fields('section','sections'),()=>{
        topic.value='';
        level.value='';
        update();
    });
    const topic=selector('Topic',fields('topic','topics'),()=>{level.value='';update();});
    const level=selector('Difficulty',[['','All levels'],...['Easy','Medium','Hard'].map(v=>[v,v])],()=>{
        section.value=topic.value='';
        update();
    });
    const language=selector('Practice language',Object.entries(languages).map(([id,info])=>[id,info.label]),lang=>{
        preferred=lang;
        for(const a of rows.querySelectorAll('.practice')){
            const url=new URL(a.href);
            url.searchParams.set('lang',lang);
            a.href=url.href;
        }
    });
    language.value=preferred||initial;
    const code=make('label','','Code in ');
    code.append(language);
    toolbar.append(heading,code,source,section,topic,level);
    box.append(toolbar,rows,pager);

    function update(){
        const subset=matches.filter(q=>accepts(source.value,q));
        const inSection=subset.filter(q=>!section.value||q.section===section.value);
        const topics=new Set(inSection.map(q=>q.topic));
        section.hidden=section.options.length<3 || !subset.some(q=>!q.lc) || !!level.value;
        topic.hidden=topic.options.length<3 || !subset.some(q=>!q.lc) || !!level.value;
        level.hidden=!subset.some(q=>q.lc) || !!section.value || !!topic.value;
        for(const option of level.options)option.disabled=!!option.value&&!subset.some(q=>q.difficulty===option.value);
        for(const option of topic.options)option.disabled=!!option.value&&!topics.has(option.value);
        const shown=inSection.filter(q=>(!topic.value||q.topic===topic.value)&&(!level.value||q.difficulty===level.value));
        amount.textContent=questionCount(shown.length);
        const pages=Math.ceil(shown.length/pageSize);
        function display(page){
            const start=page*pageSize;
            rows.replaceChildren(...shown.slice(start,start+pageSize).map(q=>row(q,language.value,mixed)));
            pager.replaceChildren();
            if(pages<2)return;
            const go=next=>{
                display(next);
                toolbar.scrollIntoView({block:'start'});
                rows.querySelector('summary')?.focus({preventScroll:true});
            };
            const prev=make('button','','← Previous'),next=make('button','','Next →');
            prev.disabled=page===0;
            next.disabled=page===pages-1;
            prev.onclick=()=>go(page-1);
            next.onclick=()=>go(page+1);
            const jump=selector('Question page',Array.from({length:pages},(_,i)=>[i,'Page '+(i+1)+' of '+pages]),n=>go(Number(n)));
            jump.value=String(page);
            pager.append(prev,jump,next);
        }
        display(0);
    }
    update();
}
export function showCompanies(target,text,selection,initial){
    const box=make('section','company-browser');
    box.setAttribute('aria-label','Company questions');
    const selected=perCompany.has(selection);
    const type=Object.hasOwn(groups,selection)?groups[selection]:'';
    const matches=text?findQuestions(text):selected?perCompany.get(selection):
        type?questions.filter(q=>companies[q.company].type===type):questions;
    if(!matches.length)return 0;
    if(!text)directory(box,type,selected||selection==='all');
    else{
        const partial=keys.filter(id=>companies[id].name.toLowerCase().includes(text));
        if(partial.length>1 && partial.length<=12){
            const cards=make('div','company-grid');
            cards.append(...partial.map(companyCard));
            box.append(cards);
        }
    }
    if(text||selection)list(box,matches,initial);
    target.append(box);
    return matches.length;
}
