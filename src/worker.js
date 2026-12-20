import {init, runProgram} from './engine.js';
let ready;
const send = message => self.postMessage(message);

self.onmessage = async ({data}) => {
    try {
        ready ??= init({
            baseUrl: new URL('./clang/', self.location.href).href,
            onProgress: value => send({type:'progress', percent: Math.round(value*100)})
        });
        const tools = await ready;
        await runProgram(tools, data, send);
    } catch (error) {
        send({type:'fatal', message:error.message});
    }
};
