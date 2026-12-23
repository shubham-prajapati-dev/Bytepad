var c={cpp:{label:"C++",standards:[17,20,23,14,11],engine:"worker",runtime:"Clang 22",size:"29 MB"},py:{label:"Python",standards:["3.12"],engine:"python",runtime:"CPython 3.12",size:"12 MB"},js:{label:"JavaScript",standards:["quickjs"],engine:"javascript",runtime:"QuickJS",size:"1 MB"},java:{label:"Java",standards:["teavm"],engine:"java",runtime:"javac + TeaVM",size:"8 MB"},c:{label:"C",standards:[17,23,11],engine:"worker",runtime:"Clang 22",size:"29 MB"}};function he(e){return e&&Object.hasOwn(c,e.lang)&&c[e.lang].standards.includes(e.std)&&typeof e.input=="string"&&typeof e.source=="string"&&typeof e.name=="string"&&/^[\w-]{1,48}\.[a-z]+$/.test(e.name)&&e.name.endsWith("."+e.lang)}var S={cpp:[["Hello, World!","main","",`#include <iostream>
#include <string>
using namespace std;

int main() {
    // Enter your name in the input panel
    string name;
    getline(cin, name);

    if (name.empty()) {
        name = "World";
    }

    cout << "Hello, " << name << "!" << endl;
    return 0;
}
`],["Sum of two numbers","sum","12 30",`#include <iostream>
using namespace std;

int main() {
    int a, b;
    if (cin >> a >> b) {
        cout << a + b << endl;
    } else {
        cerr << "Enter two integers." << endl;
        return 1;
    }
    return 0;
}
`],["Sort a list","sort","8 3 5 1 7 2",`#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> values;
    int value;
    while (cin >> value) {
        values.push_back(value);
    }

    sort(values.begin(), values.end());
    for (int number : values) {
        cout << number << " ";
    }
    cout << endl;
    return 0;
}
`],["Fibonacci sequence","fibonacci","10",`#include <iostream>
using namespace std;

int main() {
    int count;
    if (!(cin >> count) || count < 1 || count > 90) {
        cerr << "Enter a count from 1 to 90." << endl;
        return 1;
    }
    long long a = 0, b = 1;
    for (int i = 0; i < count; ++i) {
        cout << a << " ";
        long long next = a + b;
        a = b;
        b = next;
    }
    cout << endl;
    return 0;
}
`],["Count words","words","code run learn code learn code",`#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    map<string, int> counts;
    string word;
    while (cin >> word) {
        ++counts[word];
    }
    for (const auto& item : counts) {
        cout << item.first << " = " << item.second << endl;
    }
    return 0;
}
`]],c:[["Hello, World!","main","",`#include <stdio.h>
#include <string.h>

int main(void) {
    // Enter your name in the input panel
    char name[100] = "";
    if (fgets(name, sizeof(name), stdin)) {
        name[strcspn(name, "\\r\\n")] = 0;
    }

    printf("Hello, %s!\\n", name[0] ? name : "World");
    return 0;
}
`],["Sum of two numbers","sum","12 30",`#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d%d", &a, &b) != 2) {
        fprintf(stderr, "Enter two integers.\\n");
        return 1;
    }
    printf("%d\\n", a + b);
    return 0;
}
`],["Fibonacci sequence","fibonacci","10",`#include <stdio.h>

int main(void) {
    int count;
    if (scanf("%d", &count) != 1 || count < 1 || count > 90) {
        fprintf(stderr, "Enter a count from 1 to 90.\\n");
        return 1;
    }
    long long a = 0, b = 1;
    for (int i = 0; i < count; ++i) {
        printf("%lld ", a);
        long long next = a + b;
        a = b;
        b = next;
    }
    puts("");
    return 0;
}
`],["Multiplication table","table","7",`#include <stdio.h>

int main(void) {
    int value;
    if (scanf("%d", &value) != 1) return 1;

    for (int i = 1; i <= 10; ++i) {
        printf("%d x %d = %d\\n", value, i, value * i);
    }
    return 0;
}
`]]};S.py=[["Hello, World!","main","",`# Enter your name in the input panel
import sys

name = sys.stdin.readline().strip() or "World"
print(f"Hello, {name}!")
`],["Sum of two numbers","sum","12 30",`import sys

a, b = map(int, sys.stdin.read().split())
print(a + b)
`],["Sort a list","sort","8 3 5 1 7 2",`numbers = list(map(int, input().split()))
numbers.sort()
print(*numbers)
`],["Fibonacci sequence","fibonacci","10",`count = int(input())
a, b = 0, 1

for i in range(count):
    print(a, end=" ")
    a, b = b, a + b
`],["Count words","words","code run learn code learn code",`from collections import Counter

counts = Counter(input().split())
for word in sorted(counts):
    print(f"{word} = {counts[word]}")
`]];S.js=[["Hello, World!","main","",`// readLine() reads one line from the input panel
const name = readLine()?.trim() || "World";
console.log("Hello, " + name + "!");
`],["Sum of two numbers","sum","12 30",`// stdin contains the entire input as a string
const [a, b] = stdin.trim().split(/\\s+/).map(Number);
console.log(a + b);
`],["Sort a list","sort","8 3 5 1 7 2",`const numbers = stdin.trim().split(/\\s+/).map(Number);
numbers.sort((a, b) => a - b);
console.log(numbers.join(" "));
`],["Fibonacci sequence","fibonacci","10",`const count = Number(readLine());
let a = 0, b = 1;
const values = [];

for (let i = 0; i < count; i++) {
    values.push(a);
    [a, b] = [b, a + b];
}
console.log(values.join(" "));
`],["Count words","words","code run learn code learn code",`const counts = new Map();
for (const word of stdin.trim().split(/\\s+/)) {
    counts.set(word, (counts.get(word) || 0) + 1);
}
for (const word of [...counts.keys()].sort()) {
    console.log(word, "=", counts.get(word));
}
`]];S.java=[["Hello, World!","Main","",`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // Enter your name in the input panel
        Scanner input = new Scanner(System.in);
        String name = input.hasNextLine() ? input.nextLine() : "";
        if (name.isEmpty()) {
            name = "World";
        }
        System.out.println("Hello, " + name + "!");
    }
}
`],["Sum of two numbers","Sum","12 30",`import java.util.Scanner;

public class Sum {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int a = input.nextInt();
        int b = input.nextInt();
        System.out.println(a + b);
    }
}
`],["Sort a list","Sort","8 3 5 1 7 2",`import java.util.*;

public class Sort {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        List<Integer> values = new ArrayList<>();
        while (input.hasNextInt()) {
            values.add(input.nextInt());
        }
        Collections.sort(values);
        for (int value : values) {
            System.out.print(value + " ");
        }
        System.out.println();
    }
}
`],["Fibonacci sequence","Fibonacci","10",`import java.util.Scanner;

public class Fibonacci {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int count = input.nextInt();
        long a = 0, b = 1;

        for (int i = 0; i < count; i++) {
            System.out.print(a + " ");
            long next = a + b;
            a = b;
            b = next;
        }
        System.out.println();
    }
}
`]];var Ce={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};var ge=([e,r,o])=>{let l=document.createElementNS("http://www.w3.org/2000/svg",e);return Object.keys(r).forEach(m=>{l.setAttribute(m,String(r[m]))}),o?.length&&o.forEach(m=>{let f=ge(m);l.appendChild(f)}),l},C=(e,r={})=>{let l={...Ce,...r};return ge(["svg",l,e])};var U=[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]];var w=[["path",{d:"M7 7h10v10"}],["path",{d:"M7 17 17 7"}]];var k=[["path",{d:"M12 7v14"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]];var O=[["path",{d:"M20 6 9 17l-5-5"}]];var M=[["path",{d:"m6 9 6 6 6-6"}]];var E=[["path",{d:"m18 15-6-6-6 6"}]];var B=[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]];var L=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m9 12 2 2 4-4"}]];var F=[["circle",{cx:"12",cy:"12",r:"10"}],["rect",{x:"9",y:"9",width:"6",height:"6",rx:"1"}]];var I=[["path",{d:"m17 15-5.5 5.5L9 18"}],["path",{d:"M5 17.743A7 7 0 1 1 15.71 10h1.79a4.5 4.5 0 0 1 1.5 8.742"}]];var G=[["path",{d:"m2 2 20 20"}],["path",{d:"M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"}],["path",{d:"M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"}]];var g=[["path",{d:"m18 16 4-4-4-4"}],["path",{d:"m6 8-4 4 4 4"}],["path",{d:"m14.5 4-5 16"}]];var V=[["path",{d:"M10 2v2"}],["path",{d:"M14 2v2"}],["path",{d:"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"}],["path",{d:"M6 2v2"}]];var W=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];var z=[["path",{d:"M12 15V3"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{d:"m7 10 5 5 5-5"}]];var D=[["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"19",cy:"12",r:"1"}],["circle",{cx:"5",cy:"12",r:"1"}]];var X=[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m5 12-3 3 3 3"}],["path",{d:"m9 18 3-3-3-3"}]];var N=[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"}]];var j=[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]];var K=[["path",{d:"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"}],["path",{d:"M9 18c-4.51 2-5-2-7-2"}]];var Z=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}],["path",{d:"M12 7v5l4 2"}]];var J=[["path",{d:"M10 8h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M14 8h.01"}],["path",{d:"M16 12h.01"}],["path",{d:"M18 8h.01"}],["path",{d:"M6 8h.01"}],["path",{d:"M7 16h10"}],["path",{d:"M8 12h.01"}],["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}]];var Q=[["path",{d:"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"}],["path",{d:"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"}]];var $=[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]];var Y=[["path",{d:"M8 3v3a2 2 0 0 1-2 2H3"}],["path",{d:"M21 8h-3a2 2 0 0 1-2-2V3"}],["path",{d:"M3 16h3a2 2 0 0 1 2 2v3"}],["path",{d:"M16 21v-3a2 2 0 0 1 2-2h3"}]];var P=[["path",{d:"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"}]];var _=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];var ee=[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]];var ae=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]];var te=[["path",{d:"m13.5 8.5-5 5"}],["path",{d:"m8.5 8.5 5 5"}],["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]];var re=[["path",{d:"m21 21-4.34-4.34"}],["circle",{cx:"11",cy:"11",r:"8"}]];var oe=[["path",{d:"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{cx:"12",cy:"12",r:"3"}]];var fe=[["circle",{cx:"18",cy:"5",r:"3"}],["circle",{cx:"6",cy:"12",r:"3"}],["circle",{cx:"18",cy:"19",r:"3"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49"}]];var q=[["path",{d:"m7 11 2-2-2-2"}],["path",{d:"M11 13h4"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}]];var le=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]];var b=[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"m17.66 17.66 1.41 1.41"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.34 17.66-1.41 1.41"}],["path",{d:"m19.07 4.93-1.41 1.41"}]];var se=[["path",{d:"M10 11v6"}],["path",{d:"M14 11v6"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{d:"M3 6h18"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]];var A=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];var qe={BookOpen:k,ChevronDown:M,ChevronUp:E,History:Z,Sun:b,Settings:oe,Share2:fe,Ellipsis:D,Play:_,Plus:ee,RotateCcw:ae,Copy:W,Download:z,Maximize:$,Minimize:Y,CloudCheck:I,Keyboard:J,Trash2:se,SquareTerminal:q,X:A,Moon:P,Check:O,CloudOff:G,Square:le,CircleCheck:L,CircleAlert:B,CircleStop:F,FileCode2:X,Link:Q,CodeXml:g};function Re(e){return C(qe[e],{class:"lucide-"+e.replace(/([a-z])([A-Z])/g,"$1-$2").toLowerCase(),"aria-hidden":"true"})}function Se(e){if(e==="java")return C(V,{class:"lang-logo java-logo","aria-hidden":"true"});let r=document.createElementNS("http://www.w3.org/2000/svg","svg");if(r.setAttribute("class","lang-logo"),r.setAttribute("aria-hidden","true"),r.setAttribute("viewBox","0 0 28 31"),e==="js")return r.innerHTML='<rect x="1" y="2" width="26" height="26" rx="3" fill="#f6d54c"/><text x="5" y="24" font-size="15" font-weight="800" font-family="Inter,sans-serif" fill="#201d13">JS</text>',r;if(e==="py"){let o="M14 2C7 2 7 4 7 7v2h8v1H5C1 10 0 13 0 17c0 4 2 6 5 6h1v-3c0-4 2-6 6-6h5c3 0 5-1 5-4V7c0-4-2-5-8-5ZM11 5a1.3 1.3 0 1 1-.01 0Z";return r.innerHTML='<path fill-rule="evenodd" fill="#66b1f1" d="'+o+'"/><path fill-rule="evenodd" fill="#ffd55a" transform="rotate(180 14 15)" d="'+o+'"/>',r}return r.innerHTML='<path fill="#75b7fc" d="M12 1q2-1 4 0l11 6q1 1 1 3v12q0 1-2 2L15 30q-1 1-3 0L1 24q-1-1-1-3V9q0-1 1-2Z"/><path fill="#2874c5" d="M1 24 27 8l1 2v12l-2 2-11 6h-3Z"/><path fill="#184a96" d="M14 15.5 27.6 8l.4 1v13l-1 1Z"/><path fill="none" stroke="#f7faff" stroke-width="4.5" d="M18.8 11.5a7.4 7.4 0 1 0 0 8"/>'+(e==="cpp"?'<path fill="none" stroke="#fff" stroke-width="1.3" d="M17 15.5h4m-2-2v4m3-2h4m-2-2v4"/>':""),r}document.querySelectorAll("[data-i]").forEach(e=>e.replaceWith(Re(e.dataset.i)));var u=e=>document.querySelector(e),Te={search:re,down:M,arrow:U,external:w,code:g,book:k,folder:j,github:K,close:A},v=e=>C(e,{"aria-hidden":"true",width:20,height:20,"stroke-width":1.8});for(let e of document.querySelectorAll("[data-icon]"))e.replaceWith(v(Te[e.dataset.icon]));var s=(e,r,o)=>{let l=document.createElement(e);return r&&(l.className=r),o&&(l.textContent=o),l};function de(e){if(e==="java"){let r=s("img","lang-logo");return r.alt="",r.src="./java.svg",r}return Se(e)}function pe(e,r){let o=s("a",r);return o.href="./editor.html?"+new URLSearchParams(e),o}function me(){try{return JSON.parse(localStorage.getItem("bytepad.v1"))||{}}catch{return{}}}function we(e){document.documentElement.classList.toggle("light",e);let r=u("#theme");r.replaceChildren(v(e?P:b)),r.title=e?"Use dark theme":"Use light theme",r.setAttribute("aria-label",r.title)}u("#theme").onclick=()=>{let e=!document.documentElement.classList.contains("light");we(e);let r=me();r.prefs={...r.prefs,light:e};try{localStorage.setItem("bytepad.v1",JSON.stringify(r))}catch{}};var ke=["cpp","py","js","java","c"],Me=ke.map(e=>({lang:e,title:c[e].label,params:{lang:e}})),Pe=ke.flatMap(e=>S[e].map(([r,o])=>({lang:e,title:r,params:{lang:e,example:o}}))),x=u("#languages");for(let{lang:e,title:r,params:o}of Me){let l=pe(o);l.append(de(e),r),u("#language-menu").append(l)}document.addEventListener("click",e=>{(!x.contains(e.target)||e.target.closest("a"))&&(x.open=!1)});x.addEventListener("focusout",e=>{x.contains(e.relatedTarget)||(x.open=!1)});for(let[e,r,o]of[["py","main","byte"],["cpp","sum","calculator"],["js","fibonacci","steps"]]){let{title:l,params:m}=Pe.find(n=>n.lang===e&&n.params.example===r),f=pe(m,"pick "+o),h=s("span","label");h.append(de(e),c[e].label);let d=s("img","art");d.src="./"+o+".svg",d.alt="",f.append(h,s("h3","",l),d,v(w)),u(".picks").append(f)}var p=u("#query"),y=u("#results"),ne=[...document.querySelectorAll("[data-view]")],be=matchMedia("(max-width: 389px)");function Ae(){p.placeholder=be.matches?"Search Bytepad\u2026":"Search languages, examples, or files\u2026"}be.addEventListener("change",Ae);Ae();var ue="languages";function ye(e){ue=e,p.value="",R()}function R(){let e=p.value.trim().toLowerCase(),r=me(),o=(Array.isArray(r.files)?r.files:[]).filter(he).map(f=>({lang:f.lang,title:f.name,params:{file:f.name}})),l={languages:Me,examples:Pe,files:o},m=0;y.replaceChildren(),u("#search kbd").hidden=!!p.value,u("#clear").hidden=!p.value;for(let f of ne)f.setAttribute("aria-pressed",String(!e&&ue===f.dataset.view));for(let[f,h]of Object.entries(l)){if(!e&&ue!==f)continue;let d=s("div","grid "+f);for(let{lang:n,title:T,params:Be}of h){let ie=c[n].label,Le=[T.toLowerCase(),ie.toLowerCase(),n,c[n].runtime.toLowerCase()],Fe=i=>i==="c"||i==="java"?n===i:Le.some(De=>De.includes(i));if(e&&!e.split(/\s+/).every(Fe))continue;let H=pe(Be,"card"),ce=de(n);if(f==="languages")H.append(s("span","",T),ce);else{let i=s("div");i.append(s("strong","",T),s("small","",ie)),H.append(ce,i,v(w))}d.append(H),m++}d.childElementCount&&(e&&y.append(s("h2","group-title",{languages:"Languages",examples:"Examples",files:"My files"}[f])),y.append(d))}if(!m){let f=s("div","blank"),h=e?"No results for \u201C"+p.value.trim()+"\u201D":"No files saved in this browser yet.";if(f.append(v(e?te:N),s("span","",h)),e){let d=s("button","","Clear search");d.onclick=ve,f.append(d)}else{let d=s("a","","Start coding");d.href="./editor.html",f.append(d)}y.append(f)}u("#status").textContent=m+(m===1?" result":" results")}function ve(){p.value="",R(),p.focus()}for(let e of ne)e.onclick=()=>ye(e.dataset.view);u("#all").onclick=()=>{ye("examples"),u(".switch").scrollIntoView({block:"start"}),ne[1].focus({preventScroll:!0})};u("#clear").onclick=ve;p.oninput=R;u("#search").onsubmit=e=>{e.preventDefault(),y.querySelector("a")?.click()};document.addEventListener("keydown",e=>{e.key==="Escape"&&x.open?(x.open=!1,x.querySelector("summary").focus()):e.key==="/"&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&document.activeElement!==p&&(e.preventDefault(),p.focus(),p.select())});function xe(){we(!!me().prefs?.light),R()}window.addEventListener("pageshow",xe);window.addEventListener("storage",e=>{e.key==="bytepad.v1"&&xe()});xe();
/*! Bundled license information:

lucide/dist/esm/defaultAttributes.js:
lucide/dist/esm/createElement.js:
lucide/dist/esm/icons/arrow-right.js:
lucide/dist/esm/icons/arrow-up-right.js:
lucide/dist/esm/icons/book-open.js:
lucide/dist/esm/icons/check.js:
lucide/dist/esm/icons/chevron-down.js:
lucide/dist/esm/icons/chevron-up.js:
lucide/dist/esm/icons/circle-alert.js:
lucide/dist/esm/icons/circle-check.js:
lucide/dist/esm/icons/circle-stop.js:
lucide/dist/esm/icons/cloud-check.js:
lucide/dist/esm/icons/cloud-off.js:
lucide/dist/esm/icons/code-xml.js:
lucide/dist/esm/icons/coffee.js:
lucide/dist/esm/icons/copy.js:
lucide/dist/esm/icons/download.js:
lucide/dist/esm/icons/ellipsis.js:
lucide/dist/esm/icons/file-code-2.js:
lucide/dist/esm/icons/folder-open.js:
lucide/dist/esm/icons/folder.js:
lucide/dist/esm/icons/github.js:
lucide/dist/esm/icons/history.js:
lucide/dist/esm/icons/keyboard.js:
lucide/dist/esm/icons/link.js:
lucide/dist/esm/icons/maximize.js:
lucide/dist/esm/icons/minimize.js:
lucide/dist/esm/icons/moon.js:
lucide/dist/esm/icons/play.js:
lucide/dist/esm/icons/plus.js:
lucide/dist/esm/icons/rotate-ccw.js:
lucide/dist/esm/icons/search-x.js:
lucide/dist/esm/icons/search.js:
lucide/dist/esm/icons/settings.js:
lucide/dist/esm/icons/share-2.js:
lucide/dist/esm/icons/square-terminal.js:
lucide/dist/esm/icons/square.js:
lucide/dist/esm/icons/sun.js:
lucide/dist/esm/icons/trash-2.js:
lucide/dist/esm/icons/x.js:
lucide/dist/esm/lucide.js:
  (**
   * @license lucide v0.545.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
