import {createToolchain, compilerDiagnostics, CLANG_DRIVER_DEFAULT_ARGS} from '@live-codes/clang-wasm/toolchain';

// libc++ has no GCC umbrella header. Provide the common standard headers for contest programs.
const headers = 'algorithm array bitset cassert cctype cerrno cfloat climits cmath complex cstdint cstdio cstdlib cstring ctime deque exception fstream functional iomanip ios iostream iterator limits list map memory numeric queue random regex set sstream stack stdexcept string tuple type_traits unordered_map unordered_set utility valarray vector'.split(' ');
export async function init(options) {
    const tools = await createToolchain(options);
    tools.addFile('bytepad/bits/stdc++.h', '#pragma once\n' +
        headers.map(name => '#include <' + name + '>').join('\n') +
        '\n#if __cplusplus >= 201703L\n#include <optional>\n#include <variant>\n#include <string_view>\n#endif\n');
    return tools;
}

export function runProgram(tools, {source, input, lang, std}, send) {
    return tools.lock(async () => {
        send({type:'stage', stage:'Compiling'});
        const started = performance.now();
        const {result, raw, error} = await tools.captureCompilerOutput(() =>
            tools.runtime.compileArtifact(source, {
                language: lang === 'cpp' ? 'CPP' : 'C',
                fileName: lang === 'cpp' ? 'main.cpp' : 'main.c',
                compileArgs: [...CLANG_DRIVER_DEFAULT_ARGS, '-std=gnu' + (lang === 'cpp' ? '++' : '') + std, '-Ibytepad', '-O0']
            })
        );
        const compileMs = Math.round(performance.now() - started);
        const diagnostics = compilerDiagnostics(raw).join('\n').replaceAll(/\b[^\s:]*\/(main\.c(?:pp)?):/g, '$1:');
        if (error) {
            send({type:'result', kind:'error', title:'Compilation failed', output:diagnostics || error.message, compileMs});
            return;
        }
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
            const {exitCode} = await tools.execute(result, {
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
    });
}
