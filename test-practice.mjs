import assert from 'node:assert/strict';
import {byId,companies,questions} from './src/bank.js';
import {languages,validProgram} from './src/languages.js';
import {practiceDraft,sampleMatches} from './src/practice-draft.js';
import {findQuestions} from './src/companies.js';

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
const tcs=findQuestions('TCS');
assert.equal(tcs.length,123);
assert.equal(new Set(tcs.map(q=>q.section)).size,15);
tcs.forEach((q,i)=>{
    assert.equal(q.number,'Q'+String(i+1).padStart(3,'0'));
    assert.equal(q.page,2+Math.floor(i/3));
    assert(q.example);
});
assert.deepEqual(findQuestions('tcs Q001'),[byId.get('tcs-001')]);
assert.equal(findQuestions('product based').length,24);
assert.equal(findQuestions('capgemini spiral').length,1);
assert.equal(findQuestions('no-such-topic').length,0);
assert(!sampleMatches(byId.get('cognizant-003'), '*\n ***\n*****'));
console.log('Practice bank, search, sample checks and all language drafts passed.');
