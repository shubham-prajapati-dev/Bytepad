import assert from 'node:assert/strict';
import {byId,companies,questions} from './src/bank.js';
import {languages,validProgram} from './src/languages.js';
import {practiceDraft,sampleMatches} from './src/practice-draft.js';
import {findQuestions,byId as index,perCompany,questions as catalog} from './src/catalog.js';
import logos from './public/logos.json' with {type:'json'};

assert.equal(questions.length,167);
assert.equal(byId.size,questions.length);
assert.equal(Object.keys(companies).length,12);
for(const [id,company] of Object.entries(companies)){
    assert.equal(questions.filter(q=>q.company===id).length,id==='tcs'?123:4);
    assert(['Service-based','Product-based'].includes(company.type));
}
for(const q of questions){
    assert.equal(q.id,q.company+'-'+q.number.slice(1));
    for(const field of ['title','statement','inputFormat','outputFormat','constraints','input','expected','topic','section','kind']){
        assert(q[field].trim(),q.id+' missing '+field);
    }
    const link=new URL(q.source||companies[q.company].source);
    assert.equal(link.protocol,'https:');
    for(const lang of Object.keys(languages)){
        const draft=practiceDraft(q,lang);
        assert(validProgram(draft));
        assert.equal(draft.problem,q.id);
        assert.equal(draft.input,q.input);
    }
    assert(sampleMatches(q,q.expected+'\r\n'));
    assert(!sampleMatches(q,''));
}
const tcs=findQuestions('TCS').filter(q=>!q.lc);
assert.equal(tcs.length,123);
assert.equal(new Set(tcs.map(q=>q.section)).size,15);
tcs.forEach((q,i)=>{
    assert.equal(q.number,'Q'+String(i+1).padStart(3,'0'));
    assert.equal(q.page,2+Math.floor(i/3));
    assert(q.example);
});
assert.deepEqual(findQuestions('tcs Q001'),[byId.get('tcs-001')]);
assert.equal(findQuestions('product based').filter(q=>!q.lc).length,24);
assert(findQuestions('capgemini spiral').some(q=>q.id==='capgemini-003'));
assert.equal(findQuestions('no-such-topic').length,0);
assert(!sampleMatches(byId.get('cognizant-003'), '*\n ***\n*****'));
const imported=catalog.filter(q=>q.lc);
assert.equal(index.size,13274);
assert.equal(imported.length,13107);
assert.equal(new Set(imported.map(q=>q.lc)).size,2790);
assert.equal(imported.filter(q=>q.rank).length,5502);
assert.equal(imported.filter(q=>!q.rank).length,7605);
assert.equal(perCompany.size,264);
assert.equal(new Set(Object.values(logos)).size,264);
for(const [id,rows] of perCompany){
    assert.match(logos[id],/^data:image\/(?:png|jpeg|x-icon);base64,[A-Za-z0-9+/]+=*$/);
    const ranked=rows.filter(q=>q.rank);
    ranked.forEach((q,i)=>assert.equal(q.rank,i+1));
    assert.equal(new Set(rows.map(q=>q.id)).size,rows.length);
}
for(const q of imported){
    assert.match(q.source,/^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/);
    assert(q.frequency>=0 && q.frequency<=100);
    assert(['Easy','Medium','Hard'].includes(q.difficulty));
    assert.equal(q.input,'');
    assert.equal(q.expected,undefined);
    for(const lang of Object.keys(languages))assert(validProgram(practiceDraft(q,lang)),q.id);
}
assert.equal(findQuestions('TCS').length,277);
assert.equal(findQuestions('Google').length,1699);
assert.equal(findQuestions('Amazon').length,1525);
assert.equal(findQuestions('X').length,perCompany.get('x').length);
assert.equal(findQuestions('Accenture #1')[0].title,'Two Sum');
assert.equal(index.get('lc-accenture-1').source,'https://leetcode.com/problems/two-sum/');
console.log('Practice bank, LeetCode, company logos, search, sample checks and all language drafts passed.');
