var P={cpp:{label:"C++",standards:[17,20,23,14,11],engine:"worker",runtime:"Clang 22",size:"29 MB"},py:{label:"Python",standards:["3.12"],engine:"python",runtime:"CPython 3.12",size:"12 MB"},js:{label:"JavaScript",standards:["quickjs"],engine:"javascript",runtime:"QuickJS",size:"1 MB"},java:{label:"Java",standards:["teavm"],engine:"java",runtime:"javac + TeaVM",size:"8 MB"},c:{label:"C",standards:[17,23,11],engine:"worker",runtime:"Clang 22",size:"29 MB"}};function aa(e){return e&&Object.hasOwn(P,e.lang)&&P[e.lang].standards.includes(e.std)&&(e.problem===void 0||typeof e.problem=="string"&&/^(?:[a-z]+-\d{3}|lc-[a-z0-9-]{1,32}-\d{1,6})$/.test(e.problem))&&typeof e.input=="string"&&typeof e.source=="string"&&typeof e.name=="string"&&/^[\w-]{1,48}\.[a-z]+$/.test(e.name)&&e.name.endsWith("."+e.lang)}import{cachedUser as va,workspaceKey as Pa}from"./session.js";var z={cpp:[["Hello, World!","main","",`#include <iostream>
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
`]]};z.py=[["Hello, World!","main","",`# Enter your name in the input panel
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
`]];z.js=[["Hello, World!","main","",`// readLine() reads one line from the input panel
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
`]];z.java=[["Hello, World!","Main","",`import java.util.Scanner;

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
`]];import{companies as q,questions as Ee,findQuestions as Ca,perCompany as Ie}from"./catalog.js";import{companies as Sa}from"./bank.js";import{companies as ga}from"./bank.js";var ta;function Y(e){let a=document.createElement("img");return a.className="company-mark",a.alt="",a.decoding="async",ta??=fetch("./logos.json").then(t=>t.json()).catch(()=>null),ta.then(t=>{t?.[e]?a.src=t[e]:a.hidden=!0}),a}function ne(e){let a=document.createElement("a");return a.className="leetcode-link",a.href=e.source,a.target="_blank",a.rel="noopener noreferrer",a.textContent="LeetCode \u2197",a.setAttribute("aria-label","Open "+e.title+" on LeetCode in a new tab"),a}function ra(e,a){let t=(p,u="",x="")=>{let b=document.createElement(p);return b.textContent=u,b.className=x,b},l=ga[e.company],r=t("div","","problem-body");if(e.lc){let p=e.rank?"Rank "+e.rank:"Additional";r.append(t("p",p+" \xB7 "+e.difficulty+" \xB7 Relative frequency "+e.frequency+"/100","problem-meta")),e.recent&&r.append(t("p","Reported in the six months before the workbook snapshot. The snapshot date is unknown.","problem-meta"));let u=t("p","Read the problem and examples on ");return u.append(ne(e)),r.append(u,t("p","Use the Input panel to test your own console program in Bytepad. Submit your solution on LeetCode for judging.")),r}r.append(t("p",[e.section,e.topic,e.kind].join(" \xB7 "),"problem-meta"),t("p",e.statement)),e.section==="Digital Command-Line Archive"&&r.append(t("p","In Bytepad, read the arguments from standard input.","problem-meta"));for(let[p,u]of[["Input",e.inputFormat],["Output",e.outputFormat],["Constraints and notes",e.constraints]]){let x=t("p");x.append(t("strong",p+"  "),u),r.append(x)}let m=t("div","","samples");for(let[p,u]of[["Sample input",e.input],["Expected output",e.expected]]){let x=t("div");x.append(t("strong",p),t("pre",u)),m.append(x)}if(r.append(m),a){let p=t("button","Use sample input","bordered");p.onclick=a,r.append(p)}e.example&&r.append(t("p","PDF example \xB7 "+e.example,"problem-meta"));let c=t("p",e.page?"TCS NQT PDF \xB7 p. "+e.page+" \xB7 ":"Practice adaptation \xB7 ","problem-meta"),s=t("a",l.type==="Service-based"?"PrepInsta":"GeeksforGeeks");return s.href=e.source||l.source,s.target="_blank",s.rel="noopener noreferrer",c.append(s),r.append(c),r}var oa={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};var fa=([e,a,t])=>{let l=document.createElementNS("http://www.w3.org/2000/svg",e);return Object.keys(a).forEach(r=>{l.setAttribute(r,String(a[r]))}),t?.length&&t.forEach(r=>{let m=fa(r);l.appendChild(m)}),l},L=(e,a={})=>{let l={...oa,...a};return fa(["svg",l,e])};var E=[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]];var X=[["path",{d:"M7 7h10v10"}],["path",{d:"M7 17 17 7"}]];var N=[["path",{d:"M12 7v14"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]];var ie=[["path",{d:"M20 6 9 17l-5-5"}]];var T=[["path",{d:"m6 9 6 6 6-6"}]];var xe=[["path",{d:"m18 15-6-6-6 6"}]];var _=[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]];var ee=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m9 12 2 2 4-4"}]];var ae=[["circle",{cx:"12",cy:"12",r:"10"}],["rect",{x:"9",y:"9",width:"6",height:"6",rx:"1"}]];var ce=[["path",{d:"m17 15-5.5 5.5L9 18"}],["path",{d:"M5 17.743A7 7 0 1 1 15.71 10h1.79a4.5 4.5 0 0 1 1.5 8.742"}]];var he=[["path",{d:"m2 2 20 20"}],["path",{d:"M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"}],["path",{d:"M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"}]];var I=[["path",{d:"m18 16 4-4-4-4"}],["path",{d:"m6 8-4 4 4 4"}],["path",{d:"m14.5 4-5 16"}]];var ge=[["path",{d:"M10 2v2"}],["path",{d:"M14 2v2"}],["path",{d:"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"}],["path",{d:"M6 2v2"}]];var Ce=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];var Se=[["path",{d:"M12 15V3"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{d:"m7 10 5 5 5-5"}]];var te=[["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"19",cy:"12",r:"1"}],["circle",{cx:"5",cy:"12",r:"1"}]];var we=[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m5 12-3 3 3 3"}],["path",{d:"m9 18 3-3-3-3"}]];var ke=[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"}]];var be=[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]];var ye=[["path",{d:"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"}],["path",{d:"M9 18c-4.51 2-5-2-7-2"}]];var Me=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}],["path",{d:"M12 7v5l4 2"}]];var ve=[["path",{d:"M10 8h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M14 8h.01"}],["path",{d:"M16 12h.01"}],["path",{d:"M18 8h.01"}],["path",{d:"M6 8h.01"}],["path",{d:"M7 16h10"}],["path",{d:"M8 12h.01"}],["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}]];var Pe=[["path",{d:"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"}],["path",{d:"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"}]];var Ae=[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]];var Be=[["path",{d:"M8 3v3a2 2 0 0 1-2 2H3"}],["path",{d:"M21 8h-3a2 2 0 0 1-2-2V3"}],["path",{d:"M3 16h3a2 2 0 0 1 2 2v3"}],["path",{d:"M16 21v-3a2 2 0 0 1 2-2h3"}]];var j=[["path",{d:"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"}]];var Le=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];var Fe=[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]];var De=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]];var Re=[["path",{d:"m13.5 8.5-5 5"}],["path",{d:"m8.5 8.5 5 5"}],["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]];var Te=[["path",{d:"m21 21-4.34-4.34"}],["circle",{cx:"11",cy:"11",r:"8"}]];var qe=[["path",{d:"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{cx:"12",cy:"12",r:"3"}]];var Ue=[["circle",{cx:"18",cy:"5",r:"3"}],["circle",{cx:"6",cy:"12",r:"3"}],["circle",{cx:"18",cy:"19",r:"3"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49"}]];var re=[["path",{d:"m7 11 2-2-2-2"}],["path",{d:"M11 13h4"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}]];var He=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]];var K=[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"m17.66 17.66 1.41 1.41"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.34 17.66-1.41 1.41"}],["path",{d:"m19.07 4.93-1.41 1.41"}]];var Oe=[["path",{d:"M10 11v6"}],["path",{d:"M14 11v6"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{d:"M3 6h18"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]];var Z=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];var oe={service:"Service-based",product:"Product-based"},sa=Object.keys(q),ua=e=>e.toLocaleString("en-US"),Ge=e=>ua(e)+(e===1?" question":" questions");function d(e,a="",t=""){let l=document.createElement(e);return l.className=a,l.textContent=t,l}function Ve(e){return L(e,{"aria-hidden":"true",width:16,height:16})}function V(e,a,t){let l=d("select");l.setAttribute("aria-label",e);for(let[r,m]of a)l.add(new Option(m,r));return l.onchange=()=>t(l.value),l}function da(e){let a=d("a","company");a.href="#examples/"+e;let t=d("span");return t.append(d("strong","",q[e].name),d("small","",Ge(Ie.get(e).length))),a.append(Y(e),t),a}function wa(e,a,t){let l=d("div","company-bar"),r=d("h2","","Companies"),m=sa.filter(h=>!a||q[h].type===a);r.append(d("small","",String(m.length))),l.append(r);let c=d("div","company-filters");for(let[h,R]of Object.entries({"":"All companies",...oe})){let B=d("a","",R);B.href="#examples"+(h?"/"+h:""),!t&&(oe[h]||"")===a&&B.setAttribute("aria-current","true"),c.append(B)}if(l.append(c),e.append(l),t)return;let s=d("div","company-grid"),p=d("div","company-guide"),u=d("button"),x=d("a","","View all "+Ge(Ee.length));x.href="#examples/all",x.append(Ve(E));let b=Object.keys(Sa).filter(h=>m.includes(h));function U(h){let R=h?m:b;s.replaceChildren(...R.map(da)),h?l.after(p):s.after(p),u.textContent=h?"Show featured companies":"Browse all "+m.length+" companies",u.setAttribute("aria-expanded",String(h))}U(!1),u.onclick=()=>{let h=u.getAttribute("aria-expanded")!=="true";U(h),l.scrollIntoView({block:"start"}),h&&s.querySelector("a")?.focus({preventScroll:!0})},p.append(u,x),e.append(s,p)}function ka(e,a,t){let l=d("div","exercise"),r=d("details"),m=d("summary"),c=q[e.company].name;m.append(Ve(T)),t&&m.append(Y(e.company));let s=d("span","question-label"),p=(t?c+" \xB7 ":"")+(e.lc?"LC ":"")+e.number;s.append(d("span","qid",p),d("span","q-title",e.title)),m.append(s),e.lc?m.append(d("span","level "+e.difficulty,e.difficulty)):m.append(d("span","topic",e.topic)),r.append(m),r.ontoggle=()=>{r.open&&!r.querySelector(".problem-body")&&r.append(ra(e))};let u=d("a","practice","Practice");u.href="./editor.html?"+new URLSearchParams({lang:a,problem:e.id}),u.setAttribute("aria-label","Practice "+c+" "+e.number+" "+e.title),u.append(Ve(E));let x=d("div","exercise-actions");return e.lc&&x.append(ne(e)),x.append(u),l.append(r,x),l}var la;function ba(e,a,t){let l=d("div","question-tools"),r=d("h3"),m=a[0].company,c=a.some(i=>i.company!==m),s=c?"Company questions":q[m].name;c||r.append(Y(m));let p=d("span");r.append(s,p);let u=d("div","exercises"),x=d("div","pager"),b=50,U=[["","All lists"],["local","Bytepad practice"],["lc","LeetCode"],["ranked","Ranked"],["additional","Additional"]];function h(i,w){return i?i==="local"?!w.lc:i==="lc"?!!w.lc:w.list===i:!0}let R=U.map(([i,w])=>{let M=a.filter(W=>h(i,W)).length;return[i,M?w+" ("+ua(M)+")":""]}).filter(([,i])=>i),B=V("Question list",R,()=>{v.value=g.value=y.value="",G()}),H=(i,w)=>[["","All "+w],...[...new Set(a.map(M=>M[i]).filter(Boolean))].map(M=>[M,M])],v=V("Section",H("section","sections"),()=>{g.value="",y.value="",G()}),g=V("Topic",H("topic","topics"),()=>{y.value="",G()}),y=V("Difficulty",[["","All levels"],...["Easy","Medium","Hard"].map(i=>[i,i])],()=>{v.value=g.value="",G()}),ue=V("Practice language",Object.entries(P).map(([i,w])=>[i,w.label]),i=>{la=i;for(let w of u.querySelectorAll(".practice")){let M=new URL(w.href);M.searchParams.set("lang",i),w.href=M.href}});ue.value=la||t;let $e=d("label","","Code in ");$e.append(ue),l.append(r,$e,B,v,g,y),e.append(l,u,x);function G(){let i=a.filter(n=>h(B.value,n)),w=i.filter(n=>!v.value||n.section===v.value),M=new Set(w.map(n=>n.topic));v.hidden=v.options.length<3||!i.some(n=>!n.lc)||!!y.value,g.hidden=g.options.length<3||!i.some(n=>!n.lc)||!!y.value,y.hidden=!i.some(n=>n.lc)||!!v.value||!!g.value;for(let n of y.options)n.disabled=!!n.value&&!i.some($=>$.difficulty===n.value);for(let n of g.options)n.disabled=!!n.value&&!M.has(n.value);let W=w.filter(n=>(!g.value||n.topic===g.value)&&(!y.value||n.difficulty===y.value));p.textContent=Ge(W.length);let Q=Math.ceil(W.length/b);function Ye(n){let $=n*b;if(u.replaceChildren(...W.slice($,$+b).map(O=>ka(O,ue.value,c))),x.replaceChildren(),Q<2)return;let de=O=>{Ye(O),l.scrollIntoView({block:"start"}),u.querySelector("summary")?.focus({preventScroll:!0})},pe=d("button","","\u2190 Previous"),me=d("button","","Next \u2192");pe.disabled=n===0,me.disabled=n===Q-1,pe.onclick=()=>de(n-1),me.onclick=()=>de(n+1);let _e=V("Question page",Array.from({length:Q},(O,ea)=>[ea,"Page "+(ea+1)+" of "+Q]),O=>de(Number(O)));_e.value=String(n),x.append(pe,_e,me)}Ye(0)}G()}function We(e,a,t,l){let r=d("section","company-browser");r.setAttribute("aria-label","Company questions");let m=Ie.has(t),c=Object.hasOwn(oe,t)?oe[t]:"",s=a?Ca(a):m?Ie.get(t):c?Ee.filter(p=>q[p.company].type===c):Ee;if(!s.length)return 0;if(!a)wa(r,c,m||t==="all");else{let p=sa.filter(u=>q[u].name.toLowerCase().includes(a));if(p.length>1&&p.length<=12){let u=d("div","company-grid");u.append(...p.map(da)),r.append(u)}}return(a||t)&&ba(r,s,l),e.append(r),s.length}var ya={BookOpen:N,ChevronDown:T,ChevronUp:xe,History:Me,Sun:K,Settings:qe,Share2:Ue,Ellipsis:te,Play:Le,Plus:Fe,RotateCcw:De,Copy:Ce,Download:Se,Maximize:Ae,Minimize:Be,CloudCheck:ce,Keyboard:ve,Trash2:Oe,SquareTerminal:re,X:Z,Moon:j,Check:ie,CloudOff:he,Square:He,CircleCheck:ee,CircleAlert:_,CircleStop:ae,FileCode2:we,Link:Pe,CodeXml:I};function Ma(e){return L(ya[e],{class:"lucide-"+e.replace(/([a-z])([A-Z])/g,"$1-$2").toLowerCase(),"aria-hidden":"true"})}function pa(e){if(e==="java")return L(ge,{class:"lang-logo java-logo","aria-hidden":"true"});let a=document.createElementNS("http://www.w3.org/2000/svg","svg");if(a.setAttribute("class","lang-logo"),a.setAttribute("aria-hidden","true"),a.setAttribute("viewBox","0 0 28 31"),e==="js")return a.innerHTML='<rect x="1" y="2" width="26" height="26" rx="3" fill="#f6d54c"/><text x="5" y="24" font-size="15" font-weight="800" font-family="Inter,sans-serif" fill="#201d13">JS</text>',a;if(e==="py"){let t="M14 2C7 2 7 4 7 7v2h8v1H5C1 10 0 13 0 17c0 4 2 6 5 6h1v-3c0-4 2-6 6-6h5c3 0 5-1 5-4V7c0-4-2-5-8-5ZM11 5a1.3 1.3 0 1 1-.01 0Z";return a.innerHTML='<path fill-rule="evenodd" fill="#66b1f1" d="'+t+'"/><path fill-rule="evenodd" fill="#ffd55a" transform="rotate(180 14 15)" d="'+t+'"/>',a}return a.innerHTML='<path fill="#75b7fc" d="M12 1q2-1 4 0l11 6q1 1 1 3v12q0 1-2 2L15 30q-1 1-3 0L1 24q-1-1-1-3V9q0-1 1-2Z"/><path fill="#2874c5" d="M1 24 27 8l1 2v12l-2 2-11 6h-3Z"/><path fill="#184a96" d="M14 15.5 27.6 8l.4 1v13l-1 1Z"/><path fill="none" stroke="#f7faff" stroke-width="4.5" d="M18.8 11.5a7.4 7.4 0 1 0 0 8"/>'+(e==="cpp"?'<path fill="none" stroke="#fff" stroke-width="1.3" d="M17 15.5h4m-2-2v4m3-2h4m-2-2v4"/>':""),a}document.querySelectorAll("[data-i]").forEach(e=>e.replaceWith(Ma(e.dataset.i)));var S=e=>document.querySelector(e),ze=Pa();va()&&(S(".account-link").textContent="Dashboard");var Aa={search:Te,down:T,arrow:E,external:X,code:I,book:N,folder:be,github:ye,close:Z},J=e=>L(e,{"aria-hidden":"true",width:20,height:20,"stroke-width":1.8});for(let e of document.querySelectorAll("[data-icon]"))e.replaceWith(J(Aa[e.dataset.icon]));var C=(e,a,t)=>{let l=document.createElement(e);return a&&(l.className=a),t&&(l.textContent=t),l};function Xe(e){if(e==="java"){let a=C("img","lang-logo");return a.alt="",a.src="./java.svg",a}return pa(e)}function Ne(e,a){let t=C("a",a);return t.href="./editor.html?"+new URLSearchParams(e),t}function le(){try{return JSON.parse(localStorage.getItem(ze))||{}}catch{return{}}}function je(e){document.documentElement.classList.toggle("light",e);let a=S("#theme");a.replaceChildren(J(e?j:K)),a.title=e?"Use dark theme":"Use light theme",a.setAttribute("aria-label",a.title)}S("#theme").onclick=()=>{let e=!document.documentElement.classList.contains("light");je(e);let a=le();a.prefs={...a.prefs,light:e};try{localStorage.setItem(ze,JSON.stringify(a))}catch{}};var ma=["cpp","py","js","java","c"],na=ma.map(e=>({lang:e,title:P[e].label,params:{lang:e}})),ia=ma.flatMap(e=>z[e].map(([a,t])=>({lang:e,title:a,params:{lang:e,example:t}}))),D=S("#languages");for(let{lang:e,title:a,params:t}of na){let l=Ne(t);l.append(Xe(e),a),S("#language-menu").append(l)}document.addEventListener("click",e=>{(!D.contains(e.target)||e.target.closest("a"))&&(D.open=!1)});D.addEventListener("focusout",e=>{D.contains(e.relatedTarget)||(D.open=!1)});for(let[e,a,t]of[["py","main","byte"],["cpp","sum","calculator"],["js","fibonacci","steps"]]){let{title:l,params:r}=ia.find(p=>p.lang===e&&p.params.example===a),m=Ne(r,"pick "+t),c=C("span","label");c.append(Xe(e),P[e].label);let s=C("img","art");s.src="./"+t+".svg",s.alt="",m.append(c,C("h3","",l),s,J(X)),S(".picks").append(m)}var k=S("#query"),A=S("#results"),fe=[...document.querySelectorAll("[data-view]")],xa=matchMedia("(max-width: 520px)"),F="languages",ca="";function Ke(){xa.matches?k.placeholder=F==="examples"?"Search companies or topics\u2026":"Search Bytepad\u2026":k.placeholder=F==="examples"?"Search companies, topics or questions\u2026":"Search languages, companies, questions, or files\u2026"}xa.addEventListener("change",Ke);function Ze(e,a=""){F=e,ca=a,k.value="",Ke(),se()}function se(){let e=k.value.trim().toLowerCase(),a=le(),t=(Array.isArray(a.files)?a.files:[]).filter(aa).map(s=>({lang:s.lang,title:s.name,params:{file:s.name}})),l={languages:na,examples:ia,files:t},r=0;A.replaceChildren(),S("#search kbd").hidden=!!k.value,S("#clear").hidden=!k.value;for(let s of fe)s.setAttribute("aria-pressed",String(!e&&F===s.dataset.view));let m=a.files?.[a.index]?.lang,c=Object.hasOwn(P,m)?m:"cpp";F==="examples"&&(r+=We(A,e,ca,c),e||A.append(C("h2","group-title","Starter examples")));for(let[s,p]of Object.entries(l)){if(!e&&F!==s)continue;e&&s==="files"&&F!=="examples"&&(r+=We(A,e,"",c));let u=C("div","grid "+s);for(let{lang:x,title:b,params:U}of p){let h=P[x].label,R=[b.toLowerCase(),h.toLowerCase(),x,P[x].runtime.toLowerCase()],B=g=>g==="c"||g==="java"?x===g:R.some(y=>y.includes(g));if(e&&!e.split(/\s+/).every(B))continue;let H=Ne(U,"card"),v=Xe(x);if(s==="languages")H.append(C("span","",b),v);else{let g=C("div");g.append(C("strong","",b),C("small","",h)),H.append(v,g,J(X))}u.append(H),r++}u.childElementCount&&(e&&A.append(C("h2","group-title",{languages:"Languages",examples:"Examples",files:"My files"}[s])),A.append(u))}if(!r){let s=C("div","blank"),p=e?"No results for \u201C"+k.value.trim()+"\u201D":"No files saved in this browser yet.";if(s.append(J(e?Re:ke),C("span","",p)),e){let u=C("button","","Clear search");u.onclick=ha,s.append(u)}else{let u=C("a","","Start coding");u.href="./editor.html",s.append(u)}A.append(s)}S("#status").textContent=r+(r===1?" result":" results")}function ha(){k.value="",se(),k.focus()}function Je(){Ze("examples",location.hash.split("/")[1]),S("#search").scrollIntoView({block:"start"})}window.addEventListener("hashchange",()=>{location.hash.startsWith("#examples")?Je():location.hash||Ze("languages")});for(let e of fe)e.onclick=()=>{let a=e.dataset.view;history.replaceState(null,"",location.pathname+location.search+(a==="examples"?"#examples":"")),Ze(a)};S("#all").onclick=()=>{fe[1].click(),S("#search").scrollIntoView({block:"start"}),fe[1].focus({preventScroll:!0})};document.querySelector('nav a[href="#examples"]').onclick=()=>{location.hash==="#examples"&&Je()};S("#clear").onclick=ha;k.oninput=se;S("#search").onsubmit=e=>{e.preventDefault();let a=A.querySelector(".card,.practice");a?.classList.contains("practice")&&A.querySelectorAll(".practice").length>1?A.querySelector(".question-tools").scrollIntoView({block:"start"}):a?.click()};document.addEventListener("keydown",e=>{e.key==="Escape"&&D.open?(D.open=!1,D.querySelector("summary").focus()):e.key==="/"&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&document.activeElement!==k&&(e.preventDefault(),k.focus(),k.select())});function Qe(){je(!!le().prefs?.light),se()}window.addEventListener("pageshow",e=>{e.persisted&&(F==="examples"||k.value)?je(!!le().prefs?.light):Qe()});window.addEventListener("storage",e=>{e.key===ze&&Qe()});Ke();location.hash.startsWith("#examples")?Je():Qe();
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
