import {Worker} from 'node:worker_threads';
import assert from 'node:assert/strict';
import {examples} from './src/examples.js';
import {languages} from './src/languages.js';

const expected = [/^Hello, World!$/, /^42$/, /^1 2 3 5 7 8$/, /^0 1 1 2 3 5 8 13 21 34$/, /code = 3\nlearn = 2\nrun = 1/];
const broken = {py:'print(1 + )',js:'let value = ;',java:'public class Main { public static void main(String[] args) { int x = ; } }'};
for (const lang of process.argv.length>2 ? process.argv.slice(2) : ['py','js','java']) {
    const worker=new Worker(new URL('./test-worker.mjs',import.meta.url),{workerData:languages[lang].engine});
    async function run(source,input,mainClass='Main',type='run'){
        const result=await new Promise((resolve,reject)=>{
            const timer=setTimeout(()=>reject(Error('Worker timed out')),45000);
            const onMessage=m=>{
                if(m.type==='stage'||m.type==='progress') return;
                clearTimeout(timer);
                worker.off('message',onMessage);
                worker.off('error',onError);
                if(m.type==='fatal')reject(Error(m.message));else resolve(m);
            };
            const onError=e=>{clearTimeout(timer);reject(e);};
            worker.on('message',onMessage);
            worker.once('error',onError);
            worker.postMessage({type,lang,source,input,mainClass});
        });
        console.log(lang,result.title||result.type,result.output?.slice(0,140).trim()||'');
        return result;
    }
    try {
        assert.equal((await run('','','','warmup')).type,'ready');
        for (const [i,[,name,input,source]] of examples[lang].entries()){
            const result=await run(source,input,name);
            assert.match(result.output.trim(),expected[i]);
            assert.equal(result.exitCode,0);
        }
        assert.equal((await run(examples[lang][0][3],'Ada Lovelace')).output.trim(),'Hello, Ada Lovelace!');
        const again=await run(examples[lang][0][3],'Grace');
        assert.equal(again.output.trim(),'Hello, Grace!');
        assert.equal(again.compileMs,0);
        if(lang==='java'){
            const edited=examples.java[0][3].replace('Hello, ','Bye, ');
            assert.equal((await run(edited,'Grace')).output.trim(),'Bye, Grace!');
        }
        const error=await run(broken[lang],'');
        assert.equal(error.kind,'error');
        assert.ok(error.output.length);
        assert.equal((await run(examples[lang][1][3],'30\n12','Sum')).output.trim(),'42');
    } finally {await worker.terminate();}
}
