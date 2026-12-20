import variant from '@jitl/quickjs-singlefile-mjs-release-sync';
import {newQuickJSWASMModuleFromVariant} from 'quickjs-emscripten-core';
import {interpreter} from './interpreter.js';

// This code runs inside QuickJS. Only text input and output cross the VM boundary.
const setup = String.raw`
(() => {
    const input = globalThis.__input;
    const write = globalThis.__write;
    delete globalThis.__input;
    delete globalThis.__write;
    const lines = input.split(/\r\n|\n|\r/);
    if (lines[lines.length-1] === '') lines.pop();
    let position=0;
    const read = () => lines[position++] ?? null;
    const format = value => {
        if (typeof value === 'bigint') return String(value)+'n';
        if (value instanceof Error) return String(value);
        if (value && typeof value === 'object') {
            try { return JSON.stringify(value); } catch {}
        }
        return String(value);
    };
    const log=(...values)=>write(values.map(format).join(' ')+'\n');
    const stream={write:value=>{write(String(value));return true;}};
    Object.assign(globalThis,{
        stdin:input,readLine:read,readline:read,prompt:read,print:log,
        console:{log,info:log,warn:log,error:log,debug:log,dir:log},
        process:{stdout:stream,stderr:stream},
        require(name) {
            if (name==='fs' || name==='node:fs') return {
                readFileSync(fd) {
                    if (fd===0 || fd==='/dev/stdin') return input;
                    throw Error('Only standard input is available.');
                }
            };
            throw Error('Module '+name+' is unavailable in this QuickJS playground.');
        }
    });
})();
`;

function execute(module,{source,input,name},write) {
    const vm=module.newContext();
    vm.runtime.setMemoryLimit(64*1024*1024);
    vm.runtime.setMaxStackSize(1024*1024);
    function set(key,handle){
        vm.setProp(vm.global,key,handle);
        handle.dispose();
    }
    function unwrap(result) {
        if(!result.error)return result.value;
        const detail=vm.dump(result.error);
        result.error.dispose();
        const message=detail?.message ? (detail.name||'Error')+': '+detail.message : String(detail);
        const err=Error(message+(detail?.stack?'\n'+detail.stack.trimEnd():''));
        err.name=detail?.name||'Error';
        throw err;
    }
    try {
        set('__input',vm.newString(input));
        set('__write',vm.newFunction('write',chunk=>{write(vm.getString(chunk));}));
        unwrap(vm.evalCode(setup,'bytepad.js')).dispose();
        unwrap(vm.evalCode(source,name||'main.js',{type:'global'})).dispose();
        while(vm.runtime.hasPendingJob()) unwrap(vm.runtime.executePendingJobs(32));
        return 0;
    } finally {
        vm.dispose();
    }
}
interpreter(()=>newQuickJSWASMModuleFromVariant(variant),execute);
