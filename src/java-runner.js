// Worker-side adapter for the pinned javac/TeaVM bundle (see build.mjs).
// The native interface takes a separate init and run message.
import {startWorker} from './runtime.js';
const runTeaVM = self.onmessage;
const post = self.postMessage.bind(self);
let lastBuild, initialized, initFailed;
self.postMessage = event => {
    if (event.type === 'initialized') return initialized();
    if (event.type === 'init-error') return initFailed(Error(event.error));
    if (event.type !== 'result') return post(event);
    const {stdout='',stderr='',ok,exitCode,runMs,compileMs,generateMs} = event;
    const failure = event.error || stderr || (ok ? '' : 'Check your class name and public static void main(String[] args) method.');
    post({type:'result', kind:ok?'success':'error', title:ok?'Finished':runMs==null?'Compilation failed':'Runtime error',
        output:stdout + (stdout && failure && !stdout.endsWith('\n')?'\n':'') + failure, exitCode:runMs==null?null:exitCode,
        compileMs:Math.round((compileMs||0)+(generateMs||0)), runMs:Math.round(runMs||0)});
};
function load(){
    return new Promise((resolve,reject)=>{
        initialized=resolve;
        initFailed=reject;
        runTeaVM({data:{cmd:'init',baseUrl:new URL('./teavm/',self.location.href).href,persistFiles:false}});
    });
}
startWorker(load,(_, {mainClass,source,input})=>{
    self.postMessage({type:'stage',stage:'Compiling'});
    return runTeaVM({data:{cmd:'run',mainClass,source,input}});
});
