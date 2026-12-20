// Worker-side adapter for the pinned javac/TeaVM bundle (see build.mjs).
// The native interface takes a separate init and run message.
const runTeaVM = self.onmessage;
const post = self.postMessage.bind(self);
let initialized = false, next;
self.postMessage = event => {
    if (event.type === 'initialized') {
        initialized = true;
        return compile();
    }
    if (event.type === 'init-error') return post({type:'fatal',message:event.error});
    if (event.type !== 'result') return post(event);
    const {stdout='',stderr='',ok,exitCode,runMs,compileMs,generateMs} = event;
    const failure = event.error || stderr || (ok ? '' : 'Check your class name and public static void main(String[] args) method.');
    post({type:'result', kind:ok?'success':'error', title:ok?'Finished':runMs==null?'Compilation failed':'Runtime error',
        output:stdout + (stdout && failure && !stdout.endsWith('\n')?'\n':'') + failure, exitCode:runMs==null?null:exitCode,
        compileMs:Math.round((compileMs||0)+(generateMs||0)), runMs:Math.round(runMs||0)});
};
function compile(){
    self.postMessage({type:'stage',stage:'Compiling'});
    runTeaVM({data:{cmd:'run',...next}});
}
self.onmessage=({data})=>{
    next={mainClass:data.mainClass, source:data.source, input:data.input};
    if(initialized)compile();
    else runTeaVM({data:{cmd:'init',baseUrl:new URL('./teavm/',self.location.href).href,persistFiles:false}});
};
