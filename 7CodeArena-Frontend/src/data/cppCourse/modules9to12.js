export const modules9to12 = [
  {
    id: 9,
    slug: "09_Character Arrays, ASCII & Strings",
    title: "Character Arrays, ASCII & Strings",
    shortTitle: "09_Character Arrays, ASCII & Strings",
    topicsCovered: "Char arrays and null character, ASCII values, std::string and its functions",
    objectives: [
      "Create and manipulate std::string objects.",
      "Read single words and full lines of text.",
      "Use common string functions (length, find, substr, append, erase).",
      "Traverse strings to count, reverse and compare.",
    ],
    topics: [
      {
        id: "9.1",
        title: "What is a string?",
        content: [
          'A string is a sequence of characters. In C++ the string class from <string> manages memory for you, grows automatically and offers many helper functions. Declaration: string s = "Hello";. Characters are accessed by index (s[0] is \'H\'). Strings use double quotes; single characters use single quotes.',
        ],
        mcqs: [
          {
            id: "m9-q1",
            number: 1,
            level: "Basic",
            question: "Which header declares the string class?",
            options: ["<cstring>", "<string>", "<str>", "<chars>"],
            correctIndex: 1,
            explanation: "std::string is declared in the <string> standard header.",
          },
          {
            id: "m9-q2",
            number: 2,
            level: "Basic",
            question: "Which string literal is valid for a single character?",
            options: ['"a"', "'a'", "`a`", "(a)"],
            correctIndex: 1,
            explanation: "A single character literal in C++ is enclosed in single quotes: 'a'.",
          },
          {
            id: "m9-q3",
            number: 3,
            level: "Basic",
            question: 'What is s[0] for s = "Hello"?',
            options: ["H", "e", "Hello", "0"],
            correctIndex: 0,
            explanation: "Index 0 holds the first character of the string, which is 'H'.",
          },
        ],
        conceptQuestions: [
          {
            id: "m9-cq1",
            number: 1,
            question: "Difference between std::string and a char array?",
            answer: "string manages its own memory and offers many functions; a char array has a fixed size and needs <cstring> functions.",
          },
        ],
        codingQuestions: [
          {
            id: "m9-code1",
            number: 1,
            difficulty: "Medium",
            prompt: "Count how many times a character appears in a string.",
          },
        ],
      },
      {
        id: "9.2",
        title: "Operations",
        content: [
          "+ and += join strings. length() or size() gives the number of characters. empty() tests for an empty string. Comparison with ==, !=, <, > works directly and is alphabetical. Useful functions: substr(pos, len), find(text) (returns string::npos when absent), append(), insert(), erase(), replace(), push_back() and pop_back().",
        ],
        examples: [
          {
            title: "Example 1: Basic string operations",
            code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s = "Hello";
    string t = s + " World";
    cout << t << endl;
    cout << "Length: " << t.length() << endl;
    cout << "First char: " << t[0] << endl;
    cout << "Position of World: " << t.find("World") << endl;
    cout << "Substring: " << t.substr(0, 5) << endl;

    t.append("!");
    t.replace(0, 5, "Hi");
    cout << t << endl;

    if (t.find("Python") == string::npos) cout << "Python not found" << endl;
    cout << (string("apple") < string("banana")) << endl;
    return 0;
}`,
            output: `Hello World
Length: 11
First char: H
Position of World: 6
Substring: Hello
Hi World!
Python not found
1`,
          },
        ],
        mcqs: [
          {
            id: "m9-q4",
            number: 4,
            level: "Basic",
            question: 'string s = "abc"; s.length() is:',
            options: ["2", "3", "4", "0"],
            correctIndex: 1,
            explanation: '"abc" has 3 characters, so length() returns 3.',
          },
          {
            id: "m9-q5",
            number: 5,
            level: "Basic",
            question: "find() returns what when nothing is found?",
            options: ["-1", "0", "string::npos", "false"],
            correctIndex: 2,
            explanation: "When a substring is not present, find() returns string::npos.",
          },
          {
            id: "m9-q6",
            number: 6,
            level: "Basic",
            question: 'What does s.substr(1, 3) return for s = "abcdef"?',
            options: ["abc", "bcd", "bcde", "cde"],
            correctIndex: 1,
            explanation: "substr(1, 3) starts at index 1 ('b') and takes 3 characters: \"bcd\".",
          },
        ],
        conceptQuestions: [
          {
            id: "m9-cq2",
            number: 2,
            question: "What is string::npos?",
            answer: "A special constant meaning 'not found' returned by find().",
          },
        ],
        codingQuestions: [
          {
            id: "m9-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Print the length of a string and its first and last character.",
          },
          {
            id: "m9-code3",
            number: 3,
            difficulty: "Medium",
            prompt: "Check whether a string is a palindrome.",
          },
          {
            id: "m9-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Reverse the words of a sentence.",
          },
          {
            id: "m9-code5",
            number: 5,
            difficulty: "Hard",
            prompt: "Check whether two strings are anagrams in O(n).",
          },
        ],
      },
      {
        id: "9.3",
        title: "Reading strings",
        content: [
          'cin >> s stops at the first whitespace, so "Divya Dwivedi" gives only "Divya". getline(cin, s) reads the full line. If a number was read with cin just before, call cin.ignore() to remove the leftover newline before getline.',
        ],
        examples: [
          {
            title: "Example 2: Reading a full line (input: 5, then Divya Dwivedi)",
            code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    int roll;
    string name;
    cout << "Enter roll number: ";
    cin >> roll;
    cin.ignore();              // remove the leftover newline
    cout << "Enter full name: ";
    getline(cin, name);
    cout << roll << " - " << name << endl;
    return 0;
}`,
            input: `5
Divya Dwivedi`,
            output: `Enter roll number: Enter full name: 5 - Divya Dwivedi`,
          },
        ],
        mcqs: [
          {
            id: "m9-q7",
            number: 7,
            level: "Basic",
            question: "Which function reads a full line?",
            options: ["cin", "getline", "gets", "scanf"],
            correctIndex: 1,
            explanation: "getline(cin, s) reads spaces and stops only at a newline.",
          },
          {
            id: "m9-q8",
            number: 8,
            level: "Basic",
            question: "C-style strings end with:",
            options: ["newline", "'\\0'", "space", "EOF"],
            correctIndex: 1,
            explanation: "The null terminator '\\0' (ASCII 0) marks the end of a C-style char array.",
          },
          {
            id: "m9-q9",
            number: 9,
            level: "Basic",
            question: "Which is true about cin >> s with input 'good morning'?",
            options: ["s = good morning", "s = good", "s = morning", "error"],
            correctIndex: 1,
            explanation: "cin >> stops at the space after 'good'.",
          },
        ],
        conceptQuestions: [
          {
            id: "m9-cq3",
            number: 3,
            question: "Why does cin >> name miss the surname?",
            answer: "cin stops reading at whitespace.",
          },
        ],
      },
      {
        id: "9.4",
        title: "C-style strings",
        content: [
          "A C-style string is a char array ending with the null character '\\0'. Functions from <cstring> such as strlen, strcpy, strcmp and strcat work on them. std::string is safer and easier, so prefer it, but you will meet char arrays in older code and interviews.",
        ],
        examples: [
          {
            title: "Example 4: C-style strings",
            code: `#include <iostream>
#include <cstring>
using namespace std;

int main() {
    char name[20] = "Divya";
    cout << "Length: " << strlen(name) << endl;
    strcat(name, "D");
    cout << name << endl;
    cout << strcmp("abc", "abc") << endl;    // 0 means equal
    return 0;
}`,
            output: `Length: 5
DivyaD
0`,
          },
        ],
        conceptQuestions: [
          {
            id: "m9-cq4",
            number: 4,
            question: "How do you check if two strings are anagrams?",
            answer: "Sort both and compare, or compare character frequency counts.",
          },
        ],
        codingQuestions: [
          {
            id: "m9-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Count characters in a char array without using strlen by scanning for the null character.",
          },
        ],
      },
      {
        id: "9.5",
        title: "Looping over a string",
        content: [
          "Use for (int i = 0; i < s.length(); i++) or a range-based loop for (char c : s). Common tasks: counting vowels, reversing, checking palindromes, converting case with toupper() and tolower() from <cctype>.",
        ],
        examples: [
          {
            title: "Example 3: Vowel count, reverse and palindrome (input: madam)",
            code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    cin >> s;

    int vowels = 0;
    for (char c : s) {
        if (c=='a' || c=='e' || c=='i' || c=='o' || c=='u') vowels++;
    }
    cout << "Vowels: " << vowels << endl;

    string rev = "";
    for (int i = s.length() - 1; i >= 0; i--) rev += s[i];
    cout << "Reverse: " << rev << endl;
    cout << (s == rev ? "Palindrome" : "Not a palindrome") << endl;
    return 0;
}`,
            input: `madam`,
            output: `Vowels: 2
Reverse: madam
Palindrome`,
          },
        ],
        conceptQuestions: [
          {
            id: "m9-cq5",
            number: 5,
            question: "How do you convert a string to uppercase?",
            answer: "Loop over it and apply toupper() to each character.",
          },
        ],
        codingQuestions: [
          {
            id: "m9-code7",
            number: 7,
            difficulty: "Easy",
            prompt: "Count the vowels and consonants in a string.",
          },
        ],
      },
      {
        id: "9.6",
        title: "Character arrays and the null character",
        content: [
          'A character array stores characters in contiguous memory and must end with the null character \'\\0\' (ASCII value 0) to mark where the string stops. cout prints a char array until it reaches the null character. If you write char word[10] = "Hello"; the compiler adds the null for you, and the remaining positions are also zero.',
        ],
        examples: [
          {
            title: "Example 5: Null character and ASCII",
            code: `#include <iostream>
using namespace std;

int main() {
    char name[6] = {'D', 'i', 'v', 'y', 'a', '\\0'};
    cout << name << endl;              // stops at the null character

    char word[10] = "Hello";
    cout << word << " | code after last letter: " << (int)word[5] << endl;

    for (char c = 'A'; c <= 'E'; c++) cout << c << "=" << (int)c << " ";
    cout << endl;
    return 0;
}`,
            output: `Divya
Hello | code after last letter: 0
A=65 B=66 C=67 D=68 E=69 `,
          },
        ],
        mcqs: [
          {
            id: "m9-q10",
            number: 10,
            level: "Basic",
            question: 'Output of cout << (string("a") + "b");',
            options: ["a b", "ab", "b", "error"],
            correctIndex: 1,
            explanation: 'Concatenating std::string("a") with "b" yields "ab".',
          },
          {
            id: "m9-q11",
            number: 11,
            level: "Basic",
            question: "A char array representing a string must end with:",
            options: ["Space", "'\\0'", "newline", "'e'"],
            correctIndex: 1,
            explanation: "Without '\\0', string functions and cout keep reading past the array.",
          },
          {
            id: "m9-q12",
            number: 12,
            level: "Basic",
            question: "ASCII value of 'A' is:",
            options: ["97", "65", "48", "0"],
            correctIndex: 1,
            explanation: "'A' has ASCII code 65 ('a' is 97 and '0' is 48).",
          },
          {
            id: "m9-q13",
            number: 13,
            level: "Basic",
            question: "cout prints a char array until:",
            options: ["Its size", "The null character", "A space", "A newline"],
            correctIndex: 1,
            explanation: "cout stops printing a char* string when it encounters '\\0'.",
          },
        ],
        conceptQuestions: [
          {
            id: "m9-cq6",
            number: 6,
            question: "What is the null character?",
            answer: "'\\0', the character with ASCII value 0 that marks the end of a C-style string.",
          },
        ],
      },
      {
        id: "9.7",
        title: "ASCII values",
        content: [
          "Characters are stored internally as integers: 'A' is 65, 'a' is 97 and '0' is 48. Casting a char to int shows the code, and looping from 'A' to 'Z' walks through the alphabet. Lowercase and uppercase letters differ by 32.",
        ],
        syntax: {
          title: "Syntax: String forms",
          code: `string s = "text";
s.length();   s[i];   s + t;   s.substr(pos, len);   s.find("x");
getline(cin, s);
char name[20] = "abc";     // C-style string`,
        },
        intuition:
          "Pehle strings char array ki tarah handle karni padti thi, ab string class sab khud sambhal leti hai. cin >> sirf ek word leta hai kyunki space par ruk jaata hai, poori line chahiye to getline use karo.",
        codingQuestions: [
          {
            id: "m9-code8",
            number: 8,
            difficulty: "Easy",
            prompt: "Convert a string to uppercase and then to lowercase.",
          },
          {
            id: "m9-code9",
            number: 9,
            difficulty: "Easy",
            prompt: "Print the ASCII values of A to Z.",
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
    id: 10,
    slug: "10_Pointers, Stack & Heap Memory, Dynamic Allocation",
    title: "Pointers, Stack & Heap Memory, Dynamic Allocation",
    shortTitle: "10_Pointers, Stack & Heap Memory, Dynamic Allocation",
    topicsCovered: "Pointers, address-of and dereference operators, stack vs heap memory, new and delete, dynamic arrays",
    objectives: [
      "Explain memory addresses and the & and * operators.",
      "Declare and use pointers, including pointers to array elements.",
      "Differentiate pointers and references.",
      "Allocate and free memory with new and delete.",
    ],
    topics: [
      {
        id: "10.1",
        title: "Memory and addresses",
        content: [
          "Every variable lives at a memory address. The address-of operator & gives that address: &x. A pointer is a variable that stores an address. Declaration: int *p = &x; means p is a pointer to int and holds the address of x.",
        ],
        mcqs: [
          {
            id: "m10-q1",
            number: 1,
            level: "Basic",
            question: "Which operator gives the address of a variable?",
            options: ["*", "&", "->", "%"],
            correctIndex: 1,
            explanation: "The unary address-of operator & returns a variable's memory address.",
          },
          {
            id: "m10-q2",
            number: 2,
            level: "Basic",
            question: "int *p; (uninitialised) holds:",
            options: ["nullptr", "0", "A garbage address", "The value 0"],
            correctIndex: 2,
            explanation: "An uninitialised local pointer holds an indeterminate garbage address.",
          },
        ],
        conceptQuestions: [
          {
            id: "m10-cq1",
            number: 1,
            question: "What is a pointer?",
            answer: "A variable that stores the memory address of another variable.",
          },
          {
            id: "m10-cq2",
            number: 2,
            question: "What is a dangling pointer?",
            answer: "A pointer that still holds the address of memory that has been freed or gone out of scope.",
          },
        ],
      },
      {
        id: "10.2",
        title: "Dereferencing",
        content: [
          "The dereference operator * accesses the value stored at the address held by a pointer. *p reads x, and *p = 20; changes x. Be careful: * in a declaration means 'pointer type', while * in an expression means 'value at'.",
        ],
        examples: [
          {
            title: "Example 1: Address, dereference and modification",
            code: `#include <iostream>
using namespace std;

int main() {
    int x = 10;
    int *p = &x;
    cout << "x = " << x << ", *p = " << *p << endl;
    cout << "p holds the address of x? " << (p == &x) << endl;

    *p = 20;                    // changes x
    cout << "x after *p = 20: " << x << endl;

    int *q = nullptr;
    if (q == nullptr) cout << "q points to nothing" << endl;
    return 0;
}`,
            output: `x = 10, *p = 10
p holds the address of x? 1
x after *p = 20: 20
q points to nothing`,
          },
        ],
        mcqs: [
          {
            id: "m10-q3",
            number: 3,
            level: "Basic",
            question: "If int *p = &x; then *p is:",
            options: ["The address of x", "The value of x", "The size of x", "The address of p"],
            correctIndex: 1,
            explanation: "Dereferencing p with *p accesses the value stored at x.",
          },
        ],
        codingQuestions: [
          {
            id: "m10-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Print a variable's value through a pointer and change it through the pointer.",
          },
          {
            id: "m10-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Swap two numbers using pointers.",
          },
        ],
      },
      {
        id: "10.3",
        title: "nullptr and safety",
        content: [
          "A pointer that points nowhere should be set to nullptr (C++11). Dereferencing nullptr or an uninitialised pointer crashes the program. Always initialise pointers and check for nullptr before use.",
        ],
        mcqs: [
          {
            id: "m10-q4",
            number: 4,
            level: "Basic",
            question: "The keyword for an empty pointer in modern C++:",
            options: ["0.0", "NULLPTR", "nullptr", "void"],
            correctIndex: 2,
            explanation: "nullptr (lowercase) is the type-safe null pointer literal introduced in C++11.",
          },
        ],
      },
      {
        id: "10.4",
        title: "Pointer arithmetic and arrays",
        content: [
          "An array name is the address of its first element, so int *p = arr; works. p + 1 moves to the next element (it advances by sizeof(int) bytes), and *(p + i) equals arr[i]. Pointer arithmetic lets you walk through arrays without indexes.",
        ],
        examples: [
          {
            title: "Example 2: Pointers and arrays",
            code: `#include <iostream>
using namespace std;

int main() {
    int arr[5] = {10, 20, 30, 40, 50};
    int *p = arr;
    cout << *p << " " << *(p + 1) << " " << p[2] << endl;

    p++;                        // moves to the next int
    cout << "After p++: " << *p << endl;

    for (int *q = arr; q < arr + 5; q++) cout << *q << " ";
    cout << endl;
    return 0;
}`,
            output: `10 20 30
After p++: 20
10 20 30 40 50 `,
          },
        ],
        mcqs: [
          {
            id: "m10-q5",
            number: 5,
            level: "Basic",
            question: "p + 1 for an int pointer typically moves the address by:",
            options: ["1 byte", "2 bytes", "4 bytes", "8 bytes always"],
            correctIndex: 2,
            explanation: "Pointer arithmetic scales by sizeof(int), which is typically 4 bytes.",
          },
          {
            id: "m10-q6",
            number: 6,
            level: "Basic",
            question: "arr[i] is equivalent to:",
            options: ["*(arr + i)", "&(arr + i)", "arr * i", "arr & i"],
            correctIndex: 0,
            explanation: "Array indexing arr[i] is defined as *(arr + i).",
          },
          {
            id: "m10-q7",
            number: 7,
            level: "Basic",
            question: "The -> operator is used with:",
            options: ["Objects", "Pointers to objects", "Arrays", "Strings"],
            correctIndex: 1,
            explanation: "ptr->member dereferences a pointer to an object and accesses its member.",
          },
        ],
        codingQuestions: [
          {
            id: "m10-code3",
            number: 3,
            difficulty: "Easy",
            prompt: "Traverse an array and print its elements using pointer arithmetic.",
          },
          {
            id: "m10-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Find the sum and maximum of an array using only pointers.",
          },
          {
            id: "m10-code5",
            number: 5,
            difficulty: "Hard",
            prompt: "Reverse an array in place using two pointers (start and end).",
          },
        ],
      },
      {
        id: "10.5",
        title: "References",
        content: [
          "A reference (int &r = x;) is another name for an existing variable. It must be initialised, cannot be re-pointed to another variable and cannot be null. References give clean pass-by-reference syntax. Pointers can be reassigned, can be null and support arithmetic.",
        ],
        examples: [
          {
            title: "Example 3: Swap with pointers and a reference alias",
            code: `#include <iostream>
using namespace std;

void swapPtr(int *a, int *b) { int t = *a; *a = *b; *b = t; }

int main() {
    int x = 3, y = 9;
    swapPtr(&x, &y);
    cout << "After swap: " << x << " " << y << endl;

    int &r = x;                 // r is another name for x
    r = 100;
    cout << "x after r = 100: " << x << endl;
    return 0;
}`,
            output: `After swap: 9 3
x after r = 100: 100`,
          },
        ],
        mcqs: [
          {
            id: "m10-q8",
            number: 8,
            level: "Basic",
            question: "Which is true about references?",
            options: [
              "They can be null",
              "They must be initialised",
              "They can be re-pointed",
              "They support arithmetic",
            ],
            correctIndex: 1,
            explanation: "A C++ reference must be bound at declaration and cannot be re-seated or null.",
          },
        ],
        conceptQuestions: [
          {
            id: "m10-cq3",
            number: 3,
            question: "What is the difference between a pointer and a reference?",
            answer: "A reference is an alias that must be initialised and cannot change or be null; a pointer can be reassigned, null and used with arithmetic.",
          },
        ],
      },
      {
        id: "10.6",
        title: "Dynamic memory",
        content: [
          "new allocates memory on the heap at run time and returns its address: int *p = new int; or int *a = new int[n];. The programmer must release it: delete p; and delete[] a;. Forgetting to delete causes a memory leak; deleting twice or using memory after delete is a serious bug. After deleting, set the pointer to nullptr.",
        ],
        examples: [
          {
            title: "Example 4: Dynamic memory with new and delete",
            code: `#include <iostream>
using namespace std;

int main() {
    int *p = new int;
    *p = 42;
    cout << "Single value: " << *p << endl;
    delete p;
    p = nullptr;

    int n = 4;
    int *a = new int[n];
    for (int i = 0; i < n; i++) a[i] = (i + 1) * 10;
    for (int i = 0; i < n; i++) cout << a[i] << " ";
    cout << endl;
    delete[] a;
    a = nullptr;
    return 0;
}`,
            output: `Single value: 42
10 20 30 40 `,
          },
        ],
        mcqs: [
          {
            id: "m10-q9",
            number: 9,
            level: "Basic",
            question: "A memory leak occurs when:",
            options: [
              "delete is used twice",
              "Allocated memory is never freed",
              "A pointer is null",
              "A reference is used",
            ],
            correctIndex: 1,
            explanation: "Forgetting to delete heap-allocated memory leaves it unreachable and leaked.",
          },
        ],
      },
      {
        id: "10.7",
        title: "Stack memory vs heap memory",
        content: [
          "Stack memory is allocated automatically for local variables and function calls; its size is fixed and it is managed by the system. Heap memory is dynamic: you request it at run time with new and must release it yourself with delete. Stack allocation is fast and automatic; heap memory lasts until you free it and is useful when the size is not known beforehand or the data must outlive a function.",
        ],
        syntax: {
          title: "Syntax: Pointer forms",
          code: `int *p = &x;               // pointer to x
*p = 5;                    // change x through p
int *a = new int[n];   delete[] a;
int &r = x;                // reference to x`,
        },
        intuition:
          "Variable ek ghar hai aur pointer us ghar ka address likha parcha. &x address deta hai, *p us address par jaakar andar ki value dikhata hai. Pointer ko galat address do to galat ghar ka darwaza khulega, isliye nullptr se shuru karo.",
        examples: [
          {
            title: "Example 5: Stack and heap side by side",
            code: `#include <iostream>
using namespace std;

int main() {
    int a = 5;                   // stack: freed automatically
    int *p = new int(8);         // heap: you must free it
    cout << "stack a = " << a << ", heap value = " << *p << endl;
    delete p;                    // release heap memory

    int n = 3;
    int *arr = new int[n]{1, 2, 3};
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << endl;
    delete[] arr;
    return 0;
}`,
            output: `stack a = 5, heap value = 8
1 2 3 `,
          },
        ],
        mcqs: [
          {
            id: "m10-q10",
            number: 10,
            level: "Basic",
            question: "Memory allocated with new int[10] is released using:",
            options: ["delete", "delete[]", "free", "remove"],
            correctIndex: 1,
            explanation: "Array allocations made with new[] must always be paired with delete[].",
          },
          {
            id: "m10-q11",
            number: 11,
            level: "Basic",
            question: "Memory allocated with new comes from the:",
            options: ["Stack", "Heap", "Register", "Cache"],
            correctIndex: 1,
            explanation: "Dynamic allocations via new come from the heap (free store).",
          },
          {
            id: "m10-q12",
            number: 12,
            level: "Basic",
            question: "Stack memory is managed by:",
            options: ["The programmer", "The system automatically", "The user", "delete"],
            correctIndex: 1,
            explanation: "Stack frames are pushed and popped automatically as functions enter and exit.",
          },
        ],
        conceptQuestions: [
          {
            id: "m10-cq4",
            number: 4,
            question: "What is a memory leak?",
            answer: "Heap memory that was allocated but never freed, so it stays unusable until the program ends.",
          },
          {
            id: "m10-cq5",
            number: 5,
            question: "Stack vs heap?",
            answer: "Stack memory is automatic and fast for local variables; heap memory is allocated manually with new and must be freed with delete.",
          },
          {
            id: "m10-cq6",
            number: 6,
            question: "Stack vs heap in one line each?",
            answer: "Stack: automatic, fixed, fast, freed on scope exit. Heap: manual with new/delete, dynamic size, lives until freed.",
          },
        ],
        codingQuestions: [
          {
            id: "m10-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Dynamically allocate an array of size n, fill it and print it, then free it.",
          },
          {
            id: "m10-code7",
            number: 7,
            difficulty: "Medium",
            prompt: "Create a dynamic array of size n read from the user, fill it with squares and free it correctly.",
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
    id: 11,
    slug: "11_Objects & Classes",
    title: "Objects & Classes",
    shortTitle: "11_Objects & Classes",
    topicsCovered: "Object-oriented programming, classes, objects, access specifiers, encapsulation, member functions",
    objectives: [
      "Explain the idea of object-oriented programming.",
      "Define a class and create objects.",
      "Use public and private access and write getters and setters.",
      "Define member functions inside and outside the class.",
    ],
    topics: [
      {
        id: "11.1",
        title: "Why OOP?",
        content: [
          "Procedural code treats data and functions separately. Object-oriented programming bundles data and the functions that work on it into one unit, which models real-world things (Student, BankAccount, Car) and makes large programs easier to organise. The four pillars are encapsulation, abstraction, inheritance and polymorphism.",
        ],
        mcqs: [
          {
            id: "m11-q1",
            number: 1,
            level: "Basic",
            question: "Hiding data behind functions is called:",
            options: ["Inheritance", "Encapsulation", "Overloading", "Casting"],
            correctIndex: 1,
            explanation: "Encapsulation groups data with methods and restricts direct external access.",
          },
          {
            id: "m11-q2",
            number: 2,
            level: "Basic",
            question: "Which is NOT one of the four OOP pillars?",
            options: ["Encapsulation", "Inheritance", "Polymorphism", "Compilation"],
            correctIndex: 3,
            explanation: "The four OOP pillars are encapsulation, abstraction, inheritance, and polymorphism.",
          },
          {
            id: "m11-q3",
            number: 3,
            level: "Basic",
            question: "Which statement creates an object of class Car?",
            options: ["Car c;", "class c;", "new Car; only", "Car = c;"],
            correctIndex: 0,
            explanation: "Declaring Car c; instantiates an object c of class Car.",
          },
        ],
        conceptQuestions: [
          {
            id: "m11-cq1",
            number: 1,
            question: "What is encapsulation?",
            answer: "Bundling data with its functions and restricting direct access to the data.",
          },
        ],
      },
      {
        id: "11.2",
        title: "Classes and objects",
        content: [
          "A class is a blueprint (a user-defined type). An object is a real instance created from that blueprint. A class contains data members (attributes) and member functions (behaviour). Syntax: class Name { access specifier: members; };. Do not forget the semicolon after the closing brace. Each object has its own copy of the data members.",
        ],
        examples: [
          {
            title: "Example 1: A simple class and objects",
            code: `#include <iostream>
#include <string>
using namespace std;

class Student {
public:
    string name;
    int roll;
    float marks;
    void display() {
        cout << roll << " | " << name << " | " << marks << endl;
    }
};

int main() {
    Student s1;
    s1.name = "Divya";
    s1.roll = 1;
    s1.marks = 95.5;
    s1.display();

    Student s2 = {"Aman", 2, 88.0};
    s2.display();

    Student *ptr = &s1;
    ptr->display();               // arrow operator with a pointer
    return 0;
}`,
            output: `1 | Divya | 95.5
2 | Aman | 88
1 | Divya | 95.5`,
          },
        ],
        mcqs: [
          {
            id: "m11-q4",
            number: 4,
            level: "Basic",
            question: "An object is:",
            options: ["A blueprint", "An instance of a class", "A function", "A header"],
            correctIndex: 1,
            explanation: "A class is the blueprint; each object created from it is a concrete instance.",
          },
          {
            id: "m11-q5",
            number: 5,
            level: "Basic",
            question: "Data members of two different objects:",
            options: ["Share one copy", "Have separate copies", "Are always equal", "Cannot exist"],
            correctIndex: 1,
            explanation: "Each instance stores its own copy of non-static member variables.",
          },
        ],
        conceptQuestions: [
          {
            id: "m11-cq2",
            number: 2,
            question: "What is the difference between a class and an object?",
            answer: "A class defines the structure and behaviour; an object is an actual instance that occupies memory.",
          },
        ],
        codingQuestions: [
          {
            id: "m11-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Create a Rectangle class with area() and perimeter() functions.",
          },
          {
            id: "m11-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Create a Book class (title, author, price) and print its details.",
          },
          {
            id: "m11-code3",
            number: 3,
            difficulty: "Easy",
            prompt: "Create a Circle class with radius and compute area and circumference.",
          },
          {
            id: "m11-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Create an Employee class and store details of 5 employees in an array of objects.",
          },
          {
            id: "m11-code5",
            number: 5,
            difficulty: "Hard",
            prompt: "Create a Fraction class with add, subtract and simplify functions.",
          },
        ],
      },
      {
        id: "11.3",
        title: "Access specifiers and encapsulation",
        content: [
          "public members are accessible from anywhere. private members are accessible only inside the class, and this is the default for class. protected members are accessible inside the class and its derived classes. Encapsulation means keeping data private and giving controlled access through public getters and setters, which lets you validate values (for example, a balance can never become negative).",
        ],
        examples: [
          {
            title: "Example 2: Encapsulation with getters and setters",
            code: `#include <iostream>
using namespace std;

class BankAccount {
private:
    double balance;             // hidden from outside
public:
    void setBalance(double b) { balance = (b >= 0) ? b : 0; }
    double getBalance() { return balance; }
    void deposit(double amt) { if (amt > 0) balance += amt; }
    bool withdraw(double amt) {
        if (amt > 0 && amt <= balance) { balance -= amt; return true; }
        return false;
    }
};

int main() {
    BankAccount acc;
    acc.setBalance(1000);
    acc.deposit(500);
    cout << "Balance: " << acc.getBalance() << endl;
    cout << "Withdraw 2000 ok? " << acc.withdraw(2000) << endl;
    cout << "Withdraw 300 ok? " << acc.withdraw(300) << endl;
    cout << "Balance: " << acc.getBalance() << endl;
    return 0;
}`,
            output: `Balance: 1500
Withdraw 2000 ok? 0
Withdraw 300 ok? 1
Balance: 1200`,
          },
        ],
        mcqs: [
          {
            id: "m11-q6",
            number: 6,
            level: "Basic",
            question: "Default access in a class is:",
            options: ["public", "private", "protected", "global"],
            correctIndex: 1,
            explanation: "Members of a class without an explicit specifier default to private.",
          },
          {
            id: "m11-q7",
            number: 7,
            level: "Basic",
            question: "The default access in a struct is:",
            options: ["public", "private", "protected", "none"],
            correctIndex: 0,
            explanation: "In C++, struct members are public by default (unlike class).",
          },
          {
            id: "m11-q8",
            number: 8,
            level: "Basic",
            question: "Private members can be accessed by:",
            options: [
              "Anyone",
              "Only member functions of the class",
              "Only main",
              "Derived classes only",
            ],
            correctIndex: 1,
            explanation: "Only member functions (and friends) of the same class can access private members.",
          },
        ],
        conceptQuestions: [
          {
            id: "m11-cq3",
            number: 3,
            question: "What is the difference between class and struct in C++?",
            answer: "Only the default access: private for class, public for struct.",
          },
          {
            id: "m11-cq4",
            number: 4,
            question: "What are getters and setters?",
            answer: "Public functions that read and update private data, usually with validation.",
          },
        ],
        codingQuestions: [
          {
            id: "m11-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Create a BankAccount class with deposit, withdraw and balance check, rejecting invalid amounts.",
          },
        ],
      },
      {
        id: "11.4",
        title: "Member functions and the dot / arrow operators",
        content: [
          "Member functions can be defined inside the class or outside using the scope resolution operator: void Student::display() { ... }. Use the dot operator to access members through an object (s1.name) and the arrow operator through a pointer (ptr->name). struct is almost the same as class but its members are public by default.",
        ],
        syntax: {
          title: "Syntax: Class form",
          code: `class ClassName {
private:
    type data;
public:
    void setData(type v);
    type getData();
};
ClassName obj;   obj.setData(5);`,
        },
        intuition:
          "Class ek nakshe (blueprint) jaisi hai aur object us nakshe se bana asli ghar. Private data ko bahar se seedha chhoo nahi sakte, isliye getter aur setter function ke through hi access hota hai, aur setter mein validation bhi laga sakte hain.",
        examples: [
          {
            title: "Example 3: Member functions outside the class and an array of objects",
            code: `#include <iostream>
using namespace std;

class Rectangle {
    int length, width;           // private by default
public:
    void setDimensions(int l, int w);
    int area();
};

void Rectangle::setDimensions(int l, int w) { length = l; width = w; }
int  Rectangle::area() { return length * width; }

int main() {
    Rectangle r[3];
    for (int i = 0; i < 3; i++) r[i].setDimensions(i + 1, i + 2);
    for (int i = 0; i < 3; i++)
        cout << "Area of rectangle " << i + 1 << " = " << r[i].area() << endl;
    return 0;
}`,
            output: `Area of rectangle 1 = 2
Area of rectangle 2 = 6
Area of rectangle 3 = 12`,
          },
        ],
        mcqs: [
          {
            id: "m11-q9",
            number: 9,
            level: "Basic",
            question: "Which operator accesses a member through a pointer to an object?",
            options: [".", "::", "->", "&"],
            correctIndex: 2,
            explanation: "The arrow operator -> accesses members via a pointer.",
          },
          {
            id: "m11-q10",
            number: 10,
            level: "Basic",
            question: "Which symbol defines a member function outside its class?",
            options: [".", "::", "->", "#"],
            correctIndex: 1,
            explanation: "The scope resolution operator :: links ClassName::methodName to its class.",
          },
        ],
        conceptQuestions: [
          {
            id: "m11-cq5",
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
    id: 12,
    slug: "12_Constructors, this, Initialiser List & Destructor",
    title: "Constructors, this, Initialiser List & Destructor",
    shortTitle: "12_Constructors, this, Initialiser List & Destructor",
    topicsCovered: "Constructors: default, parameterised, copy, initialiser list, this pointer, destructor",
    objectives: [
      "Initialise objects automatically using constructors.",
      "Write default, parameterised and copy constructors.",
      "Use a member initialiser list and the this pointer.",
      "Explain when destructors run and in what order.",
    ],
    topics: [
      {
        id: "12.1",
        title: "What is a constructor?",
        content: [
          "A constructor is a special member function that runs automatically when an object is created. It has the same name as the class and no return type (not even void). Its purpose is to put the object into a valid starting state.",
        ],
        mcqs: [
          {
            id: "m12-q1",
            number: 1,
            level: "Basic",
            question: "A constructor's name is:",
            options: ["init", "Same as the class", "main", "Any name"],
            correctIndex: 1,
            explanation: "Constructors must always match the exact name of their class.",
          },
          {
            id: "m12-q2",
            number: 2,
            level: "Basic",
            question: "When does a constructor run?",
            options: ["At program end", "When an object is created", "When a function is called", "Never"],
            correctIndex: 1,
            explanation: "C++ invokes the constructor automatically upon object instantiation.",
          },
          {
            id: "m12-q3",
            number: 3,
            level: "Basic",
            question: "A constructor's return type is:",
            options: ["void", "int", "The class type", "None"],
            correctIndex: 3,
            explanation: "Constructors have no return type at all — not even void.",
          },
          {
            id: "m12-q4",
            number: 4,
            level: "Basic",
            question: "How many destructors can a class have?",
            options: ["One", "Two", "Any number", "None"],
            correctIndex: 0,
            explanation: "A class can have at most one destructor (it takes no parameters and cannot be overloaded).",
          },
        ],
        conceptQuestions: [
          {
            id: "m12-cq1",
            number: 1,
            question: "What is a constructor?",
            answer: "A special member function that initialises an object when it is created.",
          },
        ],
      },
      {
        id: "12.2",
        title: "Types of constructors",
        content: [
          "Default constructor: takes no arguments (Book()). Parameterised constructor: takes arguments to set initial values (Book(string t, int p)). Copy constructor: creates a new object from an existing one (Book(const Book &b)); it takes a const reference so that it does not copy infinitely. If you write no constructor, the compiler provides a default one; once you write any constructor, it does not.",
        ],
        examples: [
          {
            title: "Example 1: Default, parameterised and copy constructors with a destructor",
            code: `#include <iostream>
#include <string>
using namespace std;

class Book {
public:
    string title;
    int pages;

    Book() { title = "Unknown"; pages = 0; }
    Book(string t, int p) { title = t; pages = p; }
    Book(const Book &b) { title = b.title; pages = b.pages; }
    ~Book() { cout << "Destroying " << title << endl; }

    void show() { cout << title << " (" << pages << " pages)" << endl; }
};

int main() {
    Book a;
    Book b("C++ Basics", 300);
    Book c = b;                   // copy constructor
    a.show();
    b.show();
    c.show();
    return 0;
}`,
            output: `Unknown (0 pages)
C++ Basics (300 pages)
C++ Basics (300 pages)
Destroying C++ Basics
Destroying C++ Basics
Destroying Unknown`,
          },
        ],
        mcqs: [
          {
            id: "m12-q5",
            number: 5,
            level: "Basic",
            question: "A destructor name starts with:",
            options: ["!", "~", "#", "&"],
            correctIndex: 1,
            explanation: "A destructor is named ~ClassName() using the tilde (~) prefix.",
          },
          {
            id: "m12-q6",
            number: 6,
            level: "Basic",
            question: "The copy constructor parameter should be:",
            options: ["By value", "A const reference", "A pointer only", "A double"],
            correctIndex: 1,
            explanation: "Passing by const reference avoids modifying the source object and prevents infinite copy recursion.",
          },
          {
            id: "m12-q7",
            number: 7,
            level: "Basic",
            question: "If no constructor is written, the compiler provides:",
            options: ["A parameterised one", "A default one", "None", "A copy only"],
            correctIndex: 1,
            explanation: "The compiler synthesises a default constructor only when no user-defined constructors exist.",
          },
        ],
        conceptQuestions: [
          {
            id: "m12-cq2",
            number: 2,
            question: "What is the difference between a copy constructor and an assignment operator?",
            answer: "The copy constructor creates a new object from an existing one; assignment copies into an object that already exists.",
          },
          {
            id: "m12-cq3",
            number: 3,
            question: "Why does the copy constructor take a reference?",
            answer: "A by-value parameter would itself need the copy constructor, leading to infinite recursion.",
          },
        ],
        codingQuestions: [
          {
            id: "m12-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Create a Point class with a default constructor and a parameterised constructor.",
          },
          {
            id: "m12-code2",
            number: 2,
            difficulty: "Medium",
            prompt: "Write a copy constructor and prove that the copy is independent of the original.",
          },
          {
            id: "m12-code3",
            number: 3,
            difficulty: "Hard",
            prompt: "Implement a MyString class with its own constructor, copy constructor and destructor managing a char buffer.",
          },
        ],
      },
      {
        id: "12.3",
        title: "Member initialiser list and this",
        content: [
          "An initialiser list sets members before the constructor body runs: Rectangle(int l, int w) : length(l), width(w) {}. It is the preferred way and is required for const members and references. Inside a member function, the hidden pointer this points to the current object; this->length distinguishes a member from a parameter with the same name, and return *this; allows chaining.",
        ],
        examples: [
          {
            title: "Example 2: Initialiser list, this pointer and chaining",
            code: `#include <iostream>
using namespace std;

class Rectangle {
    int length, width;
public:
    Rectangle() : length(1), width(1) {}
    Rectangle(int l, int w) : length(l), width(w) {}

    Rectangle& setLength(int length) {
        this->length = length;    // this-> separates member from parameter
        return *this;
    }
    Rectangle& setWidth(int width) {
        this->width = width;
        return *this;
    }
    int area() { return length * width; }
};

int main() {
    Rectangle r1;
    Rectangle r2(4, 5);
    cout << "r1 area: " << r1.area() << endl;
    cout << "r2 area: " << r2.area() << endl;
    r1.setLength(6).setWidth(7);  // chained calls
    cout << "r1 area after chain: " << r1.area() << endl;
    return 0;
}`,
            output: `r1 area: 1
r2 area: 20
r1 area after chain: 42`,
          },
        ],
        mcqs: [
          {
            id: "m12-q8",
            number: 8,
            level: "Basic",
            question: "this points to:",
            options: ["The class", "The current object", "The parent", "A static member"],
            correctIndex: 1,
            explanation: "this is an implicit pointer holding the address of the object on which the method was called.",
          },
          {
            id: "m12-q9",
            number: 9,
            level: "Basic",
            question: "Which syntax is the initialiser list?",
            options: ["A() = {x}", "A(int x) : value(x) {}", "A(int x) -> value", "A(int x) { value: x }"],
            correctIndex: 1,
            explanation: "A colon followed by member(value) initialises members before the constructor body executes.",
          },
        ],
        conceptQuestions: [
          {
            id: "m12-cq4",
            number: 4,
            question: "What does the this pointer do?",
            answer: "It points to the current object and lets a member function refer to it.",
          },
        ],
        codingQuestions: [
          {
            id: "m12-code4",
            number: 4,
            difficulty: "Easy",
            prompt: "Create a Student class with an initialiser list and display its data.",
          },
        ],
      },
      {
        id: "12.4",
        title: "Destructor",
        content: [
          "A destructor is named ~ClassName(), has no parameters and no return type, and runs automatically when an object is destroyed (at the end of its scope, or on delete). It is used to release resources such as dynamically allocated memory. Objects are destroyed in the reverse order of their creation.",
        ],
        syntax: {
          title: "Syntax: Constructor forms",
          code: `ClassName();                          // default
ClassName(type a, type b);            // parameterised
ClassName(const ClassName &other);    // copy
ClassName(type a) : member(a) {}      // initialiser list
~ClassName();                         // destructor`,
        },
        intuition:
          "Constructor object banate hi apne aap chal jaata hai, isliye initial values wahin set ho jaati hain. Destructor object khatam hote waqt chalta hai, aur objects ulte order mein destroy hote hain: jo sabse last mein bana, wo sabse pehle jaata hai.",
        examples: [
          {
            title: "Example 3: Order of construction and destruction",
            code: `#include <iostream>
#include <string>
using namespace std;

class Demo {
    string name;
public:
    Demo(string n) : name(n) { cout << "Created " << name << endl; }
    ~Demo() { cout << "Destroyed " << name << endl; }
};

int main() {
    Demo a("A");
    {
        Demo b("B");
        cout << "Inside block" << endl;
    }                             // b is destroyed here
    Demo c("C");
    cout << "End of main" << endl;
    return 0;
}`,
            output: `Created A
Created B
Inside block
Destroyed B
Created C
End of main
Destroyed C
Destroyed A`,
          },
        ],
        mcqs: [
          {
            id: "m12-q10",
            number: 10,
            level: "Basic",
            question: "Objects are destroyed in:",
            options: [
              "The same order as created",
              "Reverse order of creation",
              "Random order",
              "Alphabetical order",
            ],
            correctIndex: 1,
            explanation: "Stack-allocated objects are destroyed in LIFO (reverse creation) order.",
          },
        ],
        conceptQuestions: [
          {
            id: "m12-cq5",
            number: 5,
            question: "When is a destructor needed?",
            answer: "To release resources such as heap memory, files or connections owned by the object.",
          },
        ],
        codingQuestions: [
          {
            id: "m12-code5",
            number: 5,
            difficulty: "Easy",
            prompt: "Print a message from the constructor and destructor and observe the order for three objects.",
          },
          {
            id: "m12-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Write a class that holds a dynamically allocated array and frees it in the destructor.",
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
