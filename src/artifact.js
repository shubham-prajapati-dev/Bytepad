import {executeBrowserClangArtifact} from '@wasm-idle/llvm-core/clang';

export async function runArtifact(result, input, send, compileMs=0, diagnostics='') {
    send({type:'stage', stage:'Running'});
    let stdin = input || null;
    let output = '', limit = 128 * 1024;
    const write = chunk => {
        output += chunk;
        if (output.length > limit) {
            output = output.slice(0,limit);
            throw Error('Output exceeded 128 KiB.');
        }
    };
    const start = performance.now();
    try {
        const {exitCode} = await executeBrowserClangArtifact(result, {
            args: [], stdin: () => {const data = stdin; stdin = null; return data;},
            stdout: write, stderr: write
        });
        const runMs = Math.round(performance.now() - start);
        send({type:'result', kind:exitCode === 0 ? 'success' : 'error',
            title:exitCode === 0 ? 'Finished' : 'Program exited', exitCode,
            output:output.replace(/\x1b\[[0-9;]*[A-Za-z]/g, ''), diagnostics, compileMs, runMs});
    } catch (err) {
        send({type:'result', kind:'error', title:'Runtime error', output:output + (output?'\n':'') + err.message, compileMs});
    }
}
