import { build } from 'esbuild';
import {gzipSync} from 'node:zlib';
import {buildJava} from './java-build.mjs';
import {cp, copyFile, readFile, writeFile, readdir, mkdir} from 'node:fs/promises';

await mkdir('dist', {recursive:true});
await cp('public','dist',{recursive:true});
await buildJava();
const python=await readFile('node_modules/@antonz/python-wasi/dist/python.wasm');
await writeFile('dist/python.wasm.gz',gzipSync(python,{level:9}));
const pkg = 'node_modules/@live-codes/clang-wasm/assets/';
await cp(pkg+'bin','dist/clang/bin',{recursive:true});
await copyFile(pkg+'runtime-manifest.v1.json','dist/clang/runtime-manifest.v1.json');
for (const font of ['inter','jetbrains-mono']) {
    await copyFile('node_modules/@fontsource-variable/'+font+'/files/'+font+'-latin-wght-normal.woff2','dist/'+font+'.woff2');
}
const lock = JSON.parse(await readFile('package-lock.json','utf8'));
let notes = 'Bytepad third-party notices\n';
for (const [path, data] of Object.entries(lock.packages)) {
    if (!path || data.dev) continue;
    notes += '\n\n'+path.split('node_modules/').pop()+' '+data.version+' ('+data.license+')\n';
    for (const file of await readdir(path)) {
        if (/^(license|licence|third-party-notices|ofl)(\..+)?$/i.test(file)) {
            notes += '\n'+(await readFile(path+'/'+file,'utf8'))+'\n';
        }
    }
}
await writeFile('dist/notices.txt', notes);
await build({entryPoints:['src/app.js','src/worker.js','src/javascript.js','src/python.js'],platform:'browser',
    // QuickJS conditionally imports the Node module loader in Node tests.
    external:['module'],bundle:true, minify:true, format:'esm', target:'es2022', outdir:'dist', logLevel:'info'});
