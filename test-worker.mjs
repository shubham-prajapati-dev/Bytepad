// Run the actual production worker bundles against local assets in Node tests.
import {readFile} from 'node:fs/promises';
import {parentPort, workerData} from 'node:worker_threads';
const base = new URL('./dist/', import.meta.url);
globalThis.self = globalThis;
self.location = new URL(workerData+'.js',base);
self.postMessage = data => parentPort.postMessage(data);
self.fetch = async value => {
    const url = new URL(value,base);
    if (!url.href.startsWith(base.href)) throw Error('Unexpected asset URL');
    return new Response(await readFile(url), {headers:{'Content-Type':url.href.endsWith('.wasm')?'application/wasm':'application/octet-stream'}});
};
// Exercise TeaVM's browser loader rather than its Node filesystem backend.
if(workerData==='java')globalThis.process=undefined;
await import(self.location.href);
parentPort.on('message',data=>self.onmessage({data}));
