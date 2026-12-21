import {runArtifact} from './artifact.js';
import {createToolchain, compilerDiagnostics, CLANG_DRIVER_DEFAULT_ARGS} from '@live-codes/clang-wasm/toolchain';

// libc++ has no GCC umbrella header. Provide the common standard headers for contest programs.
const headers = 'algorithm array bitset cassert cctype cerrno cfloat climits cmath complex cstdint cstdio cstdlib cstring ctime deque exception fstream functional iomanip ios iostream iterator limits list map memory numeric queue random regex set sstream stack stdexcept string tuple type_traits unordered_map unordered_set utility valarray vector'.split(' ');
export async function init(options) {
    const tools = await createToolchain(options);
    tools.addFile('bytepad/bits/stdc++.h', '#pragma once\n' +
        headers.map(name => '#include <' + name + '>').join('\n') +
        '\n#if __cplusplus >= 201703L\n#include <optional>\n#include <variant>\n#include <string_view>\n#endif\n');
    // The linker includes multi-megabyte debug sections even at -O0.
    // Strip them only for final executables, leaving diagnostics intact.
    const run = tools.runtime.run.bind(tools.runtime);
    tools.runtime.run = (module, out, ...args) => {
        if (args[0] === 'wasm-ld') args.push('--strip-all');
        return run(module, out, ...args);
    };
    return tools;
}

export function compile(tools, {source,lang,std}) {
    return tools.runtime.compileArtifact(source, {
        language: lang === 'cpp' ? 'CPP' : 'C',
        fileName: lang === 'cpp' ? 'main.cpp' : 'main.c',
        compileArgs: [...CLANG_DRIVER_DEFAULT_ARGS, '-std=gnu' + (lang === 'cpp' ? '++' : '') + std, '-Ibytepad', '-O0']
    });
}

export function runProgram(tools, draft, send, onBuild) {
    return tools.lock(async () => {
        send({type:'stage', stage:'Compiling'});
        const started = performance.now();
        const {result, raw, error} = await tools.captureCompilerOutput(() => compile(tools,draft));
        const compileMs = Math.round(performance.now() - started);
        const diagnostics = compilerDiagnostics(raw).join('\n').replaceAll(/\b[^\s:]*\/(main\.c(?:pp)?):/g, '$1:');
        if (error) {
            send({type:'result', kind:'error', title:'Compilation failed', output:diagnostics || error.message, compileMs});
            return;
        }
        if(!diagnostics && result.bytes.length<=1024*1024)onBuild?.(result);
        return runArtifact(result, draft.input, send, compileMs, diagnostics);
    });
}
