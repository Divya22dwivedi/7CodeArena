export const modules5to8 = [
  {
    id: 5,
    slug: "05_Decision Making: if, else, switch & Ternary",
    title: "Decision Making: if, else, switch & Ternary",
    shortTitle: "05_Decision Making: if, else, switch & Ternary",
    topicsCovered: "If, if-else, else-if, nested if, switch case, ternary operator",
    objectives: [
      "Make decisions using if, else if and else.",
      "Write nested conditions and combine them with logical operators.",
      "Use switch with break and default correctly.",
      "Choose between if-else and switch for a given problem.",
    ],
    topics: [
      {
        id: "5.1",
        title: "if, else if, else",
        content: [
          "A condition is any expression that is true (non-zero) or false (zero). if runs a block when its condition is true. else if adds further checks that are tried in order. else handles everything left. Only the first true branch runs. Braces are optional for a single statement but strongly recommended.",
        ],
        examples: [
          {
            title: "Example 1: Grade from marks (input: 72)",
            code: `#include <iostream>
using namespace std;

int main() {
    int marks;
    cout << "Enter marks: ";
    cin >> marks;

    if (marks > 100 || marks < 0) {
        cout << "Invalid marks" << endl;
    } else if (marks >= 90) {
        cout << "Grade A" << endl;
    } else if (marks >= 75) {
        cout << "Grade B" << endl;
    } else if (marks >= 60) {
        cout << "Grade C" << endl;
    } else {
        cout << "Fail" << endl;
    }
    return 0;
}`,
            input: `72`,
            output: `Enter marks: Grade C`,
          },
        ],
        mcqs: [
          {
            id: "m5-q1",
            number: 1,
            level: "Basic",
            question: "if (5) is treated as:",
            options: ["False", "True", "Error", "Undefined"],
            correctIndex: 1,
            explanation: "Any non-zero integer value evaluates to true in a C++ condition.",
          },
          {
            id: "m5-q2",
            number: 2,
            level: "Basic",
            question: "How many branches of an if-else-if chain run?",
            options: ["All true ones", "Exactly one at most", "At least two", "None"],
            correctIndex: 1,
            explanation: "Once the first matching condition runs, the remaining else-if/else branches are skipped.",
          },
          {
            id: "m5-q3",
            number: 3,
            level: "Basic",
            question: "Which condition correctly checks that x is between 10 and 20 inclusive?",
            options: [
              "10 <= x <= 20",
              "x >= 10 && x <= 20",
              "x >= 10 logical-OR x <= 20",
              "x in (10, 20)",
            ],
            correctIndex: 1,
            explanation: "Two comparisons must be joined with &&; chaining 10 <= x <= 20 compares a bool to 20.",
          },
          {
            id: "m5-q4",
            number: 4,
            level: "Basic",
            question: "A leap year check for 1900 returns:",
            options: ["Leap year", "Not a leap year", "Error", "Depends on compiler"],
            correctIndex: 1,
            explanation: "1900 is divisible by 100 and not by 400, so it is not a leap year.",
          },
          {
            id: "m5-q5",
            number: 5,
            level: "Basic",
            question: "if (x = 3) { ... } will:",
            options: [
              "Compare x and 3",
              "Assign 3 to x and treat it as true",
              "Cause a syntax error always",
              "Never run",
            ],
            correctIndex: 1,
            explanation: "= is assignment, which evaluates to 3 (non-zero, hence true).",
          },
          {
            id: "m5-q6",
            number: 6,
            level: "Basic",
            question: "In (x > 5) ? 10 : 20, if x = 3 the result is:",
            options: ["10", "20", "3", "Error"],
            correctIndex: 1,
            explanation: "3 > 5 is false, so the ternary operator evaluates to the second branch (20).",
          },
        ],
        conceptQuestions: [
          {
            id: "m5-cq1",
            number: 1,
            question: "What is the dangling else problem?",
            answer: "An else attaches to the nearest unmatched if, which may not be the one you intended; braces avoid it.",
          },
          {
            id: "m5-cq2",
            number: 2,
            question: "What does non-zero mean in a condition?",
            answer: "Any non-zero value counts as true and zero counts as false.",
          },
        ],
        codingQuestions: [
          {
            id: "m5-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Check whether a number is positive, negative or zero.",
          },
          {
            id: "m5-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Check whether a character is a vowel or a consonant.",
          },
          {
            id: "m5-code3",
            number: 3,
            difficulty: "Medium",
            prompt: "Check whether a year is a leap year.",
          },
          {
            id: "m5-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Read three sides and classify the triangle as equilateral, isosceles, scalene or invalid.",
          },
          {
            id: "m5-code5",
            number: 5,
            difficulty: "Hard",
            prompt: "Read a date (dd mm yyyy) and check whether it is valid, including leap years.",
          },
        ],
      },
      {
        id: "5.2",
        title: "Nested conditions",
        content: [
          "An if inside another if checks a second condition only after the first one passed. Often the same logic is clearer with && (for example, age >= 18 && hasId). Deep nesting is a sign the logic can be simplified.",
        ],
        examples: [
          {
            title: "Example 2: Leap year (input: 2024)",
            code: `#include <iostream>
using namespace std;

int main() {
    int year;
    cout << "Enter year: ";
    cin >> year;
    if ((year % 4 == 0 && year % 100 != 0) || (year % 400 == 0))
        cout << year << " is a leap year" << endl;
    else
        cout << year << " is not a leap year" << endl;
    return 0;
}`,
            input: `2024`,
            output: `Enter year: 2024 is a leap year`,
          },
        ],
      },
      {
        id: "5.3",
        title: "Switch statement (37:11)",
        content: [
          "switch compares one expression against fixed constants. Each case ends with break; without break, execution falls through into the next case. default runs when nothing matches. The switch expression must be an integer-like type (int, char, enum). You cannot use string, double or ranges. Several cases can share one block by stacking them.",
        ],
        examples: [
          {
            title: "Example 3: Switch calculator (input: 12 / 4)",
            code: `#include <iostream>
using namespace std;

int main() {
    double a, b;
    char op;
    cout << "Enter expression: ";
    cin >> a >> op >> b;

    switch (op) {
        case '+': cout << "Result: " << a + b << endl; break;
        case '-': cout << "Result: " << a - b << endl; break;
        case '*': cout << "Result: " << a * b << endl; break;
        case '/':
            if (b == 0) cout << "Cannot divide by zero" << endl;
            else cout << "Result: " << a / b << endl;
            break;
        default: cout << "Invalid operator" << endl;
    }
    return 0;
}`,
            input: `12 / 4`,
            output: `Enter expression: Result: 3`,
          },
          {
            title: "Example 4: Grouped cases and fall-through (input: e)",
            code: `#include <iostream>
using namespace std;

int main() {
    char c;
    cout << "Enter a lowercase letter: ";
    cin >> c;
    switch (c) {
        case 'a':
        case 'e':
        case 'i':
        case 'o':
        case 'u':
            cout << "Vowel" << endl;
            break;
        default:
            cout << "Consonant" << endl;
    }
    return 0;
}`,
            input: `e`,
            output: `Enter a lowercase letter: Vowel`,
          },
        ],
        mcqs: [
          {
            id: "m5-q7",
            number: 7,
            level: "Basic",
            question: "Which type cannot be used in a switch expression?",
            options: ["int", "char", "double", "enum"],
            correctIndex: 2,
            explanation: "switch only accepts integral or enum types; floating-point types like double are disallowed.",
          },
          {
            id: "m5-q8",
            number: 8,
            level: "Basic",
            question: "What happens if break is missing in a case?",
            options: [
              "Compile error",
              "Execution falls through to the next case",
              "Program stops",
              "Nothing",
            ],
            correctIndex: 1,
            explanation: "Without break, control continues straight into the statements of the following case.",
          },
          {
            id: "m5-q9",
            number: 9,
            level: "Basic",
            question: "Which block runs when no case matches?",
            options: ["else", "default", "final", "otherwise"],
            correctIndex: 1,
            explanation: "The default label acts as the fallback branch in a switch block.",
          },
          {
            id: "m5-q10",
            number: 10,
            level: "Basic",
            question: "Which statement ends a switch case?",
            options: ["stop", "exit", "break", "end"],
            correctIndex: 2,
            explanation: "break exits the enclosing switch statement immediately.",
          },
          {
            id: "m5-q11",
            number: 11,
            level: "Basic",
            question: "In switch(c) with c = 'b', which case label matches?",
            options: ["case b:", 'case "b":', "case 'b':", "case 98.0:"],
            correctIndex: 2,
            explanation: "Character constants must use single quotes ('b').",
          },
        ],
        conceptQuestions: [
          {
            id: "m5-cq3",
            number: 3,
            question: "What is fall-through in switch?",
            answer: "Execution continuing into the next case because break was omitted.",
          },
          {
            id: "m5-cq4",
            number: 4,
            question: "Can switch handle ranges like 1 to 10?",
            answer: "No, each case needs a single constant; use if-else for ranges.",
          },
        ],
      },
      {
        id: "5.4",
        title: "Which one to use?",
        content: [
          "Use if-else for ranges and compound conditions (marks >= 60 && marks < 75). Use switch for a menu or a fixed set of values (day number, operator character). Switch is easier to read for many exact values.",
        ],
        conceptQuestions: [
          {
            id: "m5-cq5",
            number: 5,
            question: "When would you prefer switch over if-else?",
            answer: "When comparing one variable against many fixed constant values such as menu options.",
          },
        ],
        codingQuestions: [
          {
            id: "m5-code6",
            number: 6,
            difficulty: "Easy",
            prompt: "Print the day name for a number 1 to 7 using switch.",
          },
        ],
      },
      {
        id: "5.5",
        title: "Ternary operator",
        content: [
          "The ternary operator is a shorthand for if-else: condition ? expressionIfTrue : expressionIfFalse. It is the only operator with three operands. It can choose a value (string status = (age >= 60) ? \"Senior\" : \"Not senior\";) or even run an output statement. For long or nested logic, a normal if-else is more readable.",
        ],
        syntax: {
          title: "Syntax: if-else and switch forms",
          code: `if (condition) { ... } else if (condition) { ... } else { ... }

switch (expression) {
    case value1: statements; break;
    case value2: statements; break;
    default: statements;
}`,
        },
        intuition:
          "If-else chain upar se neeche check hoti hai aur jahan pehli condition true mili wahin ruk jaati hai. Switch mein break na lagao to code agle case mein bhi ghus jaata hai, isko fall-through bolte hain.",
        examples: [
          {
            title: "Example 5: Ternary operator",
            code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    int age = 20;
    (age > 18) ? cout << "Can Vote" << endl : cout << "Cannot Vote" << endl;

    string status = (age >= 60) ? "Senior" : "Not senior";
    cout << status << endl;

    int a = 7, b = 12;
    cout << "Larger = " << ((a > b) ? a : b) << endl;
    return 0;
}`,
            output: `Can Vote
Not senior
Larger = 12`,
          },
        ],
        mcqs: [
          {
            id: "m5-q12",
            number: 12,
            level: "Basic",
            question: "The ternary operator is a shorthand for:",
            options: ["switch", "if-else", "for", "while"],
            correctIndex: 1,
            explanation: "condition ? a : b is a compact expression equivalent to an if-else.",
          },
        ],
        conceptQuestions: [
          {
            id: "m5-cq6",
            number: 6,
            question: "When is the ternary operator a bad idea?",
            answer: "When conditions are nested or long, because it becomes hard to read; use if-else instead.",
          },
        ],
        codingQuestions: [
          {
            id: "m5-code7",
            number: 7,
            difficulty: "Easy",
            prompt: "Print whether a number is even or odd using the ternary operator.",
          },
          {
            id: "m5-code8",
            number: 8,
            difficulty: "Medium",
            prompt: "Find the largest of three numbers using nested ternary operators and then rewrite it with if-else.",
          },
        ],
      },
    ],
    keyPoints: [
      "Only the first true branch of an if-else chain executes.",
      "switch works with int, char and enum, not with string or double.",
      "Forgetting break causes fall-through into the next case.",
      "default is optional and can appear anywhere, but is normally last.",
      "Leap year rule: divisible by 4 and not by 100, or divisible by 400.",
      "Always write braces, even for one statement, to avoid dangling-else bugs.",
    ],
    commonMistakes: [
      "Using = in a condition: if (x = 0).",
      "Putting a semicolon right after if (...) which makes the block unconditional.",
      "Missing break in switch cases.",
      "Writing 10 < x < 20 instead of x > 10 && x < 20.",
      "Duplicate case labels in the same switch.",
    ],
    assignment:
      "Build a grade calculator that reads marks for five subjects, computes the percentage, prints the grade (A to F) and a pass/fail status. Reject marks outside 0 to 100.",
  },
  {
    id: 6,
    slug: "06_Loops (Iterative Statements)",
    title: "Loops (Iterative Statements)",
    shortTitle: "06_Loops (Iterative Statements)",
    topicsCovered: "Loops: for, while, do-while, break, continue, nested loops",
    objectives: [
      "Repeat code using for, while and do-while loops.",
      "Control loops using break and continue.",
      "Write nested loops to print patterns.",
      "Avoid infinite loops and off-by-one errors.",
    ],
    topics: [
      {
        id: "6.1",
        title: "Why loops?",
        content: [
          "A loop repeats a block of code while a condition stays true. Without loops, printing numbers from 1 to 1000 would need 1000 statements. Loops are the basis of searching, sorting, patterns and almost every algorithm.",
        ],
        conceptQuestions: [
          {
            id: "m6-cq1",
            number: 1,
            question: "Why is checking up to sqrt(n) enough for primes?",
            answer: "If n has a divisor larger than its square root, it must also have a smaller one.",
          },
        ],
      },
      {
        id: "6.2",
        title: "for loop",
        content: [
          "for (initialisation; condition; update) { body } is used when the number of repetitions is known. The initialisation runs once, the condition is checked before every iteration, and the update runs after each iteration. A variable declared inside the for header exists only inside the loop. C++11 also has a range-based for loop: for (int v : arr).",
        ],
        mcqs: [
          {
            id: "m6-q1",
            number: 1,
            level: "Basic",
            question: "Output of: for (int i = 1; i <= 3; i++) cout << i;",
            options: ["123", "012", "1 2 3 4", "321"],
            correctIndex: 0,
            explanation: "i prints 1, 2, 3 with no spaces between them.",
          },
          {
            id: "m6-q2",
            number: 2,
            level: "Basic",
            question: "In for (a; b; c), which part runs only once?",
            options: ["a", "b", "c", "all"],
            correctIndex: 0,
            explanation: "The initialisation expression (a) runs once before the loop starts.",
          },
          {
            id: "m6-q3",
            number: 3,
            level: "Basic",
            question: "A loop condition is checked after the body in:",
            options: ["for", "while", "do-while", "all loops"],
            correctIndex: 2,
            explanation: "do-while executes the loop body first and tests the condition afterward.",
          },
          {
            id: "m6-q4",
            number: 4,
            level: "Basic",
            question: "Which loop style iterates over each element of an array directly?",
            options: ["do-while", "range-based for", "switch", "goto"],
            correctIndex: 1,
            explanation: "for (int v : arr) visits every element without needing an index variable.",
          },
        ],
        conceptQuestions: [
          {
            id: "m6-cq2",
            number: 2,
            question: "What is an infinite loop and how is it caused?",
            answer: "A loop that never ends, usually because the condition never becomes false or the update step is missing.",
          },
        ],
      },
      {
        id: "6.3",
        title: "while and do-while",
        content: [
          "while (condition) checks first and may run zero times; use it when the number of repetitions is not known in advance (for example, reading digits of a number). do { ... } while (condition); runs the body at least once and checks afterwards, which suits menus and input validation.",
        ],
        examples: [
          {
            title: "Example 1: for, while and do-while",
            code: `#include <iostream>
using namespace std;

int main() {
    int sum = 0;
    for (int i = 1; i <= 5; i++) sum += i;
    cout << "Sum 1..5 = " << sum << endl;

    int n = 3;
    while (n > 0) {
        cout << n << " ";
        n--;
    }
    cout << endl;

    int x = 10;
    do {
        cout << "do-while ran with x = " << x << endl;
    } while (x < 5);
    return 0;
}`,
            output: `Sum 1..5 = 15
3 2 1 
do-while ran with x = 10`,
          },
          {
            title: "Example 4: Digit sum and reverse using while (input: 1234)",
            code: `#include <iostream>
using namespace std;

int main() {
    int n, sum = 0, rev = 0;
    cout << "Enter a number: ";
    cin >> n;
    while (n > 0) {
        int digit = n % 10;
        sum += digit;
        rev = rev * 10 + digit;
        n /= 10;
    }
    cout << "Digit sum = " << sum << ", reverse = " << rev << endl;
    return 0;
}`,
            input: `1234`,
            output: `Enter a number: Digit sum = 10, reverse = 4321`,
          },
          {
            title: "Example 5: Prime check (input: 29)",
            code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    bool prime = n > 1;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) { prime = false; break; }
    }
    cout << n << (prime ? " is prime" : " is not prime") << endl;
    return 0;
}`,
            input: `29`,
            output: `29 is prime`,
          },
        ],
        mcqs: [
          {
            id: "m6-q5",
            number: 5,
            level: "Basic",
            question: "Which loop always runs at least once?",
            options: ["for", "while", "do-while", "none"],
            correctIndex: 2,
            explanation: "do-while evaluates its condition after the first pass.",
          },
          {
            id: "m6-q6",
            number: 6,
            level: "Basic",
            question: "How many times does for (int i = 0; i < 5; i++) run?",
            options: ["4", "5", "6", "Infinite"],
            correctIndex: 1,
            explanation: "i takes values 0, 1, 2, 3, 4 — five iterations total.",
          },
          {
            id: "m6-q7",
            number: 7,
            level: "Basic",
            question: "while (1) creates:",
            options: ["A syntax error", "An infinite loop", "A loop that runs once", "A skipped loop"],
            correctIndex: 1,
            explanation: "1 is always non-zero (true), so the loop repeats indefinitely unless broken.",
          },
        ],
        conceptQuestions: [
          {
            id: "m6-cq3",
            number: 3,
            question: "When do you use while instead of for?",
            answer: "When the number of iterations is not known beforehand, such as processing digits until the number becomes zero.",
          },
        ],
        codingQuestions: [
          {
            id: "m6-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Print numbers from 1 to n and then from n down to 1.",
          },
          {
            id: "m6-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Print the multiplication table of a number given by the user.",
          },
          {
            id: "m6-code3",
            number: 3,
            difficulty: "Easy",
            prompt: "Find the sum of the first n natural numbers and of all even numbers up to n.",
          },
          {
            id: "m6-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Reverse the digits of an integer and check whether it is a palindrome number.",
          },
          {
            id: "m6-code5",
            number: 5,
            difficulty: "Medium",
            prompt: "Print a right-angled star triangle, an inverted triangle and a pyramid of height n.",
          },
          {
            id: "m6-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Print all prime numbers up to n.",
          },
          {
            id: "m6-code7",
            number: 7,
            difficulty: "Hard",
            prompt: "Print the first n Fibonacci numbers and check whether a number is an Armstrong number.",
          },
        ],
      },
      {
        id: "6.4",
        title: "break, continue and nested loops",
        content: [
          "break leaves the nearest loop immediately. continue skips the rest of the current iteration and jumps to the next one. A loop inside another loop is a nested loop: for each iteration of the outer loop the inner loop runs fully, so an n by n nested loop runs n x n times. Nested loops print patterns and traverse 2D arrays.",
        ],
        syntax: {
          title: "Syntax: Loop forms",
          code: `for (int i = 0; i < n; i++) { ... }
while (condition) { ... }
do { ... } while (condition);
for (int v : arr) { ... }        // range-based (C++11)`,
        },
        intuition:
          "For loop tab use karo jab pata ho kitni baar chalana hai. While tab jab pata nahi ho kab rukna hai. Do-while ki condition baad mein check hoti hai, isliye false hone par bhi ek baar chal jaata hai. Break poora loop tod deta hai, continue sirf current round skip karta hai.",
        examples: [
          {
            title: "Example 2: break and continue",
            code: `#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 10; i++) {
        if (i == 3) continue;       // skip 3
        if (i == 7) break;          // stop at 7
        cout << i << " ";
    }
    cout << endl;
    return 0;
}`,
            output: `1 2 4 5 6 `,
          },
          {
            title: "Example 3: Patterns and a multiplication table",
            code: `#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 4; i++) {
        for (int j = 1; j <= i; j++) cout << "* ";
        cout << endl;
    }
    cout << endl;
    for (int i = 1; i <= 5; i++)
        cout << "5 x " << i << " = " << 5 * i << endl;
    return 0;
}`,
            output: `* 
* * 
* * * 
* * * * 

5 x 1 = 5
5 x 2 = 10
5 x 3 = 15
5 x 4 = 20
5 x 5 = 25`,
          },
        ],
        mcqs: [
          {
            id: "m6-q8",
            number: 8,
            level: "Basic",
            question: "What does continue do?",
            options: ["Exits the loop", "Skips the current iteration", "Restarts the program", "Ends main"],
            correctIndex: 1,
            explanation: "continue jumps straight to the next iteration of the enclosing loop.",
          },
          {
            id: "m6-q9",
            number: 9,
            level: "Basic",
            question: "break inside a nested loop exits:",
            options: ["All loops", "Only the innermost loop", "The program", "Only the outer loop"],
            correctIndex: 1,
            explanation: "break terminates only the immediate loop containing it.",
          },
          {
            id: "m6-q10",
            number: 10,
            level: "Basic",
            question: "The inner loop of two nested loops, each running n times, executes in total:",
            options: ["n times", "2n times", "n x n times", "n + n times"],
            correctIndex: 2,
            explanation: "For each of the n outer runs, the inner loop runs n times -> n * n total.",
          },
        ],
        conceptQuestions: [
          {
            id: "m6-cq4",
            number: 4,
            question: "Difference between break and continue?",
            answer: "break terminates the loop; continue skips only the current iteration.",
          },
          {
            id: "m6-cq5",
            number: 5,
            question: "What is the time complexity of two nested loops of size n?",
            answer: "O(n squared).",
          },
        ],
      },
    ],
    keyPoints: [
      "for is best for a known count, while for an unknown count, do-while when the body must run at least once.",
      "An n by n nested loop runs n x n times.",
      "Checking divisors only up to the square root makes a prime test O(sqrt(n)).",
      "A loop variable declared in the for header is not visible after the loop.",
      "break exits only the nearest loop; continue skips to the next iteration.",
      "Use i < n for zero-based loops to avoid off-by-one errors.",
    ],
    commonMistakes: [
      "Forgetting to update the loop variable, giving an infinite loop.",
      "Putting a semicolon after the for or while header.",
      "Using <= instead of < and going one step too far.",
      "Modifying the loop variable inside the body unintentionally.",
      "Using = instead of == in the loop condition.",
    ],
    assignment:
      "Write a menu-driven program using do-while with options: 1) Add, 2) Subtract, 3) Multiply, 4) Print multiplication table, 5) Exit. The menu must repeat until the user chooses Exit.",
  },
  {
    id: 7,
    slug: "07_Functions, Call Stack & Reference Variables",
    title: "Functions, Call Stack & Reference Variables",
    shortTitle: "07_Functions, Call Stack & Reference Variables",
    topicsCovered: "Functions, pass by value, function call stack, reference variables, pass by reference",
    objectives: [
      "Declare, define and call functions.",
      "Understand parameters, return values and void functions.",
      "Differentiate pass by value and pass by reference.",
      "Use default arguments, function overloading and simple recursion.",
    ],
    topics: [
      {
        id: "7.1",
        title: "What is a function?",
        content: [
          "A function is a named, reusable block of code that performs one task. It makes programs shorter, easier to test and easier to read. A function has a return type, a name, a parameter list and a body. main() is itself a function.",
        ],
        mcqs: [
          {
            id: "m7-q1",
            number: 1,
            level: "Basic",
            question: "Function overloading depends on:",
            options: ["Return type only", "Parameter list", "Function body", "Variable names"],
            correctIndex: 1,
            explanation: "Overloaded functions share a name and must differ in parameter count or types.",
          },
        ],
        conceptQuestions: [
          {
            id: "m7-cq1",
            number: 1,
            question: "Why do we use functions?",
            answer: "To reuse code, avoid repetition, make programs modular and easier to test and debug.",
          },
        ],
      },
      {
        id: "7.2",
        title: "Declaration (prototype) and definition",
        content: [
          "A declaration tells the compiler the function's name, parameter types and return type (int add(int a, int b);). The definition provides the body. The compiler must see a declaration before the first call, so either define the function above main() or put a prototype above main() and the definition below it.",
        ],
        mcqs: [
          {
            id: "m7-q2",
            number: 2,
            level: "Basic",
            question: "A function prototype is:",
            options: ["The function body", "A declaration without a body", "A loop", "A class"],
            correctIndex: 1,
            explanation: "A prototype gives the compiler the function signature ahead of its full definition.",
          },
        ],
        conceptQuestions: [
          {
            id: "m7-cq2",
            number: 2,
            question: "What is the difference between declaration and definition of a function?",
            answer: "A declaration gives the signature; a definition gives the body that does the work.",
          },
        ],
      },
      {
        id: "7.3",
        title: "Return values and void functions",
        content: [
          "A function returns a value with return. The returned value must match the return type. A void function returns nothing. The return statement ends the function immediately. Variables declared inside a function are local and disappear when the function returns.",
        ],
        examples: [
          {
            title: "Example 1: Prototype, return value and void function",
            code: `#include <iostream>
using namespace std;

int add(int a, int b);                // prototype
int maxOf(int a, int b);
void greet(string name);

int main() {
    cout << add(3, 4) << endl;
    cout << maxOf(10, 25) << endl;
    greet("Divya");
    return 0;
}

int add(int a, int b)   { return a + b; }
int maxOf(int a, int b) { return (a > b) ? a : b; }
void greet(string name) { cout << "Hello, " << name << "!" << endl; }`,
            output: `7
25
Hello, Divya!`,
          },
        ],
        mcqs: [
          {
            id: "m7-q3",
            number: 3,
            level: "Basic",
            question: "A function that returns nothing has the return type:",
            options: ["null", "empty", "void", "none"],
            correctIndex: 2,
            explanation: "The void keyword indicates that the function does not return a value.",
          },
          {
            id: "m7-q4",
            number: 4,
            level: "Basic",
            question: "Variables declared inside a function are:",
            options: ["Global", "Local", "Static always", "Constant"],
            correctIndex: 1,
            explanation: "Variables defined inside a function have local scope and lifetime.",
          },
          {
            id: "m7-q5",
            number: 5,
            level: "Basic",
            question: "Which keyword sends a value back from a function?",
            options: ["send", "back", "return", "output"],
            correctIndex: 2,
            explanation: "return exits the function and passes the resulting value to the caller.",
          },
        ],
        codingQuestions: [
          {
            id: "m7-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Write functions max(a, b) and min(a, b) and use them in main.",
          },
          {
            id: "m7-code2",
            number: 2,
            difficulty: "Hard",
            prompt: "Write gcd(a, b) using Euclid's algorithm and use it to compute lcm(a, b).",
          },
        ],
      },
      {
        id: "7.4",
        title: "Pass by value vs pass by reference",
        content: [
          "By default arguments are copied (pass by value), so changing a parameter does not change the caller's variable. With a reference parameter (int &a) the function works on the original variable, so changes are visible outside. Use const references (const string &s) for large read-only objects to avoid copying.",
        ],
        examples: [
          {
            title: "Example 2: Pass by value vs pass by reference",
            code: `#include <iostream>
using namespace std;

void swapValue(int a, int b) { int t = a; a = b; b = t; }
void swapRef(int &a, int &b) { int t = a; a = b; b = t; }

int main() {
    int x = 10, y = 20;
    swapValue(x, y);
    cout << "After swapValue: " << x << " " << y << endl;
    swapRef(x, y);
    cout << "After swapRef:   " << x << " " << y << endl;
    return 0;
}`,
            output: `After swapValue: 10 20
After swapRef:   20 10`,
          },
        ],
        mcqs: [
          {
            id: "m7-q6",
            number: 6,
            level: "Basic",
            question: "Which call can change the caller's variable?",
            options: ["Pass by value", "Pass by reference", "Both", "Neither"],
            correctIndex: 1,
            explanation: "Pass by reference binds the parameter directly to the caller's original variable.",
          },
          {
            id: "m7-q7",
            number: 7,
            level: "Basic",
            question: "void swap(int &a, int &b) uses:",
            options: ["Pass by value", "Pass by reference", "Pointers", "Templates"],
            correctIndex: 1,
            explanation: "The & in the parameter declaration denotes a reference parameter.",
          },
          {
            id: "m7-q8",
            number: 8,
            level: "Basic",
            question: "A reference variable must be:",
            options: ["Initialised at declaration", "Left empty", "Always const", "Always global"],
            correctIndex: 0,
            explanation: "A reference must bind to an existing variable when declared.",
          },
        ],
        codingQuestions: [
          {
            id: "m7-code3",
            number: 3,
            difficulty: "Easy",
            prompt: "Show with a program that a reference variable and its original share the same address.",
          },
        ],
      },
      {
        id: "7.5",
        title: "Default arguments and overloading",
        content: [
          "Default arguments give a parameter a value when the caller omits it (int area(int l, int b = 5)); they must be the rightmost parameters. Function overloading means several functions share one name but differ in the number or types of parameters. The return type alone cannot distinguish overloads.",
        ],
        examples: [
          {
            title: "Example 3: Default arguments and overloading",
            code: `#include <iostream>
using namespace std;

int area(int l, int b = 5)        { return l * b; }       // default argument
double area(double r)             { return 3.14 * r * r; } // overloaded
int area(int a, int b, int c)     { return a * b * c; }   // overloaded

int main() {
    cout << area(4) << endl;
    cout << area(4, 3) << endl;
    cout << area(2.0) << endl;
    cout << area(2, 3, 4) << endl;
    return 0;
}`,
            output: `20
12
12.56
24`,
          },
        ],
        mcqs: [
          {
            id: "m7-q9",
            number: 9,
            level: "Basic",
            question: "Where must default arguments appear?",
            options: ["First", "Anywhere", "Rightmost parameters", "Only in main"],
            correctIndex: 2,
            explanation: "Any parameter with a default value must have defaults for all parameters to its right.",
          },
        ],
        conceptQuestions: [
          {
            id: "m7-cq3",
            number: 3,
            question: "What is function overloading?",
            answer: "Defining several functions with the same name but different parameter lists.",
          },
        ],
        codingQuestions: [
          {
            id: "m7-code4",
            number: 4,
            difficulty: "Easy",
            prompt: "Write a function that checks whether a number is even or odd.",
          },
          {
            id: "m7-code5",
            number: 5,
            difficulty: "Easy",
            prompt: "Write a function that returns the sum of digits of a number.",
          },
          {
            id: "m7-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Write an overloaded function area() for circle, rectangle and triangle.",
          },
        ],
      },
      {
        id: "7.6",
        title: "Recursion (introduction)",
        content: [
          "A function that calls itself is recursive. Every recursive function needs a base case that stops the recursion and a recursive case that moves towards it. Factorial is the classic example: fact(n) = n x fact(n - 1) with fact(0) = 1. Missing the base case causes infinite recursion and a stack overflow.",
        ],
        examples: [
          {
            title: "Example 4: Recursion and a loop-based Fibonacci",
            code: `#include <iostream>
using namespace std;

long long fact(int n) {
    if (n <= 1) return 1;           // base case
    return n * fact(n - 1);         // recursive case
}

void fibonacci(int n) {
    int a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        cout << a << " ";
        int next = a + b;
        a = b;
        b = next;
    }
    cout << endl;
}

int main() {
    cout << "5! = " << fact(5) << endl;
    cout << "10! = " << fact(10) << endl;
    fibonacci(8);
    return 0;
}`,
            output: `5! = 120
10! = 3628800
0 1 1 2 3 5 8 13 `,
          },
          {
            title: "Example 5: Function call stack",
            code: `#include <iostream>
using namespace std;

void c() { cout << "c running" << endl; }
void b() { cout << "b starts" << endl; c(); cout << "b ends" << endl; }
void a() { cout << "a starts" << endl; b(); cout << "a ends" << endl; }

int main() {
    a();
    return 0;
}`,
            output: `a starts
b starts
c running
b ends
a ends`,
          },
        ],
        mcqs: [
          {
            id: "m7-q10",
            number: 10,
            level: "Basic",
            question: "What is the value of fact(4) if fact(n) = n * fact(n - 1), fact(0) = 1?",
            options: ["10", "16", "24", "120"],
            correctIndex: 2,
            explanation: "4 * 3 * 2 * 1 = 24.",
          },
          {
            id: "m7-q11",
            number: 11,
            level: "Basic",
            question: "Missing base case in a recursive function leads to:",
            options: [
              "Faster code",
              "Infinite recursion and stack overflow",
              "A warning only",
              "Nothing",
            ],
            correctIndex: 1,
            explanation: "Without a stopping base condition, stack frames accumulate until stack memory runs out.",
          },
        ],
        conceptQuestions: [
          {
            id: "m7-cq4",
            number: 4,
            question: "What is a base case?",
            answer: "The condition in a recursive function that stops further recursive calls.",
          },
        ],
        codingQuestions: [
          {
            id: "m7-code7",
            number: 7,
            difficulty: "Medium",
            prompt: "Write factorial(n) using a loop and again using recursion.",
          },
          {
            id: "m7-code8",
            number: 8,
            difficulty: "Medium",
            prompt: "Write power(base, exp) recursively without using pow.",
          },
          {
            id: "m7-code9",
            number: 9,
            difficulty: "Medium",
            prompt: "Trace on paper the call stack for a() calling b() calling c() and verify it with prints.",
          },
        ],
      },
      {
        id: "7.7",
        title: "Function call stack",
        content: [
          "When a function is called, a stack frame holding its parameters and local variables is pushed onto the call stack. When it finishes, the frame is popped and control returns to the caller. If a() calls b() and b() calls c(), then c finishes first, then b, then a (last in, first out). Very deep or endless recursion fills the stack and crashes the program (stack overflow).",
        ],
        mcqs: [
          {
            id: "m7-q12",
            number: 12,
            level: "Basic",
            question: "In a call stack, the function that finishes first is:",
            options: ["The first one called", "The last one called", "main", "Random"],
            correctIndex: 1,
            explanation: "The call stack follows Last-In, First-Out (LIFO), so the most recently called function finishes first.",
          },
        ],
        conceptQuestions: [
          {
            id: "m7-cq5",
            number: 5,
            question: "What is a stack overflow?",
            answer: "The call stack runs out of space, usually due to endless or too deep recursion.",
          },
        ],
      },
      {
        id: "7.8",
        title: "Reference variables",
        content: [
          "A reference variable gives another name to an existing variable: int &temp = a;. Both names refer to the same memory block, so changing one changes the other. A reference must be initialised when declared. This is exactly why pass by reference works: the parameter becomes another name for the caller's variable.",
        ],
        syntax: {
          title: "Syntax: Function forms",
          code: `returnType functionName(type param1, type param2);   // declaration
returnType functionName(type param1, type param2) { // definition
    ...
    return value;
}
void swapRef(int &a, int &b);                       // reference parameters`,
        },
        intuition:
          "Function ek chhoti machine hai: input do, kaam karo, output lo. Pass by value mein machine ko original ki photocopy milti hai, isliye original safe rehta hai. Pass by reference mein original hi mil jaata hai, isliye swap jaise kaam possible hote hain.",
        examples: [
          {
            title: "Example 6: Reference variable",
            code: `#include <iostream>
using namespace std;

int main() {
    int a = 5;
    int &temp = a;            // temp is another name for a
    temp++;
    cout << "a = " << a << ", temp = " << temp << endl;
    cout << "Same address? " << (&a == &temp) << endl;
    return 0;
}`,
            output: `a = 6, temp = 6
Same address? 1`,
          },
        ],
        mcqs: [
          {
            id: "m7-q13",
            number: 13,
            level: "Basic",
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
            id: "m7-cq6",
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
    id: 8,
    slug: "08_Arrays (1D, 2D and Passing to Functions)",
    title: "Arrays (1D, 2D and Passing to Functions)",
    shortTitle: "08_Arrays (1D, 2D and Passing to Functions)",
    topicsCovered: "Arrays, indexing, 2D arrays, passing arrays to functions",
    objectives: [
      "Declare, initialise and traverse one-dimensional arrays.",
      "Work with two-dimensional arrays (matrices).",
      "Pass arrays to functions.",
      "Avoid out-of-bounds access.",
    ],
    topics: [
      {
        id: "8.1",
        title: "What is an array?",
        content: [
          "An array stores a fixed number of elements of the same type in contiguous memory. Declaration: int marks[5];. Initialisation: int marks[5] = {90, 80, 70, 60, 50};. Elements are accessed by index starting at 0, so marks[0] is the first and marks[4] is the last for size 5.",
        ],
        mcqs: [
          {
            id: "m8-q1",
            number: 1,
            level: "Basic",
            question: "Index of the first element:",
            options: ["1", "0", "-1", "Depends"],
            correctIndex: 1,
            explanation: "C++ arrays are zero-indexed, so the first element is always at index 0.",
          },
          {
            id: "m8-q2",
            number: 2,
            level: "Basic",
            question: "int a[5]; has valid indexes:",
            options: ["1 to 5", "0 to 5", "0 to 4", "1 to 4"],
            correctIndex: 2,
            explanation: "An array of size 5 has valid indexes 0, 1, 2, 3, and 4.",
          },
          {
            id: "m8-q3",
            number: 3,
            level: "Basic",
            question: "Array elements are stored:",
            options: ["Randomly", "In contiguous memory", "In a tree", "In a file"],
            correctIndex: 1,
            explanation: "Elements of an array occupy adjacent memory addresses.",
          },
          {
            id: "m8-q4",
            number: 4,
            level: "Basic",
            question: "int m[3][4] has how many elements?",
            options: ["7", "12", "3", "4"],
            correctIndex: 1,
            explanation: "3 rows x 4 columns = 12 integer elements.",
          },
        ],
        conceptQuestions: [
          {
            id: "m8-cq1",
            number: 1,
            question: "What is an array?",
            answer: "A fixed-size collection of elements of the same type stored in contiguous memory.",
          },
          {
            id: "m8-cq2",
            number: 2,
            question: "How is a 2D array stored in memory?",
            answer: "Row by row in contiguous memory (row-major order).",
          },
        ],
        codingQuestions: [
          {
            id: "m8-code1",
            number: 1,
            difficulty: "Medium",
            prompt: "Count how many times a given number occurs in an array.",
          },
        ],
      },
      {
        id: "8.2",
        title: "Traversal and common operations",
        content: [
          "Use a for loop with i from 0 to size - 1 to read, print, sum, find the maximum or minimum, search or reverse. The element count of an array declared in the same scope is sizeof(arr) / sizeof(arr[0]). Partial initialisation fills the remaining elements with zero (int a[5] = {1};).",
        ],
        examples: [
          {
            title: "Example 1: Sum, maximum and minimum",
            code: `#include <iostream>
using namespace std;

int main() {
    int arr[6] = {12, 45, 7, 89, 23, 56};
    int n = sizeof(arr) / sizeof(arr[0]);
    int sum = 0, mx = arr[0], mn = arr[0];

    for (int i = 0; i < n; i++) {
        sum += arr[i];
        if (arr[i] > mx) mx = arr[i];
        if (arr[i] < mn) mn = arr[i];
    }
    cout << "Count = " << n << endl;
    cout << "Sum = " << sum << ", Max = " << mx << ", Min = " << mn << endl;
    cout << "Average = " << (double)sum / n << endl;
    return 0;
}`,
            output: `Count = 6
Sum = 232, Max = 89, Min = 7
Average = 38.6667`,
          },
          {
            title: "Example 2: Taking array input (input: 5 elements)",
            code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cout << "How many numbers? ";
    cin >> n;
    int a[100];
    for (int i = 0; i < n; i++) cin >> a[i];

    cout << "Reversed: ";
    for (int i = n - 1; i >= 0; i--) cout << a[i] << " ";
    cout << endl;
    return 0;
}`,
            input: `5
10 20 30 40 50`,
            output: `How many numbers? Reversed: 50 40 30 20 10 `,
          },
          {
            title: "Example 3: 2D array (matrix)",
            code: `#include <iostream>
using namespace std;

int main() {
    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
    for (int i = 0; i < 2; i++) {
        int rowSum = 0;
        for (int j = 0; j < 3; j++) {
            cout << m[i][j] << " ";
            rowSum += m[i][j];
        }
        cout << "| row sum = " << rowSum << endl;
    }
    return 0;
}`,
            output: `1 2 3 | row sum = 6
4 5 6 | row sum = 15`,
          },
        ],
        mcqs: [
          {
            id: "m8-q5",
            number: 5,
            level: "Basic",
            question: "Number of elements in int arr[8] can be found by:",
            options: ["sizeof(arr)", "sizeof(arr) / sizeof(arr[0])", "len(arr)", "arr.size"],
            correctIndex: 1,
            explanation: "Dividing total array byte size by one element's byte size gives the element count.",
          },
          {
            id: "m8-q6",
            number: 6,
            level: "Basic",
            question: "Which loop style is best for printing all elements?",
            options: ["for with index", "goto", "switch", "none"],
            correctIndex: 0,
            explanation: "A for loop iterates cleanly from index 0 to n - 1.",
          },
        ],
        codingQuestions: [
          {
            id: "m8-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Find the largest and smallest element of an array.",
          },
          {
            id: "m8-code3",
            number: 3,
            difficulty: "Easy",
            prompt: "Print the sum and average of array elements.",
          },
          {
            id: "m8-code4",
            number: 4,
            difficulty: "Easy",
            prompt: "Reverse an array in place.",
          },
          {
            id: "m8-code5",
            number: 5,
            difficulty: "Medium",
            prompt: "Find the second largest element in one pass.",
          },
          {
            id: "m8-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Add two matrices and transpose a 3 by 3 matrix.",
          },
          {
            id: "m8-code7",
            number: 7,
            difficulty: "Hard",
            prompt: "Rotate an array by k positions using O(1) extra space.",
          },
          {
            id: "m8-code8",
            number: 8,
            difficulty: "Medium",
            prompt: "Write a function that takes a 2D array and returns the sum of its diagonal.",
          },
          {
            id: "m8-code9",
            number: 9,
            difficulty: "Hard",
            prompt: "Rotate an N x N matrix by 90 degrees in place.",
          },
        ],
      },
      {
        id: "8.3",
        title: "Out-of-bounds access",
        content: [
          "C++ does not check bounds. Reading or writing arr[10] for a size-5 array is undefined behaviour: it may print garbage, corrupt other variables or crash. Always keep the index between 0 and size - 1.",
        ],
        mcqs: [
          {
            id: "m8-q7",
            number: 7,
            level: "Basic",
            question: "What does int a[5] = {1}; store in a[3]?",
            options: ["1", "Garbage", "0", "Error"],
            correctIndex: 2,
            explanation: "Partial brace initialisation fills unspecified trailing elements with 0.",
          },
          {
            id: "m8-q8",
            number: 8,
            level: "Basic",
            question: "Accessing a[10] when size is 5 is:",
            options: ["A compile error always", "Undefined behaviour", "Safe", "Returns 0"],
            correctIndex: 1,
            explanation: "C++ performs no automatic bounds check, so out-of-range indexing is undefined behaviour.",
          },
          {
            id: "m8-q9",
            number: 9,
            level: "Basic",
            question: "Time to access arr[i] is:",
            options: ["O(n)", "O(log n)", "O(1)", "O(n squared)"],
            correctIndex: 2,
            explanation: "Address = base + i * sizeof(element) computes in constant O(1) time.",
          },
        ],
        conceptQuestions: [
          {
            id: "m8-cq3",
            number: 3,
            question: "What happens on an out-of-bounds access?",
            answer: "Undefined behaviour: garbage values, memory corruption or a crash.",
          },
        ],
      },
      {
        id: "8.4",
        title: "Two-dimensional arrays",
        content: [
          "A 2D array is an array of arrays: int m[3][4]; has 3 rows and 4 columns. Access with m[row][col]. Use nested loops to traverse. Row-wise traversal is cache friendly.",
        ],
      },
      {
        id: "8.5",
        title: "Arrays and functions",
        content: [
          "When an array is passed to a function it decays to a pointer to its first element, so the function can change the original array and does not know its size. Pass the size as a separate parameter: void printArray(int arr[], int n).",
        ],
        mcqs: [
          {
            id: "m8-q10",
            number: 10,
            level: "Basic",
            question: "A function receiving an array parameter can:",
            options: ["Not change it", "Change the original", "Only read", "Delete it"],
            correctIndex: 1,
            explanation: "Because only the base address is passed, modifications affect the caller's array.",
          },
        ],
        conceptQuestions: [
          {
            id: "m8-cq4",
            number: 4,
            question: "Why must the size be passed to a function with the array?",
            answer: "The array decays to a pointer, which carries no size information.",
          },
        ],
      },
      {
        id: "8.6",
        title: "Passing 2D arrays to functions",
        content: [
          "A 2D array is passed with its column size specified, because the compiler needs the column count to compute the position of each element: void printMatrix(int arr[][3], int rows). Only the first dimension can be left empty. As with 1D arrays, only the base address is passed, so the function works on the original array and not on a copy.",
        ],
        syntax: {
          title: "Syntax: Array forms",
          code: `type name[size];
type name[size] = {v1, v2, v3};
type matrix[rows][cols];
void fn(int arr[], int n);`,
        },
        intuition:
          "Array ek line mein rakhe dibbon jaisa hai, har dibba index se milta hai. Index 0 se shuru hota hai, isliye size 5 wale array ka last valid index 4 hai. 5 par jaoge to garbage ya crash milega.",
        examples: [
          {
            title: "Example 4: Passing an array to functions",
            code: `#include <iostream>
using namespace std;

void printArray(int arr[], int n) {
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << endl;
}

void doubleAll(int arr[], int n) {       // changes the original array
    for (int i = 0; i < n; i++) arr[i] *= 2;
}

int main() {
    int a[4] = {1, 2, 3, 4};
    printArray(a, 4);
    doubleAll(a, 4);
    printArray(a, 4);
    return 0;
}`,
            output: `1 2 3 4 
2 4 6 8 `,
          },
          {
            title: "Example 5: Passing a 2D array to a function",
            code: `#include <iostream>
using namespace std;

void printMatrix(int arr[][3], int rows) {
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < 3; j++) cout << arr[i][j] << " ";
        cout << endl;
    }
}

int main() {
    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
    printMatrix(m, 2);
    return 0;
}`,
            output: `1 2 3 
4 5 6 `,
          },
        ],
        mcqs: [
          {
            id: "m8-q11",
            number: 11,
            level: "Basic",
            question: "When passing a 2D array to a function, which size must be specified?",
            options: ["Row size", "Column size", "Neither", "Total elements only"],
            correctIndex: 1,
            explanation: "The compiler needs the column width to calculate the memory offset of row i.",
          },
          {
            id: "m8-q12",
            number: 12,
            level: "Basic",
            question: "Arrays are passed to functions as:",
            options: ["A full copy", "The base address", "A string", "A reference to nothing"],
            correctIndex: 1,
            explanation: "Passing an array passes a pointer to its first element (its base address).",
          },
        ],
        conceptQuestions: [
          {
            id: "m8-cq5",
            number: 5,
            question: "Why do arrays start at index 0?",
            answer: "The index is an offset from the start address, so the first element has offset 0.",
          },
          {
            id: "m8-cq6",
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
];
