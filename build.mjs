import { build } from 'esbuild';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {buildJava} from './java-build.mjs';
import {prepareDeployment} from './deploy-build.mjs';
import {cp, copyFile, readFile, writeFile, readdir, mkdir} from 'node:fs/promises';

await mkdir('dist', {recursive:true});
await cp('public','dist',{recursive:true});
const javaWorker=await buildJava();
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
const deploy=process.argv.includes('--deploy');
const {assets,samples}=deploy ? await prepareDeployment() : {assets:{},samples:{}};
const revision=createHash('sha256').update(JSON.stringify(assets.worker)||'')
    .update(await readFile('src/engine.js')).update(await readFile('package-lock.json')).digest('hex').slice(0,16);
const entries=['home','app','bank','catalog','quiz','account','provider','session','worker','javascript','python','java'];
if(deploy) entries.push('sample');
await Promise.all(entries.map(name=>build({
    ...(name==='java' ? {stdin: {contents:javaWorker,resolveDir:'src',sourcefile:'java.js'}} :
        {entryPoints:['src/'+name+'.js']}),
    define:{BYTEPAD_ASSETS:JSON.stringify(assets[name] || {}),BYTEPAD_SAMPLES:JSON.stringify(samples),
        BYTEPAD_REVISION:JSON.stringify(deploy?revision:'')},
    platform:'browser',
    // Keep one cacheable question bank shared by the homepage and editor.
    plugins:[{name:'question-bank',setup(ctx){
        ctx.onResolve({filter:/^\.\/(bank|catalog|session|provider)\.js$/},({path})=>({path,external:true}));
    }}],
    // QuickJS and TeaVM conditionally import these only in their Node paths.
    external:['module','node:fs/promises'],bundle:true,minify:true,format:'esm',target:'es2022',
    outfile:'dist/'+name+'.js',logLevel:'info'})));

// The judge runs the same WASM engines, reading local assets without a CDN.
const runtime='server/runtime/';
await mkdir(runtime,{recursive:true});
for(const path of ['clang','teavm','python.wasm.gz','quiz-questions.json']) {
    await cp('dist/'+path,runtime+path,{recursive:true});
}
for(const name of ['worker','javascript','python','java']){
    await build({
        ...(name==='java'?{stdin:{contents:javaWorker,resolveDir:'src',sourcefile:'java.js'}}:
            {entryPoints:[name==='worker'?'server/clang.js':'src/'+name+'.js']}),
        define:{BYTEPAD_ASSETS:'{}',BYTEPAD_REVISION:'""'},platform:'browser',
        external:['module','node:fs/promises'],bundle:true,minify:true,format:'esm',target:'es2022',
        outfile:runtime+name+'.js'
    });
}
