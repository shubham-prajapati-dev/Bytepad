import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {quizAction} from './server/quiz.mjs';
import {memoryStore} from './server/common.mjs';
import {grade} from './server/judge.mjs';
import {readFileSync} from 'node:fs';

const questions=JSON.parse(readFileSync('public/quiz-questions.json'));
assert.equal(questions.length,600);
questions.forEach((q,i)=>{
    assert.equal(q.id,i+1);
    assert.ok(q.title && q.input && q.expected && q.task);
    assert.ok(['Easy','Medium','Hard'].includes(q.level));
    assert(!q.private && !q.hidden);
});
// Synthetic fixtures only. Never bundle the production answer key.
process.env.QUIZ_CASES_V1=gzipSync(JSON.stringify(questions.map(()=>['example','42']))).toString('base64');
const store=memoryStore();
let time=1000;
const call=(action,code,options={},id='tester')=>quizAction(store,{action,code,...options},{id},()=>time);
const params={ids:[1],names:['Ria','Jay'],minutes:1,title:'Practice'};
await assert.rejects(call('create',null,{...params,minutes:0}));
await assert.rejects(call('create',null,{...params,names:['a','A']}));
const {code}=await call('create',null,params);
const {roster}=await call('state',code);
const [a,b]=roster.map(p=>p.code);
assert.notEqual(a,b);
assert((await call('state',a)).invite);
await assert.rejects(call('state',code,{},'another'));
await call('join',a);
await call('join',b);
await assert.rejects(call('state',a,{},'another'));
assert.deepEqual((await call('state',a)).ids,[]);
await assert.rejects(call('state',a.slice(0,-4)+'zzzz'));
await assert.rejects(call('start',a));
await assert.rejects(call('save',a,{revision:0,answers:{}}));
const {start,end}=await call('start',code);
time=start+1;
assert.equal((await call('start',code)).end,end);
const answers={1:{lang:'js',source:'console.log(3)'}};
await call('save',a,{revision:0,answers});
await assert.rejects(call('save',a,{revision:0,answers:{}}));
await assert.rejects(call('grade',a));
const other=await call('state',b);
assert(!other.roster && !other.answers[1]);
await call('submit',a,{revision:1,answers});
await assert.rejects(call('save',a,{revision:2,answers:{}}));
await call('grade',a);
const first=await call('state',a);
assert(first.results[1].sample);
assert.equal(first.solved,0);
assert(!JSON.stringify(first).includes('example'));
await call('save',b,{revision:0,answers:{1:{lang:'js',source:'print(stdin.trim()==="example" ? 42 : 3)'}}});
time=end;
await assert.rejects(call('submit',b,{answers:{},revision:1}));
await call('grade',code,{seat:1});
const last=await call('state',code);
assert.equal(last.roster[1].solved,1);
assert.equal(last.roster[1].submitted,end);
assert.equal(last.roster[0].solved,0);
const multi=await call('create',null,{...params,ids:[1,2,3,4,5]});
const test=await call('start',multi.code);
const participant=test.roster[0].code;
await call('join',participant);
time=test.start;
const long=Object.fromEntries(test.ids.map(id=>[id,{lang:'js',source:'//'+('x'.repeat(4000))+'\nprint(42)'}]));
await call('save',participant,{revision:0,answers:long});
await call('submit',participant,{revision:1,answers:long});
for(const id of test.ids){
    await call('grade',participant);
    assert.equal(Object.keys((await call('state',participant)).results).length,id);
}
assert.equal((await call('state',participant)).pending,false);
const fixture={input:'4',expected:'8'};
for(const [lang,source] of Object.entries({
    js:'print(Number(stdin)*2)',
    py:'print(int(input())*2)',
    c:'#include <stdio.h>\nint main(){int n;scanf("%d",&n);printf("%d",n*2);return 0;}',
    cpp:'#include <iostream>\nint main(){int n;std::cin>>n;std::cout<<n*2;}',
    java:'import java.util.Scanner; public class Main { public static void main(String[] args){ System.out.println(new Scanner(System.in).nextInt()*2); } }'
})){
    const r=await grade(fixture,{lang,source},['11','22']);
    assert.deepEqual(r,{sample:true,passed:1,privateCount:1},lang);
    console.log(lang,'quiz judge passed');
}
console.log('Timed quiz checks passed');
