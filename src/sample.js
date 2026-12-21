import {runArtifact} from './artifact.js';

let last;
self.onmessage=async ({data:{path,encoded,input}})=>{
    try {
        if(!last || last.path!==path || last.encoded!==encoded) {
            let bytes;
            if(encoded) {
                bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
            } else {
                const response=await fetch(new URL(path,self.location.href),{signal:AbortSignal.timeout(12000)});
                if(!response.ok)throw Error('Example unavailable');
                const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
                bytes=new Uint8Array(await new Response(stream).arrayBuffer());
            }
            last={path,encoded,bytes,wasm:await WebAssembly.compile(bytes),target:'wasm32-wasi',format:'wasi-core-wasm'};
        }
        await runArtifact(last,input,message=>self.postMessage(message));
    } catch {
        self.postMessage({type:'fallback'});
    }
};
