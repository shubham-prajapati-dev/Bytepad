import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {init,compile} from './src/engine.js';
import {examples} from './src/examples.js';
import {languages} from './src/languages.js';

async function store(bytes) {
    const digest = createHash('sha256').update(bytes).digest('hex').slice(0,32);
    const path = 'assets/'+digest+'.bin';
    await writeFile('dist/'+path,bytes);
    return path;
}

export async function prepareDeployment() {
    await mkdir('dist/assets',{recursive:true});
    const assets = {};
    const files = {
        worker:['clang/runtime-manifest.v1.json','clang/bin/memfs.wasm.gz','clang/bin/sysroot.tar.gz',
            'clang/bin/clang.wasm.gz','clang/bin/lld.wasm.gz'],
        python:['python.wasm.gz'],
        java:['teavm/compiler.wasm','teavm/compile-classlib-teavm.bin','teavm/runtime-classlib-teavm.bin']
    };
    // Short transfers can be cached and retried independently on unreliable connections.
    const size = 1024*1024;
    for(const [engine,paths] of Object.entries(files)) {
        const manifest = assets[engine] = {};
        for(const path of paths) {
            let bytes = await readFile('dist/'+path);
            const compressed = engine==='java';
            if (compressed) bytes = gzipSync(bytes,{level:9});
            const parts = [];
            for(let i=0; i<bytes.length; i+=size) {
                const part = bytes.subarray(i,i+size);
                parts.push([await store(part),part.length]);
            }
            manifest[path] = {parts,compressed};
        }
    }

    // Ship executable WASM, never canned output. Only the bundled sources are built here.
    const samples = {};
    const tools = await init();
    try {
        for(const lang of ['cpp','c']) {
            const std = languages[lang].standards[0];
            samples[lang] = [];
            for(const [,,,source] of examples[lang]) {
                const result = await compile(tools,{source,lang,std});
                samples[lang].push(await store(gzipSync(result.bytes,{level:9})));
            }
        }
    } finally {
        tools.dispose();
    }
    return {assets,samples};
}
