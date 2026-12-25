import {Worker} from 'node:worker_threads';
import {join} from 'node:path';
import {languages} from '../src/languages.js';

const normalize=text=>text.trim().replace(/\s+/g,' ');

// Only a fixed engine and one input at a time reach the WebAssembly runtime.
// The answer key stays in this parent. No user code is evaluated by Node.
export async function grade(q,{lang,source},hidden){
    const {engine,standards}=languages[lang];
    const worker=new Worker(join(process.cwd(),'server','runner.mjs'),{
        workerData:engine,env:{},execArgv:[],resourceLimits:{maxOldGenerationSizeMb:384}
    });
    const cases=[q.input,q.expected,...hidden];
    const result={sample:false,passed:0,privateCount:hidden.length/2};
    let index=0,timer;
    function run(){
        worker.postMessage({type:'run',lang,source,mainClass:'Main',std:standards[0],
            name:'main.'+lang,input:cases[index]+'\n'});
    }
    try{
        return await new Promise((resolve,reject)=>{
            const limit=ms=>{
                clearTimeout(timer);
                timer=setTimeout(()=>resolve({...result,issue:'Time limit exceeded'}),ms);
            };
            worker.once('error',reject);
            worker.once('exit',()=>reject(Error('Engine exited')));
            worker.on('message',message=>{
                if(message.type==='fatal')return reject(Error('Failed to load engine'));
                if(message.type==='stage' && message.stage==='Running')limit(3500);
                if(message.type!=='result')return;
                if(message.kind!=='success')return resolve({...result,issue:index?'Private case failed':'Check your program'});
                const pass=normalize(message.output)===normalize(cases[index+1]);
                if(!index)result.sample=pass;
                else if(pass)result.passed++;
                index+=2;
                if(index>=cases.length)return resolve(result);
                limit(10000);
                run();
            });
            limit(25000);
            run();
        });
    }finally{
        clearTimeout(timer);
        await worker.terminate();
    }
}
