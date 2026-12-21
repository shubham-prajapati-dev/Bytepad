import {readFile, cp} from 'node:fs/promises';

// The upstream worker assumes Main.java and buffers output without a size cap.
// Keep these small, checked adaptations next to the locked vendor version.
export async function buildJava(){
    const root='node_modules/@live-codes/java-wasm/dist/';
    await cp(root+'teavm','dist/teavm',{recursive:true});
    let js=await readFile(root+'worker-java.js','utf8');
    const replace=(a,b)=>{
        if(js.split(a).length!==2)throw Error('Java runtime changed. Review integration: '+a);
        js=js.replace(a,()=>b);
    };
    replace('o.addSourceFile("Main.java",t)','o.addSourceFile(e.replaceAll(".","/")+".java",t)');
    // Save only the last successful binary. mt() creates a fresh VM for every input.
    replace('let o=z,c=performance.now();o.clearSourceFiles()',
        'if(lastBuild?.source===t && lastBuild.mainClass===e)return playJava(lastBuild.bytes,r,s,0,0);'+
        'let o=z,c=performance.now();o.clearSourceFiles()');
    const run='let{stdout:x,stderr:k,runMs:b,error:v}=await mt(g,r,s);';
    replace(run,'lastBuild={source:t,mainClass:e,bytes:Uint8Array.from(g)};'+
        'return playJava(lastBuild.bytes,r,s,p,w)}async function playJava(g,r,s,p,w){'+run);
    replace('await it(),globalThis.__teavmWindowsPaths','self.postMessage({type:"stage",stage:"Running"}),await it(),N.clear(),le.clear(),globalThis.__teavmWindowsPaths');
    for(const name of ['c','i']){
        const action=name+'+=String.fromCharCode(T&65535)';
        replace(action,'if(c.length+i.length>=131072)throw Error("Output exceeded 128 KiB.");'+action);
    }
    // File opens are limited to the in-memory filesystem.
    replace('fetch(p).then(w=>w.ok?', 'Promise.reject(Error("File unavailable")).then(w=>w.ok?');
    const note='//! Adapted by Bytepad from @live-codes/java-wasm 0.1.0. Apache-2.0. See notices.txt and java-build.mjs.\n';
    return note+js+'\n'+await readFile('src/java-runner.js','utf8');
}
