export const examples = {
    cpp: [
        ['Hello, World!', 'main', '', `#include <iostream>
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
`],
        ['Sum of two numbers', 'sum', '12 30', `#include <iostream>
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
`],
        ['Sort a list', 'sort', '8 3 5 1 7 2', `#include <algorithm>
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
`],
        ['Fibonacci sequence', 'fibonacci', '10', `#include <iostream>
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
`],
        ['Count words', 'words', 'code run learn code learn code', `#include <iostream>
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
`]
    ],
    c: [
        ['Hello, World!', 'main', '', `#include <stdio.h>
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
`],
        ['Sum of two numbers', 'sum', '12 30', `#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d%d", &a, &b) != 2) {
        fprintf(stderr, "Enter two integers.\\n");
        return 1;
    }
    printf("%d\\n", a + b);
    return 0;
}
`],
        ['Fibonacci sequence', 'fibonacci', '10', `#include <stdio.h>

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
`],
        ['Multiplication table', 'table', '7', `#include <stdio.h>

int main(void) {
    int value;
    if (scanf("%d", &value) != 1) return 1;

    for (int i = 1; i <= 10; ++i) {
        printf("%d x %d = %d\\n", value, i, value * i);
    }
    return 0;
}
`]
    ]
};

examples.py = [
    ['Hello, World!', 'main', '', `# Enter your name in the input panel
import sys

name = sys.stdin.readline().strip() or "World"
print(f"Hello, {name}!")
`],
    ['Sum of two numbers', 'sum', '12 30', `import sys

a, b = map(int, sys.stdin.read().split())
print(a + b)
`],
    ['Sort a list', 'sort', '8 3 5 1 7 2', `numbers = list(map(int, input().split()))
numbers.sort()
print(*numbers)
`],
    ['Fibonacci sequence', 'fibonacci', '10', `count = int(input())
a, b = 0, 1

for i in range(count):
    print(a, end=" ")
    a, b = b, a + b
`],
    ['Count words', 'words', 'code run learn code learn code', `from collections import Counter

counts = Counter(input().split())
for word in sorted(counts):
    print(f"{word} = {counts[word]}")
`]
];

examples.js = [
    ['Hello, World!', 'main', '', `// readLine() reads one line from the input panel
const name = readLine()?.trim() || "World";
console.log("Hello, " + name + "!");
`],
    ['Sum of two numbers', 'sum', '12 30', `// stdin contains the entire input as a string
const [a, b] = stdin.trim().split(/\\s+/).map(Number);
console.log(a + b);
`],
    ['Sort a list', 'sort', '8 3 5 1 7 2', `const numbers = stdin.trim().split(/\\s+/).map(Number);
numbers.sort((a, b) => a - b);
console.log(numbers.join(" "));
`],
    ['Fibonacci sequence', 'fibonacci', '10', `const count = Number(readLine());
let a = 0, b = 1;
const values = [];

for (let i = 0; i < count; i++) {
    values.push(a);
    [a, b] = [b, a + b];
}
console.log(values.join(" "));
`],
    ['Count words', 'words', 'code run learn code learn code', `const counts = new Map();
for (const word of stdin.trim().split(/\\s+/)) {
    counts.set(word, (counts.get(word) || 0) + 1);
}
for (const word of [...counts.keys()].sort()) {
    console.log(word, "=", counts.get(word));
}
`]
];

examples.java = [
    ['Hello, World!', 'Main', '', `import java.util.Scanner;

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
`],
    ['Sum of two numbers', 'Sum', '12 30', `import java.util.Scanner;

public class Sum {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int a = input.nextInt();
        int b = input.nextInt();
        System.out.println(a + b);
    }
}
`],
    ['Sort a list', 'Sort', '8 3 5 1 7 2', `import java.util.*;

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
`],
    ['Fibonacci sequence', 'Fibonacci', '10', `import java.util.Scanner;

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
`]
];
