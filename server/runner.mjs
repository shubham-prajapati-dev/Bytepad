import {readFile} from 'node:fs/promises';
import {parentPort,workerData} from 'node:worker_threads';

const base=new URL('./runtime/',import.meta.url);
globalThis.self=globalThis;
const origin='https://runtime.invalid/';
self.location=new URL(workerData+'.js',origin);
self.postMessage=data=>parentPort.postMessage(data);
self.fetch=async value=>{
    const asset=new URL(value,origin);
    if(!asset.href.startsWith(origin))throw Error('Unexpected origin');
    const url=new URL(asset.pathname.slice(1),base);
    if(!url.href.startsWith(base.href))throw Error('Unexpected runtime asset');
    const type=url.href.endsWith('.wasm')?'application/wasm':'application/octet-stream';
    return new Response(await readFile(url),{headers:{'Content-Type':type}});
};
if(workerData==='java')globalThis.process=undefined;
await import(new URL(workerData+'.js',base).href);
parentPort.on('message',data=>self.onmessage({data}));
