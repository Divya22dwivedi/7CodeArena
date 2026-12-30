export const CPP_MODULES_PART_2 = [
  {
    id: "cpp-mod-07",
    number: 7,
    slugPrefix: "07_Functions, Call Stack & Reference Variables",
    title: "Functions, Call Stack & Reference Variables",
    topicsCoveredSummary:
      "Functions, pass by value, function call stack, reference variables, pass by reference",
    learningObjectives: [
      "Declare, define and call functions.",
      "Understand parameters, return values and void functions.",
      "Differentiate pass by value and pass by reference.",
      "Use default arguments, function overloading and simple recursion.",
    ],
    topics: [
      {
        code: "7.1",
        title: "What is a function?",
        paragraphs: [
          "A function is a named, reusable block of code that performs one task. It makes programs shorter, easier to test and easier to read. A function has a return type, a name, a parameter list and a body. main() is itself a function.",
        ],
        mcqs: [
          {
            id: "cpp-m7-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "Function overloading depends on:",
            options: ["Return type only", "Parameter list", "Function body", "Variable names"],
            correctIndex: 1,
            explanation: "Overloaded functions share a name and differ in parameter count or parameter types.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m7-cq1",
            number: 1,
            question: "Why do we use functions?",
            answer: "To reuse code, avoid repetition, make programs modular and easier to test and debug.",
          },
        ],
      },
      {
        code: "7.2",
        title: "Declaration (prototype) and definition",
        paragraphs: [
          "A declaration tells the compiler the function's name, parameter types and return type (int add(int a, int b);). The definition provides the body. The compiler must see a declaration before the first call, so either define the function above main() or put a prototype above main() and the definition below it.",
        ],
        mcqs: [
          {
            id: "cpp-m7-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "A function prototype is:",
            options: [
              "The function body",
              "A declaration without a body",
              "A loop",
              "A class",
            ],
            correctIndex: 1,
            explanation: "A prototype declares the signature ending with a semicolon so callers compile before definition.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m7-cq2",
            number: 2,
            question: "What is the difference between declaration and definition of a function?",
            answer: "A declaration gives the signature; a definition gives the body that does the work.",
          },
        ],
      },
      {
        code: "7.3",
        title: "Return values and void functions",
        paragraphs: [
          "A function returns a value with return. The returned value must match the return type. A void function returns nothing. The return statement ends the function immediately. Variables declared inside a function are local and disappear when the function returns.",
        ],
        examples: [
          {
            title: "Example 1: Prototype, return value and void function",
            code: `#include <iostream>\nusing namespace std;\n\nint add(int a, int b); // prototype\nint maxOf(int a, int b);\nvoid greet(string name);\n\nint main() {\n    cout << add(3, 4) << endl;\n    cout << maxOf(10, 25) << endl;\n    greet("Divya");\n    return 0;\n}\n\nint add(int a, int b) { return a + b; }\nint maxOf(int a, int b) { return (a > b) ? a : b; }\nvoid greet(string name) { cout << "Hello, " << name << "!" << endl; }`,
            output: `7\n25\nHello, Divya!`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m7-mcq3",
            number: 3,
            difficulty: "Basic",
            question: "A function that returns nothing has the return type:",
            options: ["null", "empty", "void", "none"],
            correctIndex: 2,
            explanation: "void indicates no return value.",
          },
          {
            id: "cpp-m7-mcq4",
            number: 4,
            difficulty: "Basic",
            question: "Variables declared inside a function are:",
            options: ["Global", "Local", "Static always", "Constant"],
            correctIndex: 1,
            explanation: "Function-scoped variables are local to that stack frame.",
          },
          {
            id: "cpp-m7-mcq5",
            number: 5,
            difficulty: "Basic",
            question: "Which keyword sends a value back from a function?",
            options: ["send", "back", "return", "output"],
            correctIndex: 2,
            explanation: "return hands control and optional value back to the caller.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m7-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Write functions max(a, b) and min(a, b) and use them in main.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint myMax(int a, int b) { return (a > b) ? a : b; }\nint myMin(int a, int b) { return (a < b) ? a : b; }\nint main() {\n    cout << myMax(4, 9) << " " << myMin(4, 9) << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m7-code2",
            number: 2,
            difficulty: "Hard",
            prompt: "Write gcd(a, b) using Euclid's algorithm and use it to compute lcm(a, b).",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }\nlong long lcm(long long a, long long b) { return (a / gcd(a, b)) * b; }\nint main() {\n    cout << gcd(12, 18) << " " << lcm(12, 18) << endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "7.4",
        title: "Pass by value vs pass by reference",
        paragraphs: [
          "By default arguments are copied (pass by value), so changing a parameter does not change the caller's variable. With a reference parameter (int &a) the function works on the original variable, so changes are visible outside. Use const references (const string &s) for large read-only objects to avoid copying.",
        ],
        examples: [
          {
            title: "Example 2: Pass by value vs pass by reference",
            code: `#include <iostream>\nusing namespace std;\n\nvoid swapValue(int a, int b) { int t = a; a = b; b = t; }\nvoid swapRef(int &a, int &b) { int t = a; a = b; b = t; }\n\nint main() {\n    int x = 10, y = 20;\n    swapValue(x, y);\n    cout << "After swapValue: " << x << " " << y << endl;\n    swapRef(x, y);\n    cout << "After swapRef:   " << x << " " << y << endl;\n    return 0;\n}`,
            output: `After swapValue: 10 20\nAfter swapRef:   20 10`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m7-mcq6",
            number: 6,
            difficulty: "Basic",
            question: "Which call can change the caller's variable?",
            options: ["Pass by value", "Pass by reference", "Both", "Neither"],
            correctIndex: 1,
            explanation: "Pass by reference aliases the caller's variable directly.",
          },
          {
            id: "cpp-m7-mcq7",
            number: 7,
            difficulty: "Basic",
            question: "void swap(int &a, int &b) uses:",
            options: ["Pass by value", "Pass by reference", "Pointers", "Templates"],
            correctIndex: 1,
            explanation: "The & in parameter declaration creates reference parameters.",
          },
          {
            id: "cpp-m7-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "A reference variable must be:",
            options: [
              "Initialised at declaration",
              "Left empty",
              "Always const",
              "Always global",
            ],
            correctIndex: 0,
            explanation: "A reference cannot exist unbound; it must be initialised when declared.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m7-code3",
            number: 3,
            difficulty: "Easy",
            prompt: "Show with a program that a reference variable and its original share the same address.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 5; int &r = a;\n    cout << (&a == &r) << endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "7.5",
        title: "Default arguments and overloading",
        paragraphs: [
          "Default arguments give a parameter a value when the caller omits it (int area(int l, int b = 5)); they must be the rightmost parameters. Function overloading means several functions share one name but differ in the number or types of parameters. The return type alone cannot distinguish overloads.",
        ],
        examples: [
          {
            title: "Example 3: Default arguments and overloading",
            code: `#include <iostream>\nusing namespace std;\n\nint area(int l, int b = 5) { return l * b; }\ndouble area(double r) { return 3.14 * r * r; }\nint area(int a, int b, int c) { return a * b * c; }\n\nint main() {\n    cout << area(4) << endl;\n    cout << area(4, 3) << endl;\n    cout << area(2.0) << endl;\n    cout << area(2, 3, 4) << endl;\n    return 0;\n}`,
            output: `20\n12\n12.56\n24`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m7-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "Where must default arguments appear?",
            options: ["First", "Anywhere", "Rightmost parameters", "Only in main"],
            correctIndex: 2,
            explanation: "All parameters with default values must trail non-default parameters.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m7-cq3",
            number: 3,
            question: "What is function overloading?",
            answer: "Defining several functions with the same name but different parameter lists.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m7-code4",
            number: 4,
            difficulty: "Easy",
            prompt: "Write a function that checks whether a number is even or odd.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nbool isEven(int n) { return n % 2 == 0; }\nint main() { cout << isEven(8) << endl; return 0; }`,
          },
          {
            id: "cpp-m7-code5",
            number: 5,
            difficulty: "Easy",
            prompt: "Write a function that returns the sum of digits of a number.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint sumDigits(int n) { int s = 0; while (n > 0) { s += n % 10; n /= 10; } return s; }\nint main() { cout << sumDigits(1234) << endl; return 0; }`,
          },
          {
            id: "cpp-m7-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Write an overloaded function area() for circle, rectangle and triangle.",
            starterCode: `#include <iostream>\nusing namespace std;\n\ndouble area(double r) { return 3.14159 * r * r; }\nint area(int l, int w) { return l * w; }\ndouble area(double base, double h) { return 0.5 * base * h; }\nint main() { cout << area(3.0) << " " << area(4, 5) << endl; return 0; }`,
          },
        ],
      },
      {
        code: "7.6",
        title: "Recursion (introduction)",
        paragraphs: [
          "A function that calls itself is recursive. Every recursive function needs a base case that stops the recursion and a recursive case that moves towards it. Missing the base case causes infinite recursion and a stack overflow.",
        ],
        examples: [
          {
            title: "Example 4: Recursion and a loop-based Fibonacci",
            code: `#include <iostream>\nusing namespace std;\n\nlong long fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}\n\nvoid fibonacci(int n) {\n    int a = 0, b = 1;\n    for (int i = 0; i < n; i++) {\n        cout << a << " ";\n        int next = a + b; a = b; b = next;\n    }\n    cout << endl;\n}\n\nint main() {\n    cout << "5! = " << fact(5) << endl;\n    cout << "10! = " << fact(10) << endl;\n    fibonacci(8);\n    return 0;\n}`,
            output: `5! = 120\n10! = 3628800\n0 1 1 2 3 5 8 13 `,
          },
        ],
        mcqs: [
          {
            id: "cpp-m7-mcq10",
            number: 10,
            difficulty: "Basic",
            question: "What is the value of fact(4) if fact(n) = n * fact(n - 1), fact(0) = 1?",
            options: ["10", "16", "24", "120"],
            correctIndex: 2,
            explanation: "4 * 3 * 2 * 1 = 24.",
          },
          {
            id: "cpp-m7-mcq11",
            number: 11,
            difficulty: "Basic",
            question: "Missing base case in a recursive function leads to:",
            options: [
              "Faster code",
              "Infinite recursion and stack overflow",
              "A warning only",
              "Nothing",
            ],
            correctIndex: 1,
            explanation: "Without a stopping base case, stack frames keep pushing until stack memory runs out.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m7-cq4",
            number: 4,
            question: "What is a base case?",
            answer: "The condition in a recursive function that stops further recursive calls.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m7-code7",
            number: 7,
            difficulty: "Medium",
            prompt: "Write factorial(n) using a loop and again using recursion.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nlong long factRec(int n) { return n <= 1 ? 1 : n * factRec(n - 1); }\nint main() { cout << factRec(5) << endl; return 0; }`,
          },
          {
            id: "cpp-m7-code8",
            number: 8,
            difficulty: "Medium",
            prompt: "Write power(base, exp) recursively without using pow.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nlong long power(long long b, int e) { return e == 0 ? 1 : b * power(b, e - 1); }\nint main() { cout << power(2, 10) << endl; return 0; }`,
          },
          {
            id: "cpp-m7-code9",
            number: 9,
            difficulty: "Medium",
            prompt: "Trace on paper the call stack for a() calling b() calling c() and verify it with prints.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nvoid c() { cout << "c running\\n"; }\nvoid b() { cout << "b starts\\n"; c(); cout << "b ends\\n"; }\nvoid a() { cout << "a starts\\n"; b(); cout << "a ends\\n"; }\nint main() { a(); return 0; }`,
          },
        ],
      },
      {
        code: "7.7",
        title: "Function call stack",
        paragraphs: [
          "When a function is called, a stack frame holding its parameters and local variables is pushed onto the call stack. When it finishes, the frame is popped and control returns to the caller (LIFO: last in, first out). Deep or endless recursion fills the stack and crashes (stack overflow).",
        ],
        examples: [
          {
            title: "Example 5: Function call stack",
            code: `#include <iostream>\nusing namespace std;\n\nvoid c() { cout << "c running" << endl; }\nvoid b() { cout << "b starts" << endl; c(); cout << "b ends" << endl; }\nvoid a() { cout << "a starts" << endl; b(); cout << "a ends" << endl; }\n\nint main() {\n    a();\n    return 0;\n}`,
            output: `a starts\nb starts\nc running\nb ends\na ends`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m7-mcq12",
            number: 12,
            difficulty: "Basic",
            question: "In a call stack, the function that finishes first is:",
            options: ["The first one called", "The last one called", "main", "Random"],
            correctIndex: 1,
            explanation: "Call stacks follow LIFO ordering — the top/most recently called function returns first.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m7-cq5",
            number: 5,
            question: "What is a stack overflow?",
            answer: "The call stack runs out of space, usually due to endless or too deep recursion.",
          },
        ],
      },
      {
        code: "7.8",
        title: "Reference variables",
        paragraphs: [
          "A reference variable gives another name to an existing variable: int &temp = a;. Both names refer to the same memory block, so changing one changes the other. This is exactly why pass by reference works.",
        ],
        syntax: {
          title: "Function forms",
          code: `returnType functionName(type param1, type param2);          // declaration\nreturnType functionName(type param1, type param2) { ... return value; }\nvoid swapRef(int &a, int &b);                                // reference parameters`,
        },
        intuition:
          "Function ek chhoti machine hai: input do, kaam karo, output lo. Pass by value mein machine ko original ki photocopy milti hai, isliye original safe rehta hai. Pass by reference mein original hi mil jaata hai, isliye swap jaise kaam possible hote hain.",
        examples: [
          {
            title: "Example 6: Reference variable",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 5;\n    int &temp = a;\n    temp++;\n    cout << "a = " << a << ", temp = " << temp << endl;\n    cout << "Same address? " << (&a == &temp) << endl;\n    return 0;\n}`,
            output: `a = 6, temp = 6\nSame address? 1`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m7-mcq13",
            number: 13,
            difficulty: "Basic",
            question: "int &temp = a; means:",
            options: [
              "temp is a copy of a",
              "temp is another name for a",
              "temp is a pointer to a",
              "temp is a constant",
            ],
            correctIndex: 1,
            explanation: "temp is an alias sharing the exact same memory address as a.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m7-cq6",
            number: 6,
            question: "What is a reference parameter?",
            answer: "A parameter that is another name for the caller's variable, so changes affect the original.",
          },
        ],
      },
    ],
    keyPoints: [
      "A function must be declared before it is called.",
      "Pass by value copies; pass by reference works on the original.",
      "Default arguments must be the rightmost parameters.",
      "Overloading is decided by parameter count and types, not by return type.",
      "Local variables live only during the function call.",
      "Every recursive function needs a base case.",
    ],
    commonMistakes: [
      "Calling a function before declaring it.",
      "Forgetting return in a non-void function.",
      "Expecting a value-parameter change to affect the caller.",
      "Missing the base case in recursion.",
      "Placing default arguments before non-default ones.",
    ],
    assignment:
      "Build a small math library with functions for power, factorial, prime check, GCD and Fibonacci. Call each of them from main with user input and print the results neatly.",
  },

  {
    id: "cpp-mod-08",
    number: 8,
    slugPrefix: "08_Arrays (1D, 2D and Passing to Functions)",
    title: "Arrays (1D, 2D and Passing to Functions)",
    topicsCoveredSummary: "Arrays, indexing, 2D arrays, passing arrays to functions",
    learningObjectives: [
      "Declare, initialise and traverse one-dimensional arrays.",
      "Work with two-dimensional arrays (matrices).",
      "Pass arrays to functions.",
      "Avoid out-of-bounds access.",
    ],
    topics: [
      {
        code: "8.1",
        title: "What is an array?",
        paragraphs: [
          "An array stores a fixed number of elements of the same type in contiguous memory. Declaration: int marks[5];. Initialisation: int marks[5] = {90, 80, 70, 60, 50};. Elements are accessed by index starting at 0, so marks[0] is first and marks[4] is last for size 5.",
        ],
        mcqs: [
          {
            id: "cpp-m8-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "Index of the first element:",
            options: ["1", "0", "-1", "Depends"],
            correctIndex: 1,
            explanation: "C++ uses 0-based indexing.",
          },
          {
            id: "cpp-m8-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "int a[5]; has valid indexes:",
            options: ["1 to 5", "0 to 5", "0 to 4", "1 to 4"],
            correctIndex: 2,
            explanation: "Valid indexes for size n run from 0 to n - 1 (0 to 4).",
          },
          {
            id: "cpp-m8-mcq3",
            number: 3,
            difficulty: "Basic",
            question: "Array elements are stored:",
            options: ["Randomly", "In contiguous memory", "In a tree", "In a file"],
            correctIndex: 1,
            explanation: "Array elements sit side by side in contiguous memory blocks.",
          },
          {
            id: "cpp-m8-mcq4",
            number: 4,
            difficulty: "Basic",
            question: "int m[3][4] has how many elements?",
            options: ["7", "12", "3", "4"],
            correctIndex: 1,
            explanation: "3 rows x 4 columns = 12 elements.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m8-cq1",
            number: 1,
            question: "What is an array?",
            answer: "A fixed-size collection of elements of the same type stored in contiguous memory.",
          },
          {
            id: "cpp-m8-cq2",
            number: 2,
            question: "How is a 2D array stored in memory?",
            answer: "Row by row in contiguous memory (row-major order).",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m8-code1",
            number: 1,
            difficulty: "Medium",
            prompt: "Count how many times a given number occurs in an array.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[6] = {2, 5, 2, 8, 2, 9}, x = 2, cnt = 0;\n    for (int i = 0; i < 6; i++) if (a[i] == x) cnt++;\n    cout << cnt << endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "8.2",
        title: "Traversal and common operations",
        paragraphs: [
          "Use a for loop with i from 0 to size - 1 to read, print, sum, find max/min, search or reverse. The element count of an array declared in the same scope is sizeof(arr) / sizeof(arr[0]). Partial initialisation fills remaining elements with zero (int a[5] = {1};).",
        ],
        examples: [
          {
            title: "Example 1: Sum, maximum and minimum",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int arr[6] = {12, 45, 7, 89, 23, 56};\n    int n = sizeof(arr) / sizeof(arr[0]);\n    int sum = 0, mx = arr[0], mn = arr[0];\n    for (int i = 0; i < n; i++) {\n        sum += arr[i];\n        if (arr[i] > mx) mx = arr[i];\n        if (arr[i] < mn) mn = arr[i];\n    }\n    cout << "Count = " << n << endl;\n    cout << "Sum = " << sum << ", Max = " << mx << ", Min = " << mn << endl;\n    cout << "Average = " << (double)sum / n << endl;\n    return 0;\n}`,
            output: `Count = 6\nSum = 232, Max = 89, Min = 7\nAverage = 38.6667`,
          },
          {
            title: "Example 2: Taking array input (input: 5 elements)",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n; cout << "How many numbers? "; cin >> n;\n    int a[100];\n    for (int i = 0; i < n; i++) cin >> a[i];\n    cout << "Reversed: ";\n    for (int i = n - 1; i >= 0; i--) cout << a[i] << " ";\n    cout << endl;\n    return 0;\n}`,
            input: `5\n10 20 30 40 50`,
            output: `How many numbers? Reversed: 50 40 30 20 10 `,
          },
          {
            title: "Example 3: 2D array (matrix)",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    for (int i = 0; i < 2; i++) {\n        int rowSum = 0;\n        for (int j = 0; j < 3; j++) {\n            cout << m[i][j] << " ";\n            rowSum += m[i][j];\n        }\n        cout << "| row sum = " << rowSum << endl;\n    }\n    return 0;\n}`,
            output: `1 2 3 | row sum = 6\n4 5 6 | row sum = 15`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m8-mcq5",
            number: 5,
            difficulty: "Basic",
            question: "Number of elements in int arr[8] can be found by:",
            options: ["sizeof(arr)", "sizeof(arr) / sizeof(arr[0])", "len(arr)", "arr.size"],
            correctIndex: 1,
            explanation: "Dividing total byte size by single-element byte size yields element count.",
          },
          {
            id: "cpp-m8-mcq6",
            number: 6,
            difficulty: "Basic",
            question: "Which loop style is best for printing all elements?",
            options: ["for with index", "goto", "switch", "none"],
            correctIndex: 0,
            explanation: "A standard for loop (or range-based for) cleanly traverses array elements.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m8-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Find the largest and smallest element of an array.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { int a[5] = {4, 9, 1, 7, 3}; /* find min & max */ return 0; }`,
          },
          {
            id: "cpp-m8-code3",
            number: 3,
            difficulty: "Easy",
            prompt: "Print the sum and average of array elements.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { int a[4] = {10, 20, 30, 40}; return 0; }`,
          },
          {
            id: "cpp-m8-code4",
            number: 4,
            difficulty: "Easy",
            prompt: "Reverse an array in place.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { int a[5] = {1, 2, 3, 4, 5}, l = 0, r = 4; while (l < r) swap(a[l++], a[r--]); return 0; }`,
          },
          {
            id: "cpp-m8-code5",
            number: 5,
            difficulty: "Medium",
            prompt: "Find the second largest element in one pass.",
            starterCode: `#include <iostream>\n#include <climits>\nusing namespace std;\n\nint main() { int a[5] = {12, 35, 1, 10, 34}; return 0; }`,
          },
          {
            id: "cpp-m8-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Add two matrices and transpose a 3 by 3 matrix.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { int m[3][3] = {{1,2,3},{4,5,6},{7,8,9}}; return 0; }`,
          },
          {
            id: "cpp-m8-code7",
            number: 7,
            difficulty: "Hard",
            prompt: "Rotate an array by k positions using O(1) extra space.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { /* reverse three segments */ return 0; }`,
          },
          {
            id: "cpp-m8-code8",
            number: 8,
            difficulty: "Medium",
            prompt: "Write a function that takes a 2D array and returns the sum of its diagonal.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint diagSum(int m[][3], int n) { int s = 0; for (int i = 0; i < n; i++) s += m[i][i]; return s; }\nint main() { return 0; }`,
          },
          {
            id: "cpp-m8-code9",
            number: 9,
            difficulty: "Hard",
            prompt: "Rotate an N x N matrix by 90 degrees in place.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { /* transpose then reverse each row */ return 0; }`,
          },
        ],
      },
      {
        code: "8.3",
        title: "Out-of-bounds access",
        paragraphs: [
          "C++ does not check bounds. Reading or writing arr[10] for a size-5 array is undefined behaviour: it may print garbage, corrupt other variables or crash. Always keep the index between 0 and size - 1.",
        ],
        mcqs: [
          {
            id: "cpp-m8-mcq7",
            number: 7,
            difficulty: "Basic",
            question: "What does int a[5] = {1}; store in a[3]?",
            options: ["1", "Garbage", "0", "Error"],
            correctIndex: 2,
            explanation: "Partial brace-initialisation zero-fills all remaining elements.",
          },
          {
            id: "cpp-m8-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "Accessing a[10] when size is 5 is:",
            options: ["A compile error always", "Undefined behaviour", "Safe", "Returns 0"],
            correctIndex: 1,
            explanation: "C++ performs no automatic bounds check; out-of-range indexing is UB.",
          },
          {
            id: "cpp-m8-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "Time to access arr[i] is:",
            options: ["O(n)", "O(log n)", "O(1)", "O(n squared)"],
            correctIndex: 2,
            explanation: "Contiguous layout allows direct address arithmetic base + i * sizeof(elem) in O(1).",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m8-cq3",
            number: 3,
            question: "What happens on an out-of-bounds access?",
            answer: "Undefined behaviour: garbage values, memory corruption or a crash.",
          },
        ],
      },
      {
        code: "8.4",
        title: "Two-dimensional arrays",
        paragraphs: [
          "A 2D array is an array of arrays: int m[3][4]; has 3 rows and 4 columns. Access with m[row][col]. Use nested loops to traverse. Row-wise traversal is cache friendly.",
        ],
      },
      {
        code: "8.5",
        title: "Arrays and functions",
        paragraphs: [
          "When an array is passed to a function it decays to a pointer to its first element, so the function can change the original array and does not know its size. Pass the size as a separate parameter: void printArray(int arr[], int n).",
        ],
        mcqs: [
          {
            id: "cpp-m8-mcq10",
            number: 10,
            difficulty: "Basic",
            question: "A function receiving an array parameter can:",
            options: ["Not change it", "Change the original", "Only read", "Delete it"],
            correctIndex: 1,
            explanation: "Array decay passes the base memory address, so writes mutate the caller's array.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m8-cq4",
            number: 4,
            question: "Why must the size be passed to a function with the array?",
            answer: "The array decays to a pointer, which carries no size information.",
          },
        ],
      },
      {
        code: "8.6",
        title: "Passing 2D arrays to functions",
        paragraphs: [
          "A 2D array is passed with its column size specified, because the compiler needs the column count to compute the position of each element: void printMatrix(int arr[][3], int rows). Only the first dimension can be left empty.",
        ],
        syntax: {
          title: "Array forms",
          code: `type name[size];\ntype name[size] = {v1, v2, v3};\ntype matrix[rows][cols];\nvoid fn(int arr[], int n);`,
        },
        intuition:
          "Array ek line mein rakhe dibbon jaisa hai, har dibba index se milta hai. Index 0 se shuru hota hai, isliye size 5 wale array ka last valid index 4 hai. 5 par jaoge to garbage ya crash milega.",
        examples: [
          {
            title: "Example 4: Passing an array to functions",
            code: `#include <iostream>\nusing namespace std;\n\nvoid printArray(int arr[], int n) {\n    for (int i = 0; i < n; i++) cout << arr[i] << " ";\n    cout << endl;\n}\nvoid doubleAll(int arr[], int n) {\n    for (int i = 0; i < n; i++) arr[i] *= 2;\n}\nint main() {\n    int a[4] = {1, 2, 3, 4};\n    printArray(a, 4);\n    doubleAll(a, 4);\n    printArray(a, 4);\n    return 0;\n}`,
            output: `1 2 3 4 \n2 4 6 8 `,
          },
          {
            title: "Example 5: Passing a 2D array to a function",
            code: `#include <iostream>\nusing namespace std;\n\nvoid printMatrix(int arr[][3], int rows) {\n    for (int i = 0; i < rows; i++) {\n        for (int j = 0; j < 3; j++) cout << arr[i][j] << " ";\n        cout << endl;\n    }\n}\nint main() {\n    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    printMatrix(m, 2);\n    return 0;\n}`,
            output: `1 2 3 \n4 5 6 `,
          },
        ],
        mcqs: [
          {
            id: "cpp-m8-mcq11",
            number: 11,
            difficulty: "Basic",
            question: "When passing a 2D array to a function, which size must be specified?",
            options: ["Row size", "Column size", "Neither", "Total elements only"],
            correctIndex: 1,
            explanation: "The compiler needs the column count to compute row strides.",
          },
          {
            id: "cpp-m8-mcq12",
            number: 12,
            difficulty: "Basic",
            question: "Arrays are passed to functions as:",
            options: ["A full copy", "The base address", "A string", "A reference to nothing"],
            correctIndex: 1,
            explanation: "An array argument decays into a pointer to element 0.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m8-cq5",
            number: 5,
            question: "Why do arrays start at index 0?",
            answer: "The index is an offset from the start address, so the first element has offset 0.",
          },
          {
            id: "cpp-m8-cq6",
            number: 6,
            question: "Why must the column size be given for a 2D array parameter?",
            answer: "The compiler needs it to calculate where each row starts in memory.",
          },
        ],
      },
    ],
    keyPoints: [
      "Array indexes run from 0 to size - 1.",
      "There is no bounds checking: out-of-range access is undefined behaviour.",
      "An array passed to a function can be modified by that function.",
      "Pass the size separately; the function cannot compute it.",
      "Elements are stored contiguously, so access by index is O(1).",
      "Large arrays should be declared globally or on the heap to avoid stack overflow.",
    ],
    commonMistakes: [
      "Using arr[size] as the last element.",
      "Using sizeof(arr) inside a function to find the element count.",
      "Not initialising the array and reading garbage.",
      "Declaring the array size with a runtime variable on compilers that do not allow it.",
      "Forgetting to swap rows and columns correctly in matrix loops.",
    ],
    assignment:
      "Read the marks of n students into an array and print the average, highest, lowest, and how many students scored above the average. Then print the marks in reverse order.",
  },

  {
    id: "cpp-mod-09",
    number: 9,
    slugPrefix: "09_Character Arrays, ASCII & Strings",
    title: "Character Arrays, ASCII & Strings",
    topicsCoveredSummary: "Char arrays and null character, ASCII values, std::string and its functions",
    learningObjectives: [
      "Create and manipulate std::string objects.",
      "Read single words and full lines of text.",
      "Use common string functions (length, find, substr, append, erase).",
      "Traverse strings to count, reverse and compare.",
    ],
    topics: [
      {
        code: "9.1",
        title: "What is a string?",
        paragraphs: [
          "A string is a sequence of characters. In C++ the string class from <string> manages memory for you, grows automatically and offers many helper functions. Declaration: string s = \"Hello\";. Strings use double quotes; single characters use single quotes.",
        ],
        mcqs: [
          {
            id: "cpp-m9-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "Which header declares the string class?",
            options: ["<cstring>", "<string>", "<str>", "<chars>"],
            correctIndex: 1,
            explanation: "std::string lives in <string>.",
          },
          {
            id: "cpp-m9-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "Which literal is valid for a single character?",
            options: ['"a"', "'a'", "`a`", "(a)"],
            correctIndex: 1,
            explanation: "Single quotes denote a single char literal.",
          },
          {
            id: "cpp-m9-mcq3",
            number: 3,
            difficulty: "Basic",
            question: 'What is s[0] for s = "Hello"?',
            options: ["H", "e", "Hello", "0"],
            correctIndex: 0,
            explanation: "Index 0 holds the first character 'H'.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m9-cq1",
            number: 1,
            question: "Difference between std::string and a char array?",
            answer: "string manages its own memory and offers many functions; a char array has a fixed size and needs <cstring> functions.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m9-code1",
            number: 1,
            difficulty: "Medium",
            prompt: "Count how many times a character appears in a string.",
            starterCode: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() { string s = "banana"; char target = 'a'; int c = 0; for (char ch : s) if (ch == target) c++; cout << c << endl; return 0; }`,
          },
        ],
      },
      {
        code: "9.2",
        title: "Operations",
        paragraphs: [
          "+ and += join strings. length() or size() gives the number of characters. empty() tests for an empty string. Comparison with ==, !=, <, > works directly. Useful functions: substr(pos, len), find(text) (returns string::npos when absent), append(), insert(), erase(), replace(), push_back() and pop_back().",
        ],
        examples: [
          {
            title: "Example 1: Basic string operations",
            code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string s = "Hello";\n    string t = s + " World";\n    cout << t << endl;\n    cout << "Length: " << t.length() << endl;\n    cout << "First char: " << t[0] << endl;\n    cout << "Position of World: " << t.find("World") << endl;\n    cout << "Substring: " << t.substr(0, 5) << endl;\n    t.append("!");\n    t.replace(0, 5, "Hi");\n    cout << t << endl;\n    if (t.find("Python") == string::npos) cout << "Python not found" << endl;\n    cout << (string("apple") < string("banana")) << endl;\n    return 0;\n}`,
            output: `Hello World\nLength: 11\nFirst char: H\nPosition of World: 6\nSubstring: Hello\nHi World!\nPython not found\n1`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m9-mcq4",
            number: 4,
            difficulty: "Basic",
            question: 'string s = "abc"; s.length() is:',
            options: ["2", "3", "4", "0"],
            correctIndex: 1,
            explanation: '"abc" contains 3 characters.',
          },
          {
            id: "cpp-m9-mcq5",
            number: 5,
            difficulty: "Basic",
            question: "find() returns what when nothing is found?",
            options: ["-1", "0", "string::npos", "false"],
            correctIndex: 2,
            explanation: "Always compare the result of find() against string::npos.",
          },
          {
            id: "cpp-m9-mcq6",
            number: 6,
            difficulty: "Basic",
            question: 'What does s.substr(1, 3) return for s = "abcdef"?',
            options: ["abc", "bcd", "bcde", "cde"],
            correctIndex: 1,
            explanation: "Starts at index 1 ('b') with length 3 -> \"bcd\".",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m9-cq2",
            number: 2,
            question: "What is string::npos?",
            answer: "A special constant meaning 'not found' returned by find().",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m9-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Print the length of a string and its first and last character.",
            starterCode: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() { string s; cin >> s; cout << s.length() << " " << s.front() << " " << s.back() << endl; return 0; }`,
          },
          {
            id: "cpp-m9-code3",
            number: 3,
            difficulty: "Medium",
            prompt: "Check whether a string is a palindrome.",
            starterCode: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() { string s; cin >> s; /* two pointers */ return 0; }`,
          },
          {
            id: "cpp-m9-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Reverse the words of a sentence.",
            starterCode: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() { /* reverse whole line then each word */ return 0; }`,
          },
          {
            id: "cpp-m9-code5",
            number: 5,
            difficulty: "Hard",
            prompt: "Check whether two strings are anagrams in O(n).",
            starterCode: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() { /* 26-element frequency array */ return 0; }`,
          },
        ],
      },
      {
        code: "9.3",
        title: "Reading strings",
        paragraphs: [
          "cin >> s stops at the first whitespace, so \"Divya Dwivedi\" gives only \"Divya\". getline(cin, s) reads the full line. If a number was read with cin just before, call cin.ignore() to remove the leftover newline before getline.",
        ],
        examples: [
          {
            title: "Example 2: Reading a full line (input: 5, then Divya Dwivedi)",
            code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    int roll; string name;\n    cout << "Enter roll number: "; cin >> roll;\n    cin.ignore();\n    cout << "Enter full name: "; getline(cin, name);\n    cout << roll << " - " << name << endl;\n    return 0;\n}`,
            input: `5\nDivya Dwivedi`,
            output: `Enter roll number: Enter full name: 5 - Divya Dwivedi`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m9-mcq7",
            number: 7,
            difficulty: "Basic",
            question: "Which function reads a full line?",
            options: ["cin", "getline", "gets", "scanf"],
            correctIndex: 1,
            explanation: "getline(cin, str) reads until newline.",
          },
          {
            id: "cpp-m9-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "C-style strings end with:",
            options: ["newline", "'\\0'", "space", "EOF"],
            correctIndex: 1,
            explanation: "The null terminator '\\0' marks the end of a C-style char array.",
          },
          {
            id: "cpp-m9-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "Which is true about cin >> s with input 'good morning'?",
            options: ["s = good morning", "s = good", "s = morning", "error"],
            correctIndex: 1,
            explanation: "cin stops at the space after \"good\".",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m9-cq3",
            number: 3,
            question: "Why does cin >> name miss the surname?",
            answer: "cin stops reading at whitespace.",
          },
        ],
      },
      {
        code: "9.4",
        title: "C-style strings",
        paragraphs: [
          "A C-style string is a char array ending with the null character '\\0'. Functions from <cstring> such as strlen, strcpy, strcmp and strcat work on them. std::string is safer and easier, so prefer it, but you will meet char arrays in older code and interviews.",
        ],
        examples: [
          {
            title: "Example 4: C-style strings",
            code: `#include <iostream>\n#include <cstring>\nusing namespace std;\n\nint main() {\n    char name[20] = "Divya";\n    cout << "Length: " << strlen(name) << endl;\n    strcat(name, "D");\n    cout << name << endl;\n    cout << strcmp("abc", "abc") << endl;\n    return 0;\n}`,
            output: `Length: 5\nDivyaD\n0`,
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m9-cq4",
            number: 4,
            question: "How do you check if two strings are anagrams?",
            answer: "Sort both and compare, or compare character frequency counts.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m9-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Count characters in a char array without using strlen by scanning for the null character.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { char s[] = "Hello"; int len = 0; while (s[len] != '\\0') len++; cout << len << endl; return 0; }`,
          },
        ],
      },
      {
        code: "9.5",
        title: "Looping over a string",
        paragraphs: [
          "Use for (int i = 0; i < s.length(); i++) or a range-based loop for (char c : s). Common tasks: counting vowels, reversing, checking palindromes, converting case with toupper() and tolower() from <cctype>.",
        ],
        examples: [
          {
            title: "Example 3: Vowel count, reverse and palindrome (input: madam)",
            code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string s; cin >> s;\n    int vowels = 0;\n    for (char c : s) if (c=='a'||c=='e'||c=='i'||c=='o'||c=='u') vowels++;\n    cout << "Vowels: " << vowels << endl;\n    string rev = "";\n    for (int i = s.length() - 1; i >= 0; i--) rev += s[i];\n    cout << "Reverse: " << rev << endl;\n    cout << (s == rev ? "Palindrome" : "Not a palindrome") << endl;\n    return 0;\n}`,
            input: `madam`,
            output: `Vowels: 2\nReverse: madam\nPalindrome`,
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m9-cq5",
            number: 5,
            question: "How do you convert a string to uppercase?",
            answer: "Loop over it and apply toupper() to each character.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m9-code7",
            number: 7,
            difficulty: "Easy",
            prompt: "Count the vowels and consonants in a string.",
            starterCode: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() { string s; getline(cin, s); return 0; }`,
          },
        ],
      },
      {
        code: "9.6",
        title: "Character arrays and the null character",
        paragraphs: [
          "A character array stores characters in contiguous memory and must end with the null character '\\0' (ASCII value 0) to mark where the string stops. cout prints a char array until it reaches the null character.",
        ],
        examples: [
          {
            title: "Example 5: Null character and ASCII",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    char name[6] = {'D', 'i', 'v', 'y', 'a', '\\0'};\n    cout << name << endl;\n    char word[10] = "Hello";\n    cout << word << " | code after last letter: " << (int)word[5] << endl;\n    for (char c = 'A'; c <= 'E'; c++) cout << c << "=" << (int)c << " ";\n    cout << endl;\n    return 0;\n}`,
            output: `Divya\nHello | code after last letter: 0\nA=65 B=66 C=67 D=68 E=69 `,
          },
        ],
        mcqs: [
          {
            id: "cpp-m9-mcq10",
            number: 10,
            difficulty: "Basic",
            question: 'Output of cout << (string("a") + "b");',
            options: ["a b", "ab", "b", "error"],
            correctIndex: 1,
            explanation: "Concatenates \"a\" and \"b\" into \"ab\".",
          },
          {
            id: "cpp-m9-mcq11",
            number: 11,
            difficulty: "Basic",
            question: "A char array representing a string must end with:",
            options: ["Space", "'\\0'", "newline", "'e'"],
            correctIndex: 1,
            explanation: "Every valid C-string requires a trailing '\\0' sentinel.",
          },
          {
            id: "cpp-m9-mcq12",
            number: 12,
            difficulty: "Basic",
            question: "ASCII value of 'A' is:",
            options: ["97", "65", "48", "0"],
            correctIndex: 1,
            explanation: "'A' is 65, 'a' is 97, and '0' is 48 in ASCII.",
          },
          {
            id: "cpp-m9-mcq13",
            number: 13,
            difficulty: "Basic",
            question: "cout prints a char array until:",
            options: ["Its size", "The null character", "A space", "A newline"],
            correctIndex: 1,
            explanation: "Output stops immediately when '\\0' is encountered.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m9-cq6",
            number: 6,
            question: "What is the null character?",
            answer: "'\\0', the character with ASCII value 0 that marks the end of a C-style string.",
          },
        ],
      },
      {
        code: "9.7",
        title: "ASCII values",
        paragraphs: [
          "Characters are stored internally as integers: 'A' is 65, 'a' is 97 and '0' is 48. Casting a char to int shows the code, and looping from 'A' to 'Z' walks through the alphabet. Lowercase and uppercase letters differ by 32.",
        ],
        syntax: {
          title: "String forms",
          code: `string s = "text";\ns.length();  s[i];  s + t;  s.substr(pos, len);  s.find("x");\ngetline(cin, s);\nchar name[20] = "abc";     // C-style string`,
        },
        intuition:
          "Pehle strings char array ki tarah handle karni padti thi, ab string class sab khud sambhal leti hai. cin >> sirf ek word leta hai kyunki space par ruk jaata hai, poori line chahiye to getline use karo.",
        codingQuestions: [
          {
            id: "cpp-m9-code8",
            number: 8,
            difficulty: "Easy",
            prompt: "Convert a string to uppercase and then to lowercase.",
            starterCode: `#include <iostream>\n#include <cctype>\n#include <string>\nusing namespace std;\n\nint main() { string s = "Hello"; for (char &c : s) c = toupper(c); cout << s << endl; return 0; }`,
          },
          {
            id: "cpp-m9-code9",
            number: 9,
            difficulty: "Easy",
            prompt: "Print the ASCII values of A to Z.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { for (char c = 'A'; c <= 'Z'; c++) cout << c << ":" << (int)c << " "; return 0; }`,
          },
        ],
      },
    ],
    keyPoints: [
      "Use double quotes for strings and single quotes for characters.",
      "length() and size() are identical.",
      "find() returns string::npos when the text is missing; compare with string::npos, not with -1.",
      "cin >> reads one word; getline reads the whole line.",
      "After cin >> number, call cin.ignore() before getline.",
      "std::string compares with ==, while C-style strings need strcmp.",
    ],
    commonMistakes: [
      "Using single quotes for a multi-character string.",
      "Forgetting #include <string> on some compilers.",
      "Comparing C-style strings with == (compares addresses).",
      "Reading beyond s.length() - 1.",
      "Mixing cin >> and getline without cin.ignore().",
    ],
    assignment:
      "Read a full sentence and print: the number of words, the number of characters without spaces, the sentence in uppercase, and the sentence with its words in reverse order.",
  },

  {
    id: "cpp-mod-10",
    number: 10,
    slugPrefix: "10_Pointers, Stack & Heap Memory, Dynamic Allocation",
    title: "Pointers, Stack & Heap Memory, Dynamic Allocation",
    topicsCoveredSummary:
      "Pointers, address-of and dereference operators, stack vs heap memory, new and delete, dynamic arrays",
    learningObjectives: [
      "Explain memory addresses and the & and * operators.",
      "Declare and use pointers, including pointers to array elements.",
      "Differentiate pointers and references.",
      "Allocate and free memory with new and delete.",
    ],
    topics: [
      {
        code: "10.1",
        title: "Memory and addresses",
        paragraphs: [
          "Every variable lives at a memory address. The address-of operator & gives that address: &x. A pointer is a variable that stores an address. Declaration: int *p = &x; means p is a pointer to int and holds the address of x.",
        ],
        mcqs: [
          {
            id: "cpp-m10-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "Which operator gives the address of a variable?",
            options: ["*", "&", "->", "%"],
            correctIndex: 1,
            explanation: "&var returns the memory address of var.",
          },
          {
            id: "cpp-m10-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "int *p; (uninitialised) holds:",
            options: ["nullptr", "0", "A garbage address", "The value 0"],
            correctIndex: 2,
            explanation: "Uninitialised local pointers hold indeterminate garbage addresses (wild pointer).",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m10-cq1",
            number: 1,
            question: "What is a pointer?",
            answer: "A variable that stores the memory address of another variable.",
          },
          {
            id: "cpp-m10-cq2",
            number: 2,
            question: "What is a dangling pointer?",
            answer: "A pointer that still holds the address of memory that has been freed or gone out of scope.",
          },
        ],
      },
      {
        code: "10.2",
        title: "Dereferencing",
        paragraphs: [
          "The dereference operator * accesses the value stored at the address held by a pointer. *p reads x, and *p = 20; changes x. Be careful: * in a declaration means 'pointer type', while * in an expression means 'value at'.",
        ],
        examples: [
          {
            title: "Example 1: Address, dereference and modification",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int x = 10;\n    int *p = &x;\n    cout << "x = " << x << ", *p = " << *p << endl;\n    cout << "p holds the address of x? " << (p == &x) << endl;\n    *p = 20;\n    cout << "x after *p = 20: " << x << endl;\n    int *q = nullptr;\n    if (q == nullptr) cout << "q points to nothing" << endl;\n    return 0;\n}`,
            output: `x = 10, *p = 10\np holds the address of x? 1\nx after *p = 20: 20\nq points to nothing`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m10-mcq3",
            number: 3,
            difficulty: "Basic",
            question: "If int *p = &x; then *p is:",
            options: ["The address of x", "The value of x", "The size of x", "The address of p"],
            correctIndex: 1,
            explanation: "*p dereferences p to yield the value stored at x.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m10-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Print a variable's value through a pointer and change it through the pointer.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { int x = 5, *p = &x; cout << *p << endl; *p = 42; cout << x << endl; return 0; }`,
          },
          {
            id: "cpp-m10-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Swap two numbers using pointers.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nvoid swapPtr(int *a, int *b) { int t = *a; *a = *b; *b = t; }\nint main() { int x = 3, y = 7; swapPtr(&x, &y); cout << x << " " << y << endl; return 0; }`,
          },
        ],
      },
      {
        code: "10.3",
        title: "nullptr and safety",
        paragraphs: [
          "A pointer that points nowhere should be set to nullptr (C++11). Dereferencing nullptr or an uninitialised pointer crashes the program. Always initialise pointers and check for nullptr before use.",
        ],
        mcqs: [
          {
            id: "cpp-m10-mcq4",
            number: 4,
            difficulty: "Basic",
            question: "The keyword for an empty pointer in modern C++:",
            options: ["0.0", "NULLPTR", "nullptr", "void"],
            correctIndex: 2,
            explanation: "nullptr is type-safe and preferred since C++11.",
          },
        ],
      },
      {
        code: "10.4",
        title: "Pointer arithmetic and arrays",
        paragraphs: [
          "An array name is the address of its first element, so int *p = arr; works. p + 1 moves to the next element (it advances by sizeof(int) bytes), and *(p + i) equals arr[i]. Pointer arithmetic lets you walk through arrays without indexes.",
        ],
        examples: [
          {
            title: "Example 2: Pointers and arrays",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int arr[5] = {10, 20, 30, 40, 50};\n    int *p = arr;\n    cout << *p << " " << *(p + 1) << " " << p[2] << endl;\n    p++;\n    cout << "After p++: " << *p << endl;\n    for (int *q = arr; q < arr + 5; q++) cout << *q << " ";\n    cout << endl;\n    return 0;\n}`,
            output: `10 20 30\nAfter p++: 20\n10 20 30 40 50 `,
          },
        ],
        mcqs: [
          {
            id: "cpp-m10-mcq5",
            number: 5,
            difficulty: "Basic",
            question: "p + 1 for an int pointer typically moves the address by:",
            options: ["1 byte", "2 bytes", "4 bytes", "8 bytes always"],
            correctIndex: 2,
            explanation: "Pointer arithmetic scales by sizeof(pointed-to-type), typically 4 bytes for int.",
          },
          {
            id: "cpp-m10-mcq6",
            number: 6,
            difficulty: "Basic",
            question: "arr[i] is equivalent to:",
            options: ["*(arr + i)", "&(arr + i)", "arr * i", "arr & i"],
            correctIndex: 0,
            explanation: "Subscript indexing arr[i] is defined as *(arr + i).",
          },
          {
            id: "cpp-m10-mcq7",
            number: 7,
            difficulty: "Basic",
            question: "The -> operator is used with:",
            options: ["Objects", "Pointers to objects", "Arrays", "Strings"],
            correctIndex: 1,
            explanation: "ptr->member dereferences the pointer and accesses the member.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m10-code3",
            number: 3,
            difficulty: "Easy",
            prompt: "Traverse an array and print its elements using pointer arithmetic.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { int a[4] = {1,2,3,4}; for (int *p = a; p < a + 4; p++) cout << *p << " "; return 0; }`,
          },
          {
            id: "cpp-m10-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Find the sum and maximum of an array using only pointers.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { int a[4] = {4, 9, 2, 7}, s = 0, mx = *a; for (int *p = a; p < a + 4; p++) { s += *p; if (*p > mx) mx = *p; } cout << s << " " << mx; return 0; }`,
          },
          {
            id: "cpp-m10-code5",
            number: 5,
            difficulty: "Hard",
            prompt: "Reverse an array in place using two pointers (start and end).",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { int a[5] = {1,2,3,4,5}, *l = a, *r = a + 4; while (l < r) { int t = *l; *l = *r; *r = t; l++; r--; } return 0; }`,
          },
        ],
      },
      {
        code: "10.5",
        title: "References",
        paragraphs: [
          "A reference (int &r = x;) is another name for an existing variable. It must be initialised, cannot be re-pointed to another variable and cannot be null. Pointers can be reassigned, can be null and support arithmetic.",
        ],
        examples: [
          {
            title: "Example 3: Swap with pointers and a reference alias",
            code: `#include <iostream>\nusing namespace std;\n\nvoid swapPtr(int *a, int *b) { int t = *a; *a = *b; *b = t; }\nint main() {\n    int x = 3, y = 9;\n    swapPtr(&x, &y);\n    cout << "After swap: " << x << " " << y << endl;\n    int &r = x;\n    r = 100;\n    cout << "x after r = 100: " << x << endl;\n    return 0;\n}`,
            output: `After swap: 9 3\nx after r = 100: 100`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m10-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "Which is true about references?",
            options: [
              "They can be null",
              "They must be initialised",
              "They can be re-pointed",
              "They support arithmetic",
            ],
            correctIndex: 1,
            explanation: "References must bind to an existing object at declaration and cannot be reseated.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m10-cq3",
            number: 3,
            question: "What is the difference between a pointer and a reference?",
            answer: "A reference is an alias that must be initialised and cannot change or be null; a pointer can be reassigned, null and used with arithmetic.",
          },
        ],
      },
      {
        code: "10.6",
        title: "Dynamic memory",
        paragraphs: [
          "new allocates memory on the heap at run time and returns its address: int *p = new int; or int *a = new int[n];. The programmer must release it: delete p; and delete[] a;. Forgetting to delete causes a memory leak; deleting twice or using memory after delete is a serious bug. After deleting, set the pointer to nullptr.",
        ],
        examples: [
          {
            title: "Example 4: Dynamic memory with new and delete",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int *p = new int;\n    *p = 42;\n    cout << "Single value: " << *p << endl;\n    delete p; p = nullptr;\n\n    int n = 4;\n    int *a = new int[n];\n    for (int i = 0; i < n; i++) a[i] = (i + 1) * 10;\n    for (int i = 0; i < n; i++) cout << a[i] << " ";\n    cout << endl;\n    delete[] a; a = nullptr;\n    return 0;\n}`,
            output: `Single value: 42\n10 20 30 40 `,
          },
        ],
        mcqs: [
          {
            id: "cpp-m10-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "A memory leak occurs when:",
            options: [
              "delete is used twice",
              "Allocated memory is never freed",
              "A pointer is null",
              "A reference is used",
            ],
            correctIndex: 1,
            explanation: "Leaks happen when heap memory allocated with new is lost/never deleted.",
          },
        ],
      },
      {
        code: "10.7",
        title: "Stack memory vs heap memory",
        paragraphs: [
          "Stack memory is allocated automatically for local variables and function calls; its size is fixed and it is managed by the system. Heap memory is dynamic: you request it at run time with new and must release it yourself with delete.",
        ],
        syntax: {
          title: "Pointer forms",
          code: `int *p = &x;                 // pointer to x\n*p = 5;                      // change x through p\nint *a = new int[n];  delete[] a;\nint &r = x;                  // reference to x`,
        },
        intuition:
          "Variable ek ghar hai aur pointer us ghar ka address likha parcha. &x address deta hai, *p us address par jaakar andar ki value dikhata hai. Pointer ko galat address do to galat ghar ka darwaza khulega, isliye nullptr se shuru karo.",
        examples: [
          {
            title: "Example 5: Stack and heap side by side",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 5;                // stack: freed automatically\n    int *p = new int(8);      // heap: you must free it\n    cout << "stack a = " << a << ", heap value = " << *p << endl;\n    delete p;\n\n    int n = 3;\n    int *arr = new int[n]{1, 2, 3};\n    for (int i = 0; i < n; i++) cout << arr[i] << " ";\n    cout << endl;\n    delete[] arr;\n    return 0;\n}`,
            output: `stack a = 5, heap value = 8\n1 2 3 `,
          },
        ],
        mcqs: [
          {
            id: "cpp-m10-mcq10",
            number: 10,
            difficulty: "Basic",
            question: "Memory allocated with new int[10] is released using:",
            options: ["delete", "delete[]", "free", "remove"],
            correctIndex: 1,
            explanation: "Array allocations via new[] must always pair with delete[].",
          },
          {
            id: "cpp-m10-mcq11",
            number: 11,
            difficulty: "Basic",
            question: "Memory allocated with new comes from the:",
            options: ["Stack", "Heap", "Register", "Cache"],
            correctIndex: 1,
            explanation: "Dynamic allocations live on the heap / free store.",
          },
          {
            id: "cpp-m10-mcq12",
            number: 12,
            difficulty: "Basic",
            question: "Stack memory is managed by:",
            options: ["The programmer", "The system automatically", "The user", "delete"],
            correctIndex: 1,
            explanation: "The compiler/runtime automatically manages stack frames on function entry/exit.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m10-cq4",
            number: 4,
            question: "What is a memory leak?",
            answer: "Heap memory that was allocated but never freed, so it stays unusable until the program ends.",
          },
          {
            id: "cpp-m10-cq5",
            number: 5,
            question: "Stack vs heap?",
            answer: "Stack memory is automatic and fast for local variables; heap memory is allocated manually with new and must be freed with delete.",
          },
          {
            id: "cpp-m10-cq6",
            number: 6,
            question: "Stack vs heap in one line each?",
            answer: "Stack: automatic, fixed, fast, freed on scope exit. Heap: manual with new/delete, dynamic size, lives until freed.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m10-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Dynamically allocate an array of size n, fill it and print it, then free it.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { int n = 4, *a = new int[n]; for(int i=0;i<n;i++) a[i]=i+1; delete[] a; return 0; }`,
          },
          {
            id: "cpp-m10-code7",
            number: 7,
            difficulty: "Medium",
            prompt: "Create a dynamic array of size n read from the user, fill it with squares and free it correctly.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() { int n; cin >> n; int *a = new int[n]; for(int i=0;i<n;i++) a[i]=(i+1)*(i+1); delete[] a; return 0; }`,
          },
        ],
      },
    ],
    keyPoints: [
      "&x is the address of x; *p is the value at the address stored in p.",
      "p + 1 moves by sizeof(type) bytes, not by one byte.",
      "Always initialise pointers; use nullptr for 'no address'.",
      "A reference must be initialised once and can never be re-seated; a pointer can.",
      "Every new needs a delete, every new[] needs a delete[].",
      "An array name behaves like a pointer to its first element.",
    ],
    commonMistakes: [
      "Dereferencing an uninitialised or null pointer.",
      "Using memory after delete (dangling pointer).",
      "Forgetting delete (memory leak) or using delete instead of delete[].",
      "Confusing int *p, *p and &p in different contexts.",
      "Returning a pointer to a local variable from a function.",
    ],
    assignment:
      "Write a function that takes an array and its size and returns the sum, maximum and minimum through pointer or reference parameters. Test it on an array created with new[] and free it afterwards.",
  },

  {
    id: "cpp-mod-11",
    number: 11,
    slugPrefix: "11_Objects & Classes",
    title: "Objects & Classes",
    topicsCoveredSummary:
      "Object-oriented programming, classes, objects, access specifiers, encapsulation, member functions",
    learningObjectives: [
      "Explain the idea of object-oriented programming.",
      "Define a class and create objects.",
      "Use public and private access and write getters and setters.",
      "Define member functions inside and outside the class.",
    ],
    topics: [
      {
        code: "11.1",
        title: "Why OOP?",
        paragraphs: [
          "Procedural code treats data and functions separately. Object-oriented programming bundles data and the functions that work on it into one unit, which models real-world things (Student, BankAccount, Car) and makes large programs easier to organise. The four pillars are encapsulation, abstraction, inheritance and polymorphism.",
        ],
        mcqs: [
          {
            id: "cpp-m11-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "Hiding data behind functions is called:",
            options: ["Inheritance", "Encapsulation", "Overloading", "Casting"],
            correctIndex: 1,
            explanation: "Encapsulation bundles data and methods while restricting direct access.",
          },
          {
            id: "cpp-m11-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "Which is NOT one of the four OOP pillars?",
            options: ["Encapsulation", "Inheritance", "Polymorphism", "Compilation"],
            correctIndex: 3,
            explanation: "The four OOP pillars are encapsulation, abstraction, inheritance, and polymorphism.",
          },
          {
            id: "cpp-m11-mcq3",
            number: 3,
            difficulty: "Basic",
            question: "Which statement creates an object of class Car?",
            options: ["Car c;", "class c;", "new Car; only", "Car = c;"],
            correctIndex: 0,
            explanation: "Declaring Car c; instantiates a Car object on the stack.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m11-cq1",
            number: 1,
            question: "What is encapsulation?",
            answer: "Bundling data with its functions and restricting direct access to the data.",
          },
        ],
      },
      {
        code: "11.2",
        title: "Classes and objects",
        paragraphs: [
          "A class is a blueprint (a user-defined type). An object is a real instance created from that blueprint. A class contains data members (attributes) and member functions (behaviour). Syntax: class Name { access specifier: members; };. Do not forget the semicolon after the closing brace.",
        ],
        examples: [
          {
            title: "Example 1: A simple class and objects",
            code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Student {\npublic:\n    string name;\n    int roll;\n    float marks;\n    void display() {\n        cout << roll << " | " << name << " | " << marks << endl;\n    }\n};\n\nint main() {\n    Student s1;\n    s1.name = "Divya"; s1.roll = 1; s1.marks = 95.5;\n    s1.display();\n    Student s2 = {"Aman", 2, 88.0};\n    s2.display();\n    Student *ptr = &s1;\n    ptr->display();\n    return 0;\n}`,
            output: `1 | Divya | 95.5\n2 | Aman | 88\n1 | Divya | 95.5`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m11-mcq4",
            number: 4,
            difficulty: "Basic",
            question: "An object is:",
            options: ["A blueprint", "An instance of a class", "A function", "A header"],
            correctIndex: 1,
            explanation: "An object is an actual runtime instance of a class blueprint.",
          },
          {
            id: "cpp-m11-mcq5",
            number: 5,
            difficulty: "Basic",
            question: "Data members of two different objects:",
            options: ["Share one copy", "Have separate copies", "Are always equal", "Cannot exist"],
            correctIndex: 1,
            explanation: "Each instance owns its own non-static member variables.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m11-cq2",
            number: 2,
            question: "What is the difference between a class and an object?",
            answer: "A class defines the structure and behaviour; an object is an actual instance that occupies memory.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m11-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Create a Rectangle class with area() and perimeter() functions.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nclass Rectangle { public: int l, w; int area() { return l*w; } int perimeter() { return 2*(l+w); } };\nint main() { return 0; }`,
          },
          {
            id: "cpp-m11-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Create a Book class (title, author, price) and print its details.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nclass Book { public: string title, author; double price; };\nint main() { return 0; }`,
          },
          {
            id: "cpp-m11-code3",
            number: 3,
            difficulty: "Easy",
            prompt: "Create a Circle class with radius and compute area and circumference.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nclass Circle { public: double r; double area() { return 3.14159*r*r; } };\nint main() { return 0; }`,
          },
          {
            id: "cpp-m11-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Create an Employee class and store details of 5 employees in an array of objects.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nclass Employee { public: string name; int id; };\nint main() { Employee emp[5]; return 0; }`,
          },
          {
            id: "cpp-m11-code5",
            number: 5,
            difficulty: "Hard",
            prompt: "Create a Fraction class with add, subtract and simplify functions.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nclass Fraction { public: int num, den; };\nint main() { return 0; }`,
          },
        ],
      },
      {
        code: "11.3",
        title: "Access specifiers and encapsulation",
        paragraphs: [
          "public members are accessible from anywhere. private members are accessible only inside the class, and this is the default for class. protected members are accessible inside the class and its derived classes. Encapsulation means keeping data private and giving controlled access through public getters and setters.",
        ],
        examples: [
          {
            title: "Example 2: Encapsulation with getters and setters",
            code: `#include <iostream>\nusing namespace std;\n\nclass BankAccount {\nprivate:\n    double balance;\npublic:\n    void setBalance(double b) { balance = (b >= 0) ? b : 0; }\n    double getBalance() { return balance; }\n    void deposit(double amt) { if (amt > 0) balance += amt; }\n    bool withdraw(double amt) {\n        if (amt > 0 && amt <= balance) { balance -= amt; return true; }\n        return false;\n    }\n};\n\nint main() {\n    BankAccount acc;\n    acc.setBalance(1000);\n    acc.deposit(500);\n    cout << "Balance: " << acc.getBalance() << endl;\n    cout << "Withdraw 2000 ok? " << acc.withdraw(2000) << endl;\n    cout << "Withdraw 300 ok? " << acc.withdraw(300) << endl;\n    cout << "Balance: " << acc.getBalance() << endl;\n    return 0;\n}`,
            output: `Balance: 1500\nWithdraw 2000 ok? 0\nWithdraw 300 ok? 1\nBalance: 1200`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m11-mcq6",
            number: 6,
            difficulty: "Basic",
            question: "Default access in a class is:",
            options: ["public", "private", "protected", "global"],
            correctIndex: 1,
            explanation: "Class members without an explicit specifier default to private.",
          },
          {
            id: "cpp-m11-mcq7",
            number: 7,
            difficulty: "Basic",
            question: "The default access in a struct is:",
            options: ["public", "private", "protected", "none"],
            correctIndex: 0,
            explanation: "Struct members default to public.",
          },
          {
            id: "cpp-m11-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "Private members can be accessed by:",
            options: [
              "Anyone",
              "Only member functions of the class",
              "Only main",
              "Derived classes only",
            ],
            correctIndex: 1,
            explanation: "Only members (and friends) of the class may access private fields.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m11-cq3",
            number: 3,
            question: "What is the difference between class and struct in C++?",
            answer: "Only the default access: private for class, public for struct.",
          },
          {
            id: "cpp-m11-cq4",
            number: 4,
            question: "What are getters and setters?",
            answer: "Public functions that read and update private data, usually with validation.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m11-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Create a BankAccount class with deposit, withdraw and balance check, rejecting invalid amounts.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nclass BankAccount { double bal = 0; public: void deposit(double a) { if(a>0) bal+=a; } };\nint main() { return 0; }`,
          },
        ],
      },
      {
        code: "11.4",
        title: "Member functions and the dot / arrow operators",
        paragraphs: [
          "Member functions can be defined inside the class or outside using the scope resolution operator: void Student::display() { ... }. Use the dot operator to access members through an object (s1.name) and the arrow operator through a pointer (ptr->name).",
        ],
        syntax: {
          title: "Class form",
          code: `class ClassName {\nprivate:\n    type data;\npublic:\n    void setData(type v);\n    type getData();\n};\nClassName obj;   obj.setData(5);`,
        },
        intuition:
          "Class ek nakshe (blueprint) jaisi hai aur object us nakshe se bana asli ghar. Private data ko bahar se seedha chhoo nahi sakte, isliye getter aur setter function ke through hi access hota hai, aur setter mein validation bhi laga sakte hain.",
        examples: [
          {
            title: "Example 3: Member functions outside the class and an array of objects",
            code: `#include <iostream>\nusing namespace std;\n\nclass Rectangle {\n    int length, width;\npublic:\n    void setDimensions(int l, int w);\n    int area();\n};\n\nvoid Rectangle::setDimensions(int l, int w) { length = l; width = w; }\nint Rectangle::area() { return length * width; }\n\nint main() {\n    Rectangle r[3];\n    for (int i = 0; i < 3; i++) r[i].setDimensions(i + 1, i + 2);\n    for (int i = 0; i < 3; i++)\n        cout << "Area of rectangle " << i + 1 << " = " << r[i].area() << endl;\n    return 0;\n}`,
            output: `Area of rectangle 1 = 2\nArea of rectangle 2 = 6\nArea of rectangle 3 = 12`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m11-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "Which operator accesses a member through a pointer to an object?",
            options: [".", "::", "->", "&"],
            correctIndex: 2,
            explanation: "The arrow operator -> dereferences the object pointer and accesses the member.",
          },
          {
            id: "cpp-m11-mcq10",
            number: 10,
            difficulty: "Basic",
            question: "Which symbol defines a member function outside its class?",
            options: [".", "::", "->", "#"],
            correctIndex: 1,
            explanation: "The scope resolution operator :: links ClassName::methodName.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m11-cq5",
            number: 5,
            question: "What is the scope resolution operator?",
            answer: "The :: operator, used here to define a member function outside its class.",
          },
        ],
      },
    ],
    keyPoints: [
      "A class is a blueprint; an object is an instance of it.",
      "Members of a class are private by default; members of a struct are public by default.",
      "Use dot with objects and arrow with pointers to objects.",
      "Keep data private and expose it through public functions (encapsulation).",
      "Each object has its own copy of the data members.",
      "A class definition ends with a semicolon.",
    ],
    commonMistakes: [
      "Forgetting the semicolon after the class definition.",
      "Accessing a private member from main().",
      "Using the arrow operator on an object or the dot operator on a pointer.",
      "Forgetting Class:: when defining a member function outside the class.",
      "Not validating input in setters.",
    ],
    assignment:
      "Design a Student class with private marks for three subjects, setters that validate marks between 0 and 100, and member functions that return the total, percentage and grade. Create an array of 3 students and print a report.",
  },

  {
    id: "cpp-mod-12",
    number: 12,
    slugPrefix: "12_Constructors, this, Initialiser List & Destructor",
    title: "Constructors, this, Initialiser List & Destructor",
    topicsCoveredSummary:
      "Constructors: default, parameterised, copy, initialiser list, this pointer, destructor",
    learningObjectives: [
      "Initialise objects automatically using constructors.",
      "Write default, parameterised and copy constructors.",
      "Use a member initialiser list and the this pointer.",
      "Explain when destructors run and in what order.",
    ],
    topics: [
      {
        code: "12.1",
        title: "What is a constructor?",
        paragraphs: [
          "A constructor is a special member function that runs automatically when an object is created. It has the same name as the class and no return type (not even void). Its purpose is to put the object into a valid starting state.",
        ],
        mcqs: [
          {
            id: "cpp-m12-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "A constructor's name is:",
            options: ["init", "Same as the class", "main", "Any name"],
            correctIndex: 1,
            explanation: "Constructors always share the exact class name.",
          },
          {
            id: "cpp-m12-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "When does a constructor run?",
            options: [
              "At program end",
              "When an object is created",
              "When a function is called",
              "Never",
            ],
            correctIndex: 1,
            explanation: "Constructors invoke automatically upon object instantiation.",
          },
          {
            id: "cpp-m12-mcq3",
            number: 3,
            difficulty: "Basic",
            question: "A constructor's return type is:",
            options: ["void", "int", "The class type", "None"],
            correctIndex: 3,
            explanation: "Constructors declare no return type at all.",
          },
          {
            id: "cpp-m12-mcq4",
            number: 4,
            difficulty: "Basic",
            question: "How many destructors can a class have?",
            options: ["One", "Two", "Any number", "None"],
            correctIndex: 0,
            explanation: "A destructor takes no parameters and cannot be overloaded, so at most one per class.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m12-cq1",
            number: 1,
            question: "What is a constructor?",
            answer: "A special member function that initialises an object when it is created.",
          },
        ],
      },
      {
        code: "12.2",
        title: "Types of constructors",
        paragraphs: [
          "Default constructor: takes no arguments (Book()). Parameterised constructor: takes arguments to set initial values (Book(string t, int p)). Copy constructor: creates a new object from an existing one (Book(const Book &b)); it takes a const reference so it does not copy infinitely. Once you write any constructor, the compiler no longer auto-generates a default one.",
        ],
        examples: [
          {
            title: "Example 1: Default, parameterised and copy constructors with a destructor",
            code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Book {\npublic:\n    string title;\n    int pages;\n    Book() { title = "Unknown"; pages = 0; }\n    Book(string t, int p) { title = t; pages = p; }\n    Book(const Book &b) { title = b.title; pages = b.pages; }\n    ~Book() { cout << "Destroying " << title << endl; }\n    void show() { cout << title << " (" << pages << " pages)" << endl; }\n};\n\nint main() {\n    Book a;\n    Book b("C++ Basics", 300);\n    Book c = b;\n    a.show(); b.show(); c.show();\n    return 0;\n}`,
            output: `Unknown (0 pages)\nC++ Basics (300 pages)\nC++ Basics (300 pages)\nDestroying C++ Basics\nDestroying C++ Basics\nDestroying Unknown`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m12-mcq5",
            number: 5,
            difficulty: "Basic",
            question: "A destructor name starts with:",
            options: ["!", "~", "#", "&"],
            correctIndex: 1,
            explanation: "Destructors are named ~ClassName().",
          },
          {
            id: "cpp-m12-mcq6",
            number: 6,
            difficulty: "Basic",
            question: "The copy constructor parameter should be:",
            options: ["By value", "A const reference", "A pointer only", "A double"],
            correctIndex: 1,
            explanation: "Passing const ClassName & avoids infinite recursive copy calls.",
          },
          {
            id: "cpp-m12-mcq7",
            number: 7,
            difficulty: "Basic",
            question: "If no constructor is written, the compiler provides:",
            options: ["A parameterised one", "A default one", "None", "A copy only"],
            correctIndex: 1,
            explanation: "The compiler synthesises a trivial default constructor when no custom constructor exists.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m12-cq2",
            number: 2,
            question: "What is the difference between a copy constructor and an assignment operator?",
            answer: "The copy constructor creates a new object from an existing one; assignment copies into an object that already exists.",
          },
          {
            id: "cpp-m12-cq3",
            number: 3,
            question: "Why does the copy constructor take a reference?",
            answer: "A by-value parameter would itself need the copy constructor, leading to infinite recursion.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m12-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Create a Point class with a default constructor and a parameterised constructor.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nclass Point { public: int x, y; Point(): x(0), y(0) {} Point(int a, int b): x(a), y(b) {} };\nint main() { return 0; }`,
          },
          {
            id: "cpp-m12-code2",
            number: 2,
            difficulty: "Medium",
            prompt: "Write a copy constructor and prove that the copy is independent of the original.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nclass Box { public: int val; Box(int v): val(v) {} Box(const Box &o): val(o.val) {} };\nint main() { Box a(5); Box b = a; b.val = 9; cout << a.val << " " << b.val << endl; return 0; }`,
          },
          {
            id: "cpp-m12-code3",
            number: 3,
            difficulty: "Hard",
            prompt: "Implement a MyString class with its own constructor, copy constructor and destructor managing a char buffer.",
            starterCode: `#include <iostream>\n#include <cstring>\nusing namespace std;\n\nclass MyString { char *buf; public: MyString(const char *s) { buf = new char[strlen(s)+1]; strcpy(buf, s); } ~MyString() { delete[] buf; } };\nint main() { return 0; }`,
          },
        ],
      },
      {
        code: "12.3",
        title: "Member initialiser list and this",
        paragraphs: [
          "An initialiser list sets members before the constructor body runs: Rectangle(int l, int w) : length(l), width(w) {}. It is preferred and required for const members and references. Inside a member function, this points to the current object; this->length separates a member from a parameter with the same name, and return *this; allows chaining.",
        ],
        examples: [
          {
            title: "Example 2: Initialiser list, this pointer and chaining",
            code: `#include <iostream>\nusing namespace std;\n\nclass Rectangle {\n    int length, width;\npublic:\n    Rectangle() : length(1), width(1) {}\n    Rectangle(int l, int w) : length(l), width(w) {}\n    Rectangle& setLength(int length) { this->length = length; return *this; }\n    Rectangle& setWidth(int width)   { this->width = width;   return *this; }\n    int area() { return length * width; }\n};\n\nint main() {\n    Rectangle r1;\n    Rectangle r2(4, 5);\n    cout << "r1 area: " << r1.area() << endl;\n    cout << "r2 area: " << r2.area() << endl;\n    r1.setLength(6).setWidth(7);\n    cout << "r1 area after chain: " << r1.area() << endl;\n    return 0;\n}`,
            output: `r1 area: 1\nr2 area: 20\nr1 area after chain: 42`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m12-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "this points to:",
            options: ["The class", "The current object", "The parent", "A static member"],
            correctIndex: 1,
            explanation: "this is an implicit pointer to the invoking instance.",
          },
          {
            id: "cpp-m12-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "Which syntax is the initialiser list?",
            options: [
              "A() = {x}",
              "A(int x) : value(x) {}",
              "A(int x) -> value",
              "A(int x) { value: x }",
            ],
            correctIndex: 1,
            explanation: "A colon after the parameter list introduces member initialisers.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m12-cq4",
            number: 4,
            question: "What does the this pointer do?",
            answer: "It points to the current object and lets a member function refer to it.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m12-code4",
            number: 4,
            difficulty: "Easy",
            prompt: "Create a Student class with an initialiser list and display its data.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nclass Student { string name; int roll; public: Student(string n, int r): name(n), roll(r) {} };\nint main() { return 0; }`,
          },
        ],
      },
      {
        code: "12.4",
        title: "Destructor",
        paragraphs: [
          "A destructor is named ~ClassName(), has no parameters and no return type, and runs automatically when an object is destroyed (at the end of its scope, or on delete). It releases resources such as dynamically allocated memory. Objects are destroyed in the reverse order of their creation.",
        ],
        syntax: {
          title: "Constructor forms",
          code: `ClassName();                              // default\nClassName(type a, type b);                // parameterised\nClassName(const ClassName &other);        // copy\nClassName(type a) : member(a) {}          // initialiser list\n~ClassName();                             // destructor`,
        },
        intuition:
          "Constructor object banate hi apne aap chal jaata hai, isliye initial values wahin set ho jaati hain. Destructor object khatam hote waqt chalta hai, aur objects ulte order mein destroy hote hain: jo sabse last mein bana, wo sabse pehle jaata hai.",
        examples: [
          {
            title: "Example 3: Order of construction and destruction",
            code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Demo {\n    string name;\npublic:\n    Demo(string n) : name(n) { cout << "Created " << name << endl; }\n    ~Demo() { cout << "Destroyed " << name << endl; }\n};\n\nint main() {\n    Demo a("A");\n    {\n        Demo b("B");\n        cout << "Inside block" << endl;\n    }\n    Demo c("C");\n    cout << "End of main" << endl;\n    return 0;\n}`,
            output: `Created A\nCreated B\nInside block\nDestroyed B\nCreated C\nEnd of main\nDestroyed C\nDestroyed A`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m12-mcq10",
            number: 10,
            difficulty: "Basic",
            question: "Objects are destroyed in:",
            options: [
              "The same order as created",
              "Reverse order of creation",
              "Random order",
              "Alphabetical order",
            ],
            correctIndex: 1,
            explanation: "Stack objects unwind in LIFO (reverse creation) order.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m12-cq5",
            number: 5,
            question: "When is a destructor needed?",
            answer: "To release resources such as heap memory, files or connections owned by the object.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m12-code5",
            number: 5,
            difficulty: "Easy",
            prompt: "Print a message from the constructor and destructor and observe the order for three objects.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nclass Obj { string n; public: Obj(string s): n(s) { cout << "+" << n << "\\n"; } ~Obj() { cout << "-" << n << "\\n"; } };\nint main() { Obj a("1"), b("2"), c("3"); return 0; }`,
          },
          {
            id: "cpp-m12-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Write a class that holds a dynamically allocated array and frees it in the destructor.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nclass DynArr { int *a; public: DynArr(int n) { a = new int[n]; } ~DynArr() { delete[] a; } };\nint main() { DynArr d(5); return 0; }`,
          },
        ],
      },
    ],
    keyPoints: [
      "A constructor has the class name and no return type.",
      "If you write any constructor, the compiler no longer creates the default one.",
      "The copy constructor must take a const reference.",
      "Prefer the member initialiser list; it is required for const and reference members.",
      "Destructors run automatically, in reverse order of construction.",
      "A destructor takes no arguments and cannot be overloaded.",
    ],
    commonMistakes: [
      "Giving a constructor a return type.",
      "Writing the copy constructor with a by-value parameter.",
      "Forgetting the default constructor after writing a parameterised one and then declaring Book b;.",
      "Not freeing dynamic memory in the destructor.",
      "Declaring an object with parentheses and no arguments (Book b();), which declares a function instead.",
    ],
    assignment:
      "Create an Employee class (name, id, salary) with default, parameterised and copy constructors, an initialiser list and a destructor. Create five employees, display them and observe the destructor order.",
  },
];
