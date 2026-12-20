import {WASI} from '@runno/wasi';
import {interpreter} from './interpreter.js';

async function load() {
    const response=await fetch(new URL('./python.wasm.gz',self.location.href));
    if(!response.ok) throw Error('Python runtime download failed ('+response.status+').');
    const bytes=new Uint8Array(await response.arrayBuffer());
    const data=bytes[0]===31 && bytes[1]===139
        ? new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')))
        : new Response(bytes);
    return WebAssembly.compile(await data.arrayBuffer());
}

async function execute(module,{source,input},write) {
    const now=new Date();
    const encoder=new TextEncoder();
    let pos=0;
    const wasi=new WASI({
        args:['python','-B','main.py'],
        env:{PYTHONUTF8:'1',PYTHONIOENCODING:'utf-8'},
        fs:{'/main.py':{path:'/main.py', mode:'string',content:source,
            timestamps:{access:now,change:now,modification:now}}},
        stdin:size=>{
            if(pos>=input.length)return null;
            const line=input.slice(pos,pos+size);
            const {read}=encoder.encodeInto(line,new Uint8Array(size));
            pos+=read;
            return line.slice(0,read);
        },
        stdout:write,stderr:write
    });
    const instance=await WebAssembly.instantiate(module,wasi.getImportObject());
    return wasi.start({module,instance}).exitCode;
}
interpreter(load,execute);
