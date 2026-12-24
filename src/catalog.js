import data from './leetcode.json' with {type:'json'};
import {questions as exercises} from './bank.js';

// Each problem has one title/slug/level. Rankings and frequencies belong to a
// particular company, so even the same problem has a distinct draft per company.
export const companies=data.directory;
export const questions=[...exercises];
for(const [company,info] of Object.entries(companies)){
    for(const list of ['ranked','additional']){
        info[list].forEach(([lc,frequency,recent],index)=>{
            const [title,slug,difficulty]=data.problems[lc];
            questions.push({
                id:'lc-'+company+'-'+lc,company,number:'#'+lc,title,lc,difficulty,
                source:'https://leetcode.com/problems/'+slug+'/',list,
                rank:list==='ranked'?index+1:null,frequency,recent:!!recent,input:''
            });
        });
    }
}
export const byId=new Map(questions.map(q=>[q.id,q]));
export const perCompany=new Map(Object.keys(companies).map(id=>[id,[]]));
for(const q of questions)perCompany.get(q.company).push(q);

const clean=text=>text.toLowerCase().replace(/[-.'’]/g,' ').replace(/\s+/g,' ').trim();
const names=new Map();
for(const [id,{name}] of Object.entries(companies)){
    for(const word of [name,id])names.set(clean(word),id);
}
const searchFields=questions.map(q=>clean([companies[q.company].name,q.id,q.number,
    q.section,q.topic,q.title,companies[q.company].type,q.kind,q.lc?'LeetCode':'Bytepad',
    q.list,q.difficulty].join(' ')));
export function findQuestions(text){
    const value=clean(text);
    const exact=names.get(value);
    if(exact)return perCompany.get(exact);
    const terms=value.split(' ');
    return questions.filter((q,i)=>terms.every(term=>{
        if(/^#\d+$/.test(term))return q.number===term;
        if(/^q\d{3}$/.test(term))return q.number.toLowerCase()===term;
        return searchFields[i].includes(term);
    }));
}
