var y={cpp:{label:"C++",standards:[17,20,23,14,11],engine:"worker",runtime:"Clang 22",size:"29 MB"},py:{label:"Python",standards:["3.12"],engine:"python",runtime:"CPython 3.12",size:"12 MB"},js:{label:"JavaScript",standards:["quickjs"],engine:"javascript",runtime:"QuickJS",size:"1 MB"},java:{label:"Java",standards:["teavm"],engine:"java",runtime:"javac + TeaVM",size:"8 MB"},c:{label:"C",standards:[17,23,11],engine:"worker",runtime:"Clang 22",size:"29 MB"}};function Re(e){return e&&Object.hasOwn(y,e.lang)&&y[e.lang].standards.includes(e.std)&&(e.problem===void 0||typeof e.problem=="string"&&/^[a-z]+-\d{3}$/.test(e.problem))&&typeof e.input=="string"&&typeof e.source=="string"&&typeof e.name=="string"&&/^[\w-]{1,48}\.[a-z]+$/.test(e.name)&&e.name.endsWith("."+e.lang)}var q={cpp:[["Hello, World!","main","",`#include <iostream>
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
`]]};q.py=[["Hello, World!","main","",`# Enter your name in the input panel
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
`]];q.js=[["Hello, World!","main","",`// readLine() reads one line from the input panel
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
`]];q.java=[["Hello, World!","Main","",`import java.util.Scanner;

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
`]];import{companies as B,questions as V}from"./bank.js";import{companies as je}from"./bank.js";function Te(e,a){let t=(p,i="",x="")=>{let C=document.createElement(p);return C.textContent=i,C.className=x,C},f=je[e.company],l=t("div","","problem-body");l.append(t("p",[e.section,e.topic,e.kind].join(" \xB7 "),"problem-meta"),t("p",e.statement)),e.section==="Digital Command-Line Archive"&&l.append(t("p","In Bytepad, read the arguments from standard input.","problem-meta"));for(let[p,i]of[["Input",e.inputFormat],["Output",e.outputFormat],["Constraints and notes",e.constraints]]){let x=t("p");x.append(t("strong",p+"  "),i),l.append(x)}let n=t("div","","samples");for(let[p,i]of[["Sample input",e.input],["Expected output",e.expected]]){let x=t("div");x.append(t("strong",p),t("pre",i)),n.append(x)}if(l.append(n),a){let p=t("button","Use sample input","bordered");p.onclick=a,l.append(p)}e.example&&l.append(t("p","PDF example \xB7 "+e.example,"problem-meta"));let h=t("p",e.page?"TCS NQT PDF \xB7 p. "+e.page+" \xB7 ":"Practice adaptation \xB7 ","problem-meta"),s=t("a",f.type==="Service-based"?"PrepInsta":"GeeksforGeeks");return s.href=e.source||f.source,s.target="_blank",s.rel="noopener noreferrer",h.append(s),l.append(h),l}var qe={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};var Ue=([e,a,t])=>{let f=document.createElementNS("http://www.w3.org/2000/svg",e);return Object.keys(a).forEach(l=>{f.setAttribute(l,String(a[l]))}),t?.length&&t.forEach(l=>{let n=Ue(l);f.appendChild(n)}),f},A=(e,a={})=>{let f={...qe,...a};return Ue(["svg",f,e])};var D=[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]];var U=[["path",{d:"M7 7h10v10"}],["path",{d:"M7 17 17 7"}]];var H=[["path",{d:"M12 7v14"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]];var Q=[["path",{d:"M20 6 9 17l-5-5"}]];var F=[["path",{d:"m6 9 6 6 6-6"}]];var $=[["path",{d:"m18 15-6-6-6 6"}]];var W=[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]];var z=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m9 12 2 2 4-4"}]];var X=[["circle",{cx:"12",cy:"12",r:"10"}],["rect",{x:"9",y:"9",width:"6",height:"6",rx:"1"}]];var Y=[["path",{d:"m17 15-5.5 5.5L9 18"}],["path",{d:"M5 17.743A7 7 0 1 1 15.71 10h1.79a4.5 4.5 0 0 1 1.5 8.742"}]];var _=[["path",{d:"m2 2 20 20"}],["path",{d:"M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"}],["path",{d:"M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"}]];var R=[["path",{d:"m18 16 4-4-4-4"}],["path",{d:"m6 8-4 4 4 4"}],["path",{d:"m14.5 4-5 16"}]];var ee=[["path",{d:"M10 2v2"}],["path",{d:"M14 2v2"}],["path",{d:"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"}],["path",{d:"M6 2v2"}]];var ae=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];var te=[["path",{d:"M12 15V3"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{d:"m7 10 5 5 5-5"}]];var N=[["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"19",cy:"12",r:"1"}],["circle",{cx:"5",cy:"12",r:"1"}]];var re=[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m5 12-3 3 3 3"}],["path",{d:"m9 18 3-3-3-3"}]];var oe=[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"}]];var fe=[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]];var le=[["path",{d:"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"}],["path",{d:"M9 18c-4.51 2-5-2-7-2"}]];var se=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}],["path",{d:"M12 7v5l4 2"}]];var ue=[["path",{d:"M10 8h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M14 8h.01"}],["path",{d:"M16 12h.01"}],["path",{d:"M18 8h.01"}],["path",{d:"M6 8h.01"}],["path",{d:"M7 16h10"}],["path",{d:"M8 12h.01"}],["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}]];var de=[["path",{d:"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"}],["path",{d:"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"}]];var pe=[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]];var me=[["path",{d:"M8 3v3a2 2 0 0 1-2 2H3"}],["path",{d:"M21 8h-3a2 2 0 0 1-2-2V3"}],["path",{d:"M3 16h3a2 2 0 0 1 2 2v3"}],["path",{d:"M16 21v-3a2 2 0 0 1 2-2h3"}]];var O=[["path",{d:"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"}]];var ne=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];var ie=[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]];var xe=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]];var ce=[["path",{d:"m13.5 8.5-5 5"}],["path",{d:"m8.5 8.5 5 5"}],["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]];var he=[["path",{d:"m21 21-4.34-4.34"}],["circle",{cx:"11",cy:"11",r:"8"}]];var Ce=[["path",{d:"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{cx:"12",cy:"12",r:"3"}]];var ge=[["circle",{cx:"18",cy:"5",r:"3"}],["circle",{cx:"6",cy:"12",r:"3"}],["circle",{cx:"18",cy:"19",r:"3"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49"}]];var j=[["path",{d:"m7 11 2-2-2-2"}],["path",{d:"M11 13h4"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}]];var Se=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]];var E=[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"m17.66 17.66 1.41 1.41"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.34 17.66-1.41 1.41"}],["path",{d:"m19.07 4.93-1.41 1.41"}]];var we=[["path",{d:"M10 11v6"}],["path",{d:"M14 11v6"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{d:"M3 6h18"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]];var I=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];var K={service:"Service-based",product:"Product-based"},be=new Map;for(let e of V)be.set(e.company,(be.get(e.company)||0)+1);function d(e,a="",t=""){let f=document.createElement(e);return f.className=a,f.textContent=t,f}function ye(e){return A(e,{"aria-hidden":"true",width:16,height:16})}function ke(e,a,t){let f=d("select");f.setAttribute("aria-label",e);for(let[l,n]of a)f.add(new Option(n,l));return f.onchange=()=>t(f.value),f}var Ke=V.map(e=>[e.company,e.id,e.number,e.section,e.topic,e.title,B[e.company].type,e.kind].join(" ").toLowerCase().replaceAll("-"," "));function Ze(e){let a=e.toLowerCase().replaceAll("-"," ").trim().split(/\s+/);return V.filter((t,f)=>a.every(l=>Ke[f].includes(l)))}function Je(e,a,t){let f=d("div","exercise"),l=d("details"),n=d("summary"),h=(t?B[e.company].name+" \xB7 ":"")+e.number;n.append(ye(F),d("span","qid",h),d("span","q-title",e.title),d("span","topic",e.topic)),l.append(n),l.ontoggle=()=>{l.open&&!l.querySelector(".problem-body")&&l.append(Te(e))};let s=d("a","practice","Practice");return s.href="./editor.html?"+new URLSearchParams({lang:a,problem:e.id}),s.setAttribute("aria-label","Practice "+B[e.company].name+" "+e.number+" "+e.title),s.append(ye(D)),f.append(l,s),f}var He;function Qe(e,a,t){let f=d("div","question-tools"),l=d("h3"),n=new Set(a.map(u=>u.company)).size>1,h=n?"Company questions":B[a[0].company].name,s=d("div","exercises"),p=[...new Set(a.map(u=>u.section))],i=[...new Set(a.map(u=>u.topic))].sort(),x=ke("Section",[["","All sections"],...p.map(u=>[u,u])],()=>{C.value="",w()}),C=ke("Topic",[["","All topics"],...i.map(u=>[u,u])],w),v=ke("Practice language",Object.entries(y).map(([u,c])=>[u,c.label]),u=>{He=u;for(let c of s.querySelectorAll(".practice")){let b=new URL(c.href);b.searchParams.set("lang",u),c.href=b.href}});v.value=He||t;let P=d("label","","Code in ");P.append(v),f.append(l),p.length>1&&f.append(x),i.length>1&&f.append(C),f.append(P),e.append(f,s);function w(){let u=a.filter(m=>!x.value||m.section===x.value),c=new Set(u.map(m=>m.topic));for(let m of C.options)m.disabled=!!m.value&&!c.has(m.value);let b=u.filter(m=>!C.value||m.topic===C.value);l.textContent=h+" \xB7 "+b.length+(b.length===1?" question":" questions"),s.replaceChildren(...b.map(m=>Je(m,v.value,n)))}w()}function Me(e,a,t,f){let l=d("section","company-browser");l.setAttribute("aria-label","Company questions");let n=Object.hasOwn(B,t)?B[t]:null,h=n?.type||(Object.hasOwn(K,t)?K[t]:""),s=a?Ze(a):V.filter(p=>n?p.company===t:!h||B[p.company].type===h);if(!s.length)return 0;if(!a){let p=d("div","company-bar"),i=d("h2","","Companies");i.append(d("small","",V.length+" questions")),p.append(i);let x=d("div","company-filters");for(let[w,u]of Object.entries({"":"All companies",...K})){let c=d("a","",u);c.href="#examples"+(w?"/"+w:""),(K[w]||"")===h&&c.setAttribute("aria-current","true"),x.append(c)}p.append(x);let C=d("div","company-grid");for(let[w,u]of Object.entries(B)){if(h&&h!==u.type)continue;let c=d("a","company");c.href="#examples/"+w,w===t&&c.setAttribute("aria-current","true");let b=d("span","company-mark",u.name[0]);b.setAttribute("aria-hidden","true");let m=d("span");m.append(d("strong","",u.name),d("small","",be.get(w)+" questions")),c.append(b,m),C.append(c)}l.append(p,C);let v=d("div","company-guide"),P=d("a","","View all questions");P.href="#examples/all",P.append(ye(D)),v.append(d("span","","TCS NQT PDF and adapted interview practice. Search by company, topic or question number."),P),l.append(v)}return(a||t)&&Qe(l,s,f),e.append(l),s.length}var $e={BookOpen:H,ChevronDown:F,ChevronUp:$,History:se,Sun:E,Settings:Ce,Share2:ge,Ellipsis:N,Play:ne,Plus:ie,RotateCcw:xe,Copy:ae,Download:te,Maximize:pe,Minimize:me,CloudCheck:Y,Keyboard:ue,Trash2:we,SquareTerminal:j,X:I,Moon:O,Check:Q,CloudOff:_,Square:Se,CircleCheck:z,CircleAlert:W,CircleStop:X,FileCode2:re,Link:de,CodeXml:R};function Ye(e){return A($e[e],{class:"lucide-"+e.replace(/([a-z])([A-Z])/g,"$1-$2").toLowerCase(),"aria-hidden":"true"})}function Oe(e){if(e==="java")return A(ee,{class:"lang-logo java-logo","aria-hidden":"true"});let a=document.createElementNS("http://www.w3.org/2000/svg","svg");if(a.setAttribute("class","lang-logo"),a.setAttribute("aria-hidden","true"),a.setAttribute("viewBox","0 0 28 31"),e==="js")return a.innerHTML='<rect x="1" y="2" width="26" height="26" rx="3" fill="#f6d54c"/><text x="5" y="24" font-size="15" font-weight="800" font-family="Inter,sans-serif" fill="#201d13">JS</text>',a;if(e==="py"){let t="M14 2C7 2 7 4 7 7v2h8v1H5C1 10 0 13 0 17c0 4 2 6 5 6h1v-3c0-4 2-6 6-6h5c3 0 5-1 5-4V7c0-4-2-5-8-5ZM11 5a1.3 1.3 0 1 1-.01 0Z";return a.innerHTML='<path fill-rule="evenodd" fill="#66b1f1" d="'+t+'"/><path fill-rule="evenodd" fill="#ffd55a" transform="rotate(180 14 15)" d="'+t+'"/>',a}return a.innerHTML='<path fill="#75b7fc" d="M12 1q2-1 4 0l11 6q1 1 1 3v12q0 1-2 2L15 30q-1 1-3 0L1 24q-1-1-1-3V9q0-1 1-2Z"/><path fill="#2874c5" d="M1 24 27 8l1 2v12l-2 2-11 6h-3Z"/><path fill="#184a96" d="M14 15.5 27.6 8l.4 1v13l-1 1Z"/><path fill="none" stroke="#f7faff" stroke-width="4.5" d="M18.8 11.5a7.4 7.4 0 1 0 0 8"/>'+(e==="cpp"?'<path fill="none" stroke="#fff" stroke-width="1.3" d="M17 15.5h4m-2-2v4m3-2h4m-2-2v4"/>':""),a}document.querySelectorAll("[data-i]").forEach(e=>e.replaceWith(Ye(e.dataset.i)));var S=e=>document.querySelector(e),_e={search:he,down:F,arrow:D,external:U,code:R,book:H,folder:fe,github:le,close:I},G=e=>A(e,{"aria-hidden":"true",width:20,height:20,"stroke-width":1.8});for(let e of document.querySelectorAll("[data-icon]"))e.replaceWith(G(_e[e.dataset.icon]));var g=(e,a,t)=>{let f=document.createElement(e);return a&&(f.className=a),t&&(f.textContent=t),f};function Pe(e){if(e==="java"){let a=g("img","lang-logo");return a.alt="",a.src="./java.svg",a}return Oe(e)}function ve(e,a){let t=g("a",a);return t.href="./editor.html?"+new URLSearchParams(e),t}function Ae(){try{return JSON.parse(localStorage.getItem("bytepad.v1"))||{}}catch{return{}}}function Ee(e){document.documentElement.classList.toggle("light",e);let a=S("#theme");a.replaceChildren(G(e?O:E)),a.title=e?"Use dark theme":"Use light theme",a.setAttribute("aria-label",a.title)}S("#theme").onclick=()=>{let e=!document.documentElement.classList.contains("light");Ee(e);let a=Ae();a.prefs={...a.prefs,light:e};try{localStorage.setItem("bytepad.v1",JSON.stringify(a))}catch{}};var Ie=["cpp","py","js","java","c"],Ve=Ie.map(e=>({lang:e,title:y[e].label,params:{lang:e}})),Ge=Ie.flatMap(e=>q[e].map(([a,t])=>({lang:e,title:a,params:{lang:e,example:t}}))),L=S("#languages");for(let{lang:e,title:a,params:t}of Ve){let f=ve(t);f.append(Pe(e),a),S("#language-menu").append(f)}document.addEventListener("click",e=>{(!L.contains(e.target)||e.target.closest("a"))&&(L.open=!1)});L.addEventListener("focusout",e=>{L.contains(e.relatedTarget)||(L.open=!1)});for(let[e,a,t]of[["py","main","byte"],["cpp","sum","calculator"],["js","fibonacci","steps"]]){let{title:f,params:l}=Ge.find(p=>p.lang===e&&p.params.example===a),n=ve(l,"pick "+t),h=g("span","label");h.append(Pe(e),y[e].label);let s=g("img","art");s.src="./"+t+".svg",s.alt="",n.append(h,g("h3","",f),s,G(U)),S(".picks").append(n)}var k=S("#query"),M=S("#results"),Z=[...document.querySelectorAll("[data-view]")],We=matchMedia("(max-width: 520px)"),T="languages",ze="";function Be(){We.matches?k.placeholder=T==="examples"?"Search companies or topics\u2026":"Search Bytepad\u2026":k.placeholder=T==="examples"?"Search companies, topics or questions\u2026":"Search languages, companies, questions, or files\u2026"}We.addEventListener("change",Be);function Le(e,a=""){T=e,ze=a,k.value="",Be(),J()}function J(){let e=k.value.trim().toLowerCase(),a=Ae(),t=(Array.isArray(a.files)?a.files:[]).filter(Re).map(s=>({lang:s.lang,title:s.name,params:{file:s.name}})),f={languages:Ve,examples:Ge,files:t},l=0;M.replaceChildren(),S("#search kbd").hidden=!!k.value,S("#clear").hidden=!k.value;for(let s of Z)s.setAttribute("aria-pressed",String(!e&&T===s.dataset.view));let n=a.files?.[a.index]?.lang,h=Object.hasOwn(y,n)?n:"cpp";!e&&T==="examples"&&(l+=Me(M,"",ze,h),M.append(g("h2","group-title","Starter examples")));for(let[s,p]of Object.entries(f)){if(!e&&T!==s)continue;e&&s==="files"&&(l+=Me(M,e,"",h));let i=g("div","grid "+s);for(let{lang:x,title:C,params:v}of p){let P=y[x].label,w=[C.toLowerCase(),P.toLowerCase(),x,y[x].runtime.toLowerCase()],u=m=>m==="c"||m==="java"?x===m:w.some(Ne=>Ne.includes(m));if(e&&!e.split(/\s+/).every(u))continue;let c=ve(v,"card"),b=Pe(x);if(s==="languages")c.append(g("span","",C),b);else{let m=g("div");m.append(g("strong","",C),g("small","",P)),c.append(b,m,G(U))}i.append(c),l++}i.childElementCount&&(e&&M.append(g("h2","group-title",{languages:"Languages",examples:"Examples",files:"My files"}[s])),M.append(i))}if(!l){let s=g("div","blank"),p=e?"No results for \u201C"+k.value.trim()+"\u201D":"No files saved in this browser yet.";if(s.append(G(e?ce:oe),g("span","",p)),e){let i=g("button","","Clear search");i.onclick=Xe,s.append(i)}else{let i=g("a","","Start coding");i.href="./editor.html",s.append(i)}M.append(s)}S("#status").textContent=l+(l===1?" result":" results")}function Xe(){k.value="",J(),k.focus()}function Fe(){Le("examples",location.hash.split("/")[1]),S("#search").scrollIntoView({block:"start"})}window.addEventListener("hashchange",()=>{location.hash.startsWith("#examples")?Fe():location.hash||Le("languages")});for(let e of Z)e.onclick=()=>{let a=e.dataset.view;history.replaceState(null,"",location.pathname+location.search+(a==="examples"?"#examples":"")),Le(a)};S("#all").onclick=()=>{Z[1].click(),S("#search").scrollIntoView({block:"start"}),Z[1].focus({preventScroll:!0})};document.querySelector('nav a[href="#examples"]').onclick=()=>{location.hash==="#examples"&&Fe()};S("#clear").onclick=Xe;k.oninput=J;S("#search").onsubmit=e=>{e.preventDefault();let a=M.querySelector(".card,.practice");a?.classList.contains("practice")&&M.querySelectorAll(".practice").length>1?M.querySelector(".question-tools").scrollIntoView({block:"start"}):a?.click()};document.addEventListener("keydown",e=>{e.key==="Escape"&&L.open?(L.open=!1,L.querySelector("summary").focus()):e.key==="/"&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&document.activeElement!==k&&(e.preventDefault(),k.focus(),k.select())});function De(){Ee(!!Ae().prefs?.light),J()}window.addEventListener("pageshow",De);window.addEventListener("storage",e=>{e.key==="bytepad.v1"&&De()});Be();location.hash.startsWith("#examples")?Fe():De();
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
