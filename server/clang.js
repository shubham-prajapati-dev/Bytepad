import {init,runProgram} from '../src/engine.js';
import {startWorker} from '../src/runtime.js';
import {runArtifact} from '../src/artifact.js';

// Each worker belongs to exactly one answer. Compile once, instantiate per case.
let binary;
const send=event=>self.postMessage(event);
startWorker(()=>init({baseUrl:new URL('./clang/',self.location.href).href}),
    (tools,data)=>binary ? runArtifact(binary,data.input,send) :
        runProgram(tools,data,send,artifact=>{binary=artifact;}));
