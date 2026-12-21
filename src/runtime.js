// The deployment build supplies only this worker's content-addressed assets.
// Local builds use the upstream loaders directly.
async function getPart([path,size]) {
    for(let attempt=0; ; attempt++) {
        try {
            const response=await fetch(new URL(path,self.location.href),{
                signal:AbortSignal.timeout(30000),cache:attempt?'reload':'default'
            });
            if(!response.ok)throw Error('Download failed ('+response.status+').');
            const bytes=await response.arrayBuffer();
            if(bytes.byteLength!==size)throw Error('Incomplete runtime download.');
            return bytes;
        } catch(error) {
            if(attempt===2)throw error;
            await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)));
        }
    }
}

async function prepare(load) {
    const files=Object.entries(BYTEPAD_ASSETS);
    if(!files.length)return load();
    const queue=[], responses=new Map();
    let received=0, total=0;
    for(const [path,{parts,compressed}] of files) {
        const buffers=[];
        const url=new URL(path,self.location.href).href;
        for(const [i,part] of parts.entries()) {
            total+=part[1];
            queue.push(async ()=>{
                buffers[i]=await getPart(part);
                received+=part[1];
                self.postMessage({type:'progress',received,total});
            });
        }
        responses.set(url,()=>{
            let stream=new Blob(buffers).stream();
            if(compressed)stream=stream.pipeThrough(new DecompressionStream('gzip'));
            const type=path.endsWith('.wasm')?'application/wasm':'application/octet-stream';
            return new Response(stream,{headers:{'Content-Type':type}});
        });
    }
    async function download() {
        while(queue.length)await queue.shift()();
    }
    await Promise.all(Array.from({length:5},download));

    // These third-party loaders use global fetch. Limit the adapter to exact
    // bundled URLs in this dedicated worker, and restore fetch before any run.
    const original=self.fetch;
    self.fetch=async (input,options)=>{
        const url=new URL(input.url ?? input,self.location.href).href;
        const response=responses.get(url);
        return response ? response() : original.call(self,input,options);
    };
    try {
        return await load();
    } finally {
        self.fetch=original;
    }
}

export function startWorker(load,run) {
    let ready;
    self.onmessage=async ({data})=>{
        try {
            ready ??= prepare(load);
            const engine=await ready;
            if(data.type==='warmup')self.postMessage({type:'ready'});
            else await run(engine,data);
        } catch(error) {
            self.postMessage({type:'fatal',message:error.message});
        }
    };
}
