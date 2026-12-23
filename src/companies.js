import {companies,questions} from './bank.js';
import {languages} from './languages.js';
import {questionBody} from './practice.js';
import {createElement,ChevronDown,ArrowRight} from 'lucide';

const groups={service:'Service-based',product:'Product-based'};
const counts=new Map();
for(const q of questions)counts.set(q.company,(counts.get(q.company)||0)+1);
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
const searchFields=questions.map(q=>[q.company,q.id,q.number,q.section,q.topic,q.title,
    companies[q.company].type,q.kind].join(' ').toLowerCase().replaceAll('-',' '));
export function findQuestions(text){
    const terms=text.toLowerCase().replaceAll('-',' ').trim().split(/\s+/);
    return questions.filter((q,i)=>terms.every(term=>searchFields[i].includes(term)));
}

function row(q,lang,mixed){
    const entry=make('div','exercise');
    const details=make('details');
    const summary=make('summary');
    const prefix=(mixed?companies[q.company].name+' · ':'')+q.number;
    summary.append(icon(ChevronDown),make('span','qid',prefix),make('span','q-title',q.title),
        make('span','topic',q.topic));
    details.append(summary);
    details.ontoggle=()=>{
        if(details.open && !details.querySelector('.problem-body'))details.append(questionBody(q));
    };
    const practice=make('a','practice','Practice');
    practice.href='./editor.html?'+new URLSearchParams({lang,problem:q.id});
    practice.setAttribute('aria-label','Practice '+companies[q.company].name+' '+q.number+' '+q.title);
    practice.append(icon(ArrowRight));
    entry.append(details,practice);
    return entry;
}

// Keep the language selection across searches and while switching between companies.
let preferred;
function list(box,matches,initial){
    const toolbar=make('div','question-tools');
    const heading=make('h3');
    const mixed=new Set(matches.map(q=>q.company)).size>1;
    const label=mixed?'Company questions':companies[matches[0].company].name;
    const rows=make('div','exercises');
    const sections=[...new Set(matches.map(q=>q.section))];
    const topics=[...new Set(matches.map(q=>q.topic))].sort();
    const section=selector('Section',[['','All sections'],...sections.map(s=>[s,s])],()=>{
        topic.value='';
        update();
    });
    const topic=selector('Topic',[['','All topics'],...topics.map(t=>[t,t])],update);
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
    toolbar.append(heading);
    if(sections.length>1)toolbar.append(section);
    if(topics.length>1)toolbar.append(topic);
    toolbar.append(code);
    box.append(toolbar,rows);
    function update(){
        const subset=matches.filter(q=>!section.value || q.section===section.value);
        const available=new Set(subset.map(q=>q.topic));
        for(const option of topic.options)option.disabled=!!option.value&&!available.has(option.value);
        const shown=subset.filter(q=>!topic.value || q.topic===topic.value);
        heading.textContent=label+' · '+shown.length+(shown.length===1?' question':' questions');
        rows.replaceChildren(...shown.map(q=>row(q,language.value,mixed)));
    }
    update();
}

export function showCompanies(target,text,selection,initial){
    const box=make('section','company-browser');
    box.setAttribute('aria-label','Company questions');
    const company=Object.hasOwn(companies,selection)?companies[selection]:null;
    const type=company?.type||(Object.hasOwn(groups,selection)?groups[selection]:'');
    const matches=text?findQuestions(text):questions.filter(q=>
        company?q.company===selection:!type||companies[q.company].type===type);
    if(!matches.length)return 0;
    if(!text){
        const bar=make('div','company-bar');
        const heading=make('h2','','Companies');
        heading.append(make('small','',questions.length+' questions'));
        bar.append(heading);
        const filters=make('div','company-filters');
        for(const [key,name] of Object.entries({'':'All companies',...groups})){
            const filter=make('a','',name);
            filter.href='#examples'+(key?'/'+key:'');
            if((groups[key]||'')===type)filter.setAttribute('aria-current','true');
            filters.append(filter);
        }
        bar.append(filters);
        const cards=make('div','company-grid');
        for(const [id,info] of Object.entries(companies)){
            if(type && type!==info.type)continue;
            const card=make('a','company');
            card.href='#examples/'+id;
            if(id===selection)card.setAttribute('aria-current','true');
            const mark=make('span','company-mark',info.name[0]);
            mark.setAttribute('aria-hidden','true');
            const infoBox=make('span');
            infoBox.append(make('strong','',info.name),make('small','',counts.get(id)+' questions'));
            card.append(mark,infoBox);
            cards.append(card);
        }
        box.append(bar,cards);
        const guide=make('div','company-guide');
        const all=make('a','','View all questions');
        all.href='#examples/all';
        all.append(icon(ArrowRight));
        guide.append(make('span','','TCS NQT PDF and adapted interview practice. Search by company, topic or question number.'),all);
        box.append(guide);
    }
    if(text||selection)list(box,matches,initial);
    target.append(box);
    return matches.length;
}
