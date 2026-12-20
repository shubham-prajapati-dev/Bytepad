import {strict as assert} from 'node:assert';
import {init, runProgram} from './src/engine.js';
import {examples} from './src/examples.js';
const compiler = await init();
async function check(lang, source, input, expected, status=0, std=17) {
    let result;
    await runProgram(compiler, {lang, source, input, std}, message => {result = message});
    console.log(lang+std, result.title, result.compileMs, result.output.slice(0,120));
    assert.equal(result.exitCode ?? null, status);
    assert.match(result.output.trim(), expected);
}
const hello = /^Hello, World!$/, sum = /^42$/, fib = /^0 1 1 2 3 5 8 13 21 34$/;
const expected = {cpp:[hello, sum, /^1 2 3 5 7 8$/, fib, /code = 3\nlearn = 2\nrun = 1/],c:[hello, sum, fib, /7 x 10 = 70/]};
for (const lang of ['cpp','c']) {
    for (const [i, [, , input, source]] of examples[lang].entries()) {
        await check(lang, source, input, expected[lang][i]);
    }
    await check(lang, examples[lang][0][3], 'Ada Lovelace', /^Hello, Ada Lovelace!$/);
}
await check('cpp', 'int main(){broken;}', '', /main.cpp:1.*undeclared/,null);
await check('cpp', '#include <bits/stdc++.h>\nint main(){std::cout << 6 * 7;}', '', sum,0,20);
await check('c', 'int main(){return 5;}', '', /^$/,5);
await check('cpp', 'int main(){return 0;}', '', /^$/,0,23);
compiler.dispose();
console.log('All checks passed.');
