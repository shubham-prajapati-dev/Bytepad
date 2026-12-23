import {languages} from './languages.js';

const starters={
    cpp:`#include <iostream>
#include <string>
using namespace std;

int main() {
    // Read with cin or getline. Print your answer with cout.

    return 0;
}
`,
    py:`import sys

data = sys.stdin.read()
# Parse data and print your answer.
`,
    js:`const data = stdin;
// Parse data and print your answer with console.log().
`,
    java:`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        // Read from input and print your answer with System.out.println().

    }
}
`,
    c:`#include <stdio.h>

int main(void) {
    // Read with scanf or fgets. Print your answer with printf.

    return 0;
}
`
};

export function practiceDraft(q,lang){
    const title=(lang==='py'?'# ':'// ')+q.number+' · '+q.title;
    return {problem:q.id,lang,std:languages[lang].standards[0],name:q.id+'.'+lang,
        source:title+'\n'+starters[lang],input:q.input};
}

// Only compare against the displayed example. Preserve leading spaces in patterns.
export function sampleMatches(q,output){
    const normalize=s=>s.replace(/\r\n?/g,'\n').replace(/[ \t]+$/gm,'').trimEnd();
    return normalize(output)===normalize(q.expected);
}
