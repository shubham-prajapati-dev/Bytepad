// Share startup and result handling. The WebAssembly module is cached but
// the interpreter and its virtual filesystem are new on each run.
export function interpreter(load, execute) {
    let ready;
    self.onmessage=async ({data})=>{
        let module;
        try {
            ready ??= load();
            module=await ready;
        } catch(error) {
            self.postMessage({type:'fatal',message:error.message});
            return;
        }
        const start=performance.now();
        let output='', exitCode=0, title='Finished';
        const write=chunk=>{
            const room=131072-output.length;
            output+=chunk.slice(0,room);
            if (chunk.length>room) throw Error('Output exceeded 128 KiB.');
        };
        self.postMessage({type:'stage',stage:'Running'});
        try {
            exitCode=await execute(module,data,write);
            if(exitCode!==0) title=output.includes('SyntaxError')?'Syntax error':'Program exited';
        } catch(error) {
            exitCode=1;
            title=error.name==='SyntaxError'?'Syntax error':'Runtime error';
            if(output && !output.endsWith('\n'))output+='\n';
            output+=error.message || String(error);
        }
        self.postMessage({type:'result',kind:exitCode===0?'success':'error',exitCode,title,output,compileMs:0,runMs:Math.round(performance.now()-start)});
    };
}
