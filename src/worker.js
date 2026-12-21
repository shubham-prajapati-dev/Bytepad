import {init, runProgram} from './engine.js';
import {startWorker} from './runtime.js';

startWorker(async ()=>{
    const tools=await init({baseUrl:new URL('./clang/',self.location.href).href});
    // Include the linker in startup, so a download never consumes compile time.
    await tools.runtime.getModule(tools.runtime.assetUrls.lld);
    return tools;
},(tools,data)=>runProgram(tools,data,message=>self.postMessage(message),artifact=>{
    if(BYTEPAD_REVISION && !/__(DATE|TIME|TIMESTAMP)__/.test(data.source))
        self.postMessage({type:'built',bytes:artifact.bytes});
}));
