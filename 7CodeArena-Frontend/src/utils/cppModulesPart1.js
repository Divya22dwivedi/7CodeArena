export const CPP_MODULES_PART_1 = [
  {
    id: "cpp-mod-01",
    number: 1,
    slugPrefix: "01_Introduction to C++, Compilation & Setup",
    title: "Introduction to C++, Compilation & Setup",
    topicsCoveredSummary:
      "Programming language, what is C++, compilation process, environment setup (macOS and Windows)",
    learningObjectives: [
      "Explain what a programming language is and why computers need compilation.",
      "Describe what C++ is and where it is used.",
      "Explain source code, compiler and executable file, and the four compilation phases.",
      "Set up VS Code and a C++ compiler on macOS and Windows.",
    ],
    topics: [
      {
        code: "1.1",
        title: "What is a programming language?",
        paragraphs: [
          "A computer understands only binary language (zeros and ones). A programming language is a human-readable language that programmers use to give instructions to a computer or any other device. Those instructions are converted into machine-understandable bits by a process called compilation.",
        ],
        mcqs: [
          {
            id: "cpp-m1-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "Computers directly understand:",
            options: [
              "Python",
              "Binary (zeros and ones)",
              "English",
              "C++",
            ],
            correctIndex: 1,
            explanation: "CPU hardware executes binary machine instructions (0s and 1s).",
          },
          {
            id: "cpp-m1-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "The process that converts source code to machine-understandable form is:",
            options: ["Execution", "Compilation", "Debugging", "Formatting"],
            correctIndex: 1,
            explanation: "Compilation translates human-readable source code into machine code.",
          },
        ],
      },
      {
        code: "1.2",
        title: "What is C++?",
        paragraphs: [
          "C++ is a high-performance programming language known for efficiency and speed. It gives direct control over memory and system resources. Typical uses: game development, real-time systems, system-level development, back-end systems, and anything that needs memory management and low-level resource access. Large products such as Adobe's applications rely heavily on C++ code.",
        ],
        mcqs: [
          {
            id: "cpp-m1-mcq3",
            number: 3,
            difficulty: "Basic",
            question: "Which is NOT a typical use of C++?",
            options: [
              "Game development",
              "Real-time systems",
              "System-level software",
              "Styling web page colours with CSS",
            ],
            correctIndex: 3,
            explanation: "Styling web page colours is done using CSS in browsers, not C++.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m1-cq1",
            number: 1,
            question: "Name four areas where C++ is used.",
            answer:
              "Game development, real-time systems, system-level development and back-end or low-level resource management.",
          },
        ],
      },
      {
        code: "1.3",
        title: "Source code, compiler and executable",
        paragraphs: [
          "Source code is the text you write (main.cpp). The compiler is a tool that translates source code into a format the machine understands. The result is an executable file (for example main.exe on Windows). Running the executable runs your program. You edit the source code, not the executable.",
        ],
        examples: [
          {
            title: "Example 1: A program to test your setup",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Setup successful" << endl;\n    return 0;\n}`,
            output: `Setup successful`,
          },
          {
            title: "Example 2: Source code in, executable out (what you type in the terminal)",
            code: `#include <iostream>\nusing namespace std;\n\n// Save this as main.cpp, then run:\n//   g++ main.cpp -o main\n//   ./main          (on Windows: main.exe)\nint main() {\n    cout << "Compiled and executed" << endl;\n    return 0;\n}`,
            output: `Compiled and executed`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m1-mcq4",
            number: 4,
            difficulty: "Basic",
            question: "The executable file extension on Windows is:",
            options: [".cpp", ".obj", ".exe", ".txt"],
            correctIndex: 2,
            explanation: "Windows executable binaries produced by the linker use the .exe extension.",
          },
          {
            id: "cpp-m1-mcq5",
            number: 5,
            difficulty: "Basic",
            question: "Source code is:",
            options: [
              "Text written by the programmer",
              "Machine code",
              "The .exe file",
              "The compiler",
            ],
            correctIndex: 0,
            explanation: "Source code is the human-readable .cpp text written by the developer.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m1-cq2",
            number: 2,
            question: "Why do we need a compiler?",
            answer:
              "The CPU understands only machine code; the compiler translates human-readable C++ into it.",
          },
          {
            id: "cpp-m1-cq3",
            number: 3,
            question: "What is the difference between source code and an executable?",
            answer:
              "Source code is the human-readable text you write; the executable is the machine-code file produced by compiling it.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m1-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Write a program that prints your name and compile it from the terminal.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Your Name" << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m1-code2",
            number: 2,
            difficulty: "Hard",
            prompt: "Compare the executable size and speed of a loop program compiled with -O0 and -O2.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    long long sum = 0;\n    for (int i = 1; i <= 1000000; i++) sum += i;\n    cout << sum << endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "1.4",
        title: "Phases of compilation",
        paragraphs: [
          "Preprocessing: the preprocessor handles lines starting with # (include header files, expand macros) and removes comments. Compilation: the compiler checks syntax and converts the preprocessed code to assembly code. Assembly: the assembler converts assembly code into machine-level object code (an .o or .obj file). Linking: the linker joins object files and library code (such as the code for cout) into one executable file.",
        ],
        mcqs: [
          {
            id: "cpp-m1-mcq6",
            number: 6,
            difficulty: "Intermediate",
            question: "Correct order of compilation phases:",
            options: [
              "Linking, Assembly, Compilation, Preprocessing",
              "Preprocessing, Compilation, Assembly, Linking",
              "Compilation, Preprocessing, Linking, Assembly",
              "Assembly, Preprocessing, Linking, Compilation",
            ],
            correctIndex: 1,
            explanation: "g++ flows through Preprocessing -> Compilation -> Assembly -> Linking.",
          },
          {
            id: "cpp-m1-mcq7",
            number: 7,
            difficulty: "Basic",
            question: "The linking phase:",
            options: [
              "Removes comments",
              "Combines object code and libraries into an executable",
              "Converts C++ to assembly",
              "Runs the program",
            ],
            correctIndex: 1,
            explanation: "The linker merges .o object files with standard library code into the final binary.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m1-cq4",
            number: 4,
            question: "What happens in the preprocessing phase?",
            answer:
              "Lines starting with # such as #include are processed, macros are expanded and comments are removed.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m1-code3",
            number: 3,
            difficulty: "Medium",
            prompt: "Run all four compilation phases separately and note the file produced at each step.",
            starterCode: `// Run in terminal:\n// g++ -E main.cpp -o main.i\n// g++ -S main.i -o main.s\n// g++ -c main.s -o main.o\n// g++ main.o -o main`,
          },
        ],
      },
      {
        code: "1.5",
        title: "Environment setup on macOS",
        paragraphs: [
          "Download and install Visual Studio Code. Install the C/C++ Extension Pack, and a compile-and-run extension if you want a run button. Create a folder for your code, then create a file with the .cpp extension, for example main.cpp. Open the terminal inside VS Code to compile and run.",
        ],
      },
      {
        code: "1.6",
        title: "Environment setup on Windows",
        paragraphs: [
          "Step 1: Download and install a MinGW (GCC) compiler. Step 2: Configure environment variables: copy the bin folder path of the MinGW installation (commonly C:\\MinGW\\bin), open Environment Variables from the Windows search, edit the Path variable and add that path. Verify in Command Prompt with gcc --version (or g++ --version). Step 3: Install VS Code and the C/C++ extensions, then use the run (triangle) button or compile from the terminal.",
        ],
        syntax: {
          title: "Compile in separate phases with g++",
          code: `g++ -E main.cpp -o main.i    (preprocessing only)\ng++ -S main.i -o main.s      (compile to assembly)\ng++ -c main.s -o main.o      (assemble to object code)\ng++ main.o -o main           (link into an executable)\n./main                       (run)`,
        },
        intuition:
          "Computer sirf 0 aur 1 samajhta hai, tum English jaisi C++ likhte ho. Compiler beech ka translator hai jo tumhara code machine ki language mein badal deta hai. Windows par PATH isliye set karte hain taaki terminal ko pata ho gcc kahan rakha hai.",
        mcqs: [
          {
            id: "cpp-m1-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "MinGW provides which compiler collection on Windows?",
            options: ["GCC", "Only Clang", "MSVC", "A Java compiler"],
            correctIndex: 0,
            explanation: "MinGW brings the GNU Compiler Collection (GCC/g++) to Windows.",
          },
          {
            id: "cpp-m1-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "Which command checks that GCC is installed?",
            options: ["gcc --version", "gcc -install", "run gcc", "gcc check"],
            correctIndex: 0,
            explanation: "Running gcc --version prints the installed compiler version if PATH is configured.",
          },
          {
            id: "cpp-m1-mcq10",
            number: 10,
            difficulty: "Basic",
            question: "Why add the MinGW bin folder to Path?",
            options: [
              "So the terminal finds gcc and g++ from any folder",
              "To speed up the internet",
              "To install VS Code",
              "To create .cpp files",
            ],
            correctIndex: 0,
            explanation: "Adding bin to PATH allows invoking gcc/g++ from any working directory.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m1-cq5",
            number: 5,
            question: "Why must we set the Path variable on Windows?",
            answer: "So the command line can find the compiler (gcc/g++) from any directory.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m1-code4",
            number: 4,
            difficulty: "Easy",
            prompt: "Install the compiler and VS Code, then verify with gcc --version and run a test program.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Compiler verified!" << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m1-code5",
            number: 5,
            difficulty: "Medium",
            prompt: "Run g++ -E on a program and find where the contents of iostream were inserted.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Inspect main.i!" << endl;\n    return 0;\n}`,
          },
        ],
      },
    ],
    keyPoints: [
      "Computers understand only binary; compilation converts your code to it.",
      "Source code is text (.cpp); the executable is the output of the compiler.",
      "Compilation phases in order: preprocessing, compilation, assembly, linking.",
      "On Windows, add the MinGW bin folder to the Path environment variable.",
      "gcc --version (or g++ --version) confirms that the compiler is installed.",
      "Always save C++ files with the .cpp extension.",
    ],
    commonMistakes: [
      "Installing MinGW but not adding its bin folder to Path.",
      "Not opening a new terminal after changing environment variables.",
      "Saving the file without the .cpp extension.",
      "Editing the code but running the old executable.",
      "Expecting the compiler to run the program (it only builds it).",
    ],
    assignment:
      "Prepare a one-page setup guide for a classmate that explains, with screenshots, how you installed the compiler, set the Path variable on your system and ran your first program.",
  },

  {
    id: "cpp-mod-02",
    number: 2,
    slugPrefix: "02_First Program: Namaste Duniya",
    title: "First Program: Namaste Duniya",
    topicsCoveredSummary:
      "Writing the first program, anatomy of a C++ program, cout, insertion operator, string, endl, return 0",
    learningObjectives: [
      "Write and run the first C++ program.",
      "Explain every part of the program: directive, namespace, main, braces, cout, string, endl, semicolon, return.",
      "Print text, numbers and expressions using cout.",
      "Know what a non-zero return value means.",
    ],
    topics: [
      {
        code: "2.1",
        title: "The program",
        paragraphs: [
          "The traditional first program prints a greeting. Here it is \"Namaste Duniya\" (see Example 1). Type it, save it as main.cpp, compile and run it.",
        ],
        examples: [
          {
            title: "Example 1: Namaste Duniya",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Namaste Duniya" << endl;\n    return 0;\n}`,
            output: `Namaste Duniya`,
          },
          {
            title: "Example 2: Chaining, expressions and different literals",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Namaste" << " " << "Duniya" << endl;\n    cout << "2 + 3 = " << 2 + 3 << endl;\n    cout << "Line one" << endl << "Line two" << endl;\n    cout << 'A' << " " << 3.5 << " " << true << endl;\n    return 0;\n}`,
            output: `Namaste Duniya\n2 + 3 = 5\nLine one\nLine two\nA 3.5 1`,
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m2-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Print Namaste Duniya, then your name on the next line.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Namaste Duniya" << endl;\n    cout << "Divya" << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m2-code2",
            number: 2,
            difficulty: "Hard",
            prompt: "Print a boxed greeting with a border of stars that adapts to the length of a name typed by the user.",
            starterCode: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    getline(cin, name);\n    string msg = "* Namaste, " + name + "! *";\n    string border(msg.size(), '*');\n    cout << border << "\\n" << msg << "\\n" << border << endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "2.2",
        title: "#include <iostream>",
        paragraphs: [
          "A line that starts with # is a preprocessor directive. #include <iostream> tells the preprocessor to include the Input-Output Stream header file, which declares cout and cin. Without it the compiler does not know what cout is.",
        ],
        mcqs: [
          {
            id: "cpp-m2-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "#include <iostream> is called a:",
            options: ["Preprocessor directive", "Function", "Variable", "Loop"],
            correctIndex: 0,
            explanation: "Directives beginning with # are handled by the C++ preprocessor.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m2-cq1",
            number: 1,
            question: "What does #include <iostream> do?",
            answer: "It includes the input-output stream header so that cout and cin can be used.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m2-code3",
            number: 3,
            difficulty: "Medium",
            prompt: "Make three deliberate mistakes in a program (missing semicolon, missing header, wrong main) and read the compiler messages.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Read compiler diagnostics!" << endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "2.3",
        title: "using namespace std;",
        paragraphs: [
          "Names like cout and cin live in the standard namespace called std. This line says the program uses that namespace so you can write cout instead of std::cout.",
        ],
        examples: [
          {
            title: "Example 3: Without using namespace std",
            code: `#include <iostream>\n\nint main() {\n    std::cout << "Namaste Duniya" << std::endl;\n    return 0;\n}`,
            output: `Namaste Duniya`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m2-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "using namespace std; specifies:",
            options: ["The standard namespace", "A new class", "A loop", "A memory limit"],
            correctIndex: 0,
            explanation: "std is the C++ standard library namespace containing cout, cin, endl, and string.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m2-cq2",
            number: 2,
            question: "What is the std namespace?",
            answer: "The standard namespace that holds cout, cin, endl, string and other standard names.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m2-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Rewrite your program without using namespace std.",
            starterCode: `#include <iostream>\n\nint main() {\n    std::cout << "Namaste Duniya" << std::endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "2.4",
        title: "int main()",
        paragraphs: [
          "main is the starting point of every C++ program; execution begins here. The int before it means main returns an integer to the operating system. The braces { } define the scope of the function: everything between them is the body of main.",
        ],
        mcqs: [
          {
            id: "cpp-m2-mcq3",
            number: 3,
            difficulty: "Basic",
            question: "Program execution begins from:",
            options: ["main()", "#include", "cout", "return"],
            correctIndex: 0,
            explanation: "Every hosted C++ executable starts executing at main().",
          },
          {
            id: "cpp-m2-mcq4",
            number: 4,
            difficulty: "Basic",
            question: "return 0; indicates:",
            options: ["Successful execution", "Failure", "An infinite loop", "A syntax error"],
            correctIndex: 0,
            explanation: "Exit status 0 signals normal, successful termination to the OS.",
          },
          {
            id: "cpp-m2-mcq5",
            number: 5,
            difficulty: "Basic",
            question: "The body of main is written inside:",
            options: ["Braces", "Parentheses", "Square brackets", "Angle brackets"],
            correctIndex: 0,
            explanation: "Curly braces { } delimit the block scope of main().",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m2-cq3",
            number: 3,
            question: "Why do we write int before main?",
            answer: "main returns an integer status code to the operating system.",
          },
        ],
      },
      {
        code: "2.5",
        title: "cout, the insertion operator and strings",
        paragraphs: [
          "cout is the standard output object that prints to the console. << is the insertion operator that sends data into cout; several << can be chained. A string is a sequence of characters inside double quotes, such as \"Namaste Duniya\". Numbers and expressions can be printed without quotes.",
        ],
        mcqs: [
          {
            id: "cpp-m2-mcq6",
            number: 6,
            difficulty: "Basic",
            question: "The << operator is called the:",
            options: ["Extraction operator", "Insertion operator", "Scope operator", "Arrow operator"],
            correctIndex: 1,
            explanation: "<< inserts data into an output stream like cout.",
          },
          {
            id: "cpp-m2-mcq7",
            number: 7,
            difficulty: "Basic",
            question: '"Namaste Duniya" is a:',
            options: ["Character", "String", "Integer", "Keyword"],
            correctIndex: 1,
            explanation: "Text enclosed in double quotes is a string literal.",
          },
          {
            id: "cpp-m2-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "cout << true; prints:",
            options: ["true", "1", "0", "An error"],
            correctIndex: 1,
            explanation: "Without boolalpha, bool true prints as 1 and false prints as 0.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m2-cq4",
            number: 4,
            question: "What is the difference between cout and endl?",
            answer: "cout is the output object; endl is a manipulator that inserts a newline.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m2-code5",
            number: 5,
            difficulty: "Easy",
            prompt: "Print the result of three arithmetic expressions using cout.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << (5 + 3) << endl;\n    cout << (12 * 4) << endl;\n    cout << (20 - 7) << endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "2.6",
        title: "endl, semicolon and return 0",
        paragraphs: [
          "endl moves the cursor to a new line, like pressing Enter. The semicolon ; marks the end of a statement. return 0; sends 0 back to the operating system to say that the program finished successfully. Non-zero values such as 1 or -1 signal an unsuccessful run.",
        ],
        syntax: {
          title: "Skeleton of every program",
          code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    // statements\n    return 0;\n}`,
        },
        intuition:
          "Har C++ program ka ek hi gate hota hai: main(). Pehle #include se zaroori saamaan bulao, phir main ke andar kaam likho, aur aakhir mein return 0 se OS ko bolo 'sab theek raha'.",
        mcqs: [
          {
            id: "cpp-m2-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "endl does what?",
            options: ["Ends the program", "Moves to a new line", "Clears the screen", "Prints a space"],
            correctIndex: 1,
            explanation: "endl writes a newline character and flushes the output buffer.",
          },
          {
            id: "cpp-m2-mcq10",
            number: 10,
            difficulty: "Basic",
            question: "A statement in C++ ends with:",
            options: ["Colon", "Period", "Semicolon", "Comma"],
            correctIndex: 2,
            explanation: "Semicolons terminate statements in C++.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m2-cq5",
            number: 5,
            question: "What does a non-zero return value mean?",
            answer: "That the program ended unsuccessfully.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m2-code6",
            number: 6,
            difficulty: "Easy",
            prompt: "Print a 3-line pattern of stars using only cout and endl.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "*" << endl << "**" << endl << "***" << endl;\n    return 0;\n}`,
          },
        ],
      },
    ],
    keyPoints: [
      "Every C++ program needs exactly one main().",
      "#include lines are preprocessor directives and do not end with a semicolon.",
      "<< is the insertion operator; it can be chained.",
      "Text goes inside double quotes; numbers and expressions do not.",
      "return 0 means success; non-zero means failure.",
      "Without using namespace std; you must write std::cout and std::endl.",
    ],
    commonMistakes: [
      "Forgetting the semicolon after a statement.",
      "Writing cout without including iostream.",
      "Using single quotes for a whole string.",
      "Writing << where >> is needed (and vice versa).",
      "Forgetting the closing brace of main.",
    ],
    assignment:
      "Write a program that prints a visiting card (name, city, email and a one-line goal) in a neat bordered layout using cout, and add a comment above each line explaining what it does.",
  },

  {
    id: "cpp-mod-03",
    number: 3,
    slugPrefix: "03_Variables, Data Types & User Input",
    title: "Variables, Data Types & User Input",
    topicsCoveredSummary:
      "Variables (declaration, definition, updation), primitive data types, sizeof, signed and unsigned ranges, bool, cin",
    learningObjectives: [
      "Choose the right data type for a given value.",
      "Declare, initialise and update variables following naming rules.",
      "Differentiate local, global and constant variables.",
      "Take input from the user with cin and getline.",
    ],
    topics: [
      {
        code: "3.1",
        title: "Data types in C++",
        paragraphs: [
          "A data type tells the compiler how much memory a value needs and which operations are allowed. Basic types: int (whole numbers, usually 4 bytes), short, long and long long (8 bytes) for bigger integers; float (about 7 digits of precision, 4 bytes) and double (about 15 digits, 8 bytes) for decimals; char (one character, 1 byte); bool (true or false); and string (text, from the <string> header). Modifiers signed and unsigned change the range: an unsigned int cannot be negative but holds twice the positive range.",
          "Range reference (typical 64-bit systems): char: -128 to 127. int: about -2.1 billion to +2.1 billion. long long: about -9.2 x 10^18 to +9.2 x 10^18. unsigned int: 0 to about 4.29 billion. Use sizeof(type) to see the size on your machine.",
        ],
        examples: [
          {
            title: "Example 1: Size of data types",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "char      : " << sizeof(char) << " byte(s)" << endl;\n    cout << "bool      : " << sizeof(bool) << " byte(s)" << endl;\n    cout << "int       : " << sizeof(int) << " byte(s)" << endl;\n    cout << "float     : " << sizeof(float) << " byte(s)" << endl;\n    cout << "double    : " << sizeof(double) << " byte(s)" << endl;\n    cout << "long long : " << sizeof(long long) << " byte(s)" << endl;\n    return 0;\n}`,
            output: `char      : 1 byte(s)\nbool      : 1 byte(s)\nint       : 4 byte(s)\nfloat     : 4 byte(s)\ndouble    : 8 byte(s)\nlong long : 8 byte(s)`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m3-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "Output of cout << 5 / 2;",
            options: ["2.5", "2", "3", "Error"],
            correctIndex: 1,
            explanation: "Both 5 and 2 are int literals, so integer division discards the remainder.",
          },
          {
            id: "cpp-m3-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "Best type for the value 10^12?",
            options: ["int", "short", "long long", "char"],
            correctIndex: 2,
            explanation: "int overflows near 2.1 x 10^9, whereas long long holds up to ~9.2 x 10^18.",
          },
          {
            id: "cpp-m3-mcq3",
            number: 3,
            difficulty: "Basic",
            question: "Typical size of a double in bytes:",
            options: ["2", "4", "8", "16"],
            correctIndex: 2,
            explanation: "IEEE 754 double-precision floating point values occupy 8 bytes (64 bits).",
          },
          {
            id: "cpp-m3-mcq4",
            number: 4,
            difficulty: "Basic",
            question: "Which header is needed for the string type?",
            options: ["<cstring>", "<string>", "<str>", "<chars>"],
            correctIndex: 1,
            explanation: "std::string is defined in the <string> standard header.",
          },
          {
            id: "cpp-m3-mcq5",
            number: 5,
            difficulty: "Basic",
            question: "'A' and \"A\" are:",
            options: ["Both strings", "A char and a string", "Both chars", "Both invalid"],
            correctIndex: 1,
            explanation: "Single quotes denote a char literal; double quotes denote a string literal.",
          },
          {
            id: "cpp-m3-mcq6",
            number: 6,
            difficulty: "Basic",
            question: "Which header gives INT_MAX?",
            options: ["<iostream>", "<climits>", "<cmath>", "<string>"],
            correctIndex: 1,
            explanation: "Integer limit macros like INT_MAX, INT_MIN, UINT_MAX live in <climits>.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m3-cq1",
            number: 1,
            question: "Why do we use long long?",
            answer: "int overflows beyond about 2.1 billion; long long holds up to about 9.2 x 10^18.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m3-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Print the size of int, char, float, double and long long on your system.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << sizeof(int) << " " << sizeof(char) << " " << sizeof(float) << " " << sizeof(double) << " " << sizeof(long long) << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m3-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Swap two numbers using a third variable.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 5, b = 10, temp = a;\n    a = b; b = temp;\n    cout << a << " " << b << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m3-code3",
            number: 3,
            difficulty: "Medium",
            prompt: "Convert a temperature from Celsius to Fahrenheit with decimal output.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    double c;\n    cin >> c;\n    cout << (c * 9.0 / 5.0) + 32.0 << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m3-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Print the minimum and maximum values of int, unsigned int and long long using <climits>.",
            starterCode: `#include <iostream>\n#include <climits>\nusing namespace std;\n\nint main() {\n    cout << INT_MIN << " " << INT_MAX << " " << UINT_MAX << " " << LLONG_MAX << endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "3.2",
        title: "Variables, scope and constants",
        paragraphs: [
          "A variable is a named memory location. Declaration reserves memory (int age;), initialisation gives it a first value (int age = 21;). Naming rules: letters, digits and underscore only; must not start with a digit; cannot be a keyword such as int or class; case-sensitive. Uninitialised local variables hold garbage values, so always initialise them.",
          "A local variable is visible only inside its function/block; a global variable is visible across the whole file. Inner variables can shadow outer ones. const double PI = 3.14159; is preferred over #define because const has a type and obeys scope.",
        ],
        examples: [
          {
            title: "Example 2: Variables, scope and constants",
            code: `#include <iostream>\nusing namespace std;\n\nint globalCount = 100;           // global variable\n\nint main() {\n    int age = 21;\n    const double PI = 3.14159;   // constant\n    int a = 5, b = 10;\n    {\n        int age = 99;            // shadows the outer age\n        cout << "Inner age: " << age << endl;\n    }\n    cout << "Outer age: " << age << endl;\n    cout << "Global: " << globalCount << endl;\n    cout << "Sum: " << a + b << endl;\n    cout << "Circle area (r = 2): " << PI * 2 * 2 << endl;\n    return 0;\n}`,
            output: `Inner age: 99\nOuter age: 21\nGlobal: 100\nSum: 15\nCircle area (r = 2): 12.5664`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m3-mcq7",
            number: 7,
            difficulty: "Basic",
            question: "Default value of an uninitialised local int:",
            options: ["0", "1", "Garbage value", "-1"],
            correctIndex: 2,
            explanation: "Local stack variables are not zero-initialised automatically.",
          },
          {
            id: "cpp-m3-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "Which is a valid variable name?",
            options: ["2num", "my-var", "_count", "int"],
            correctIndex: 2,
            explanation: "Identifiers may start with a letter or underscore, not a digit, hyphen, or keyword.",
          },
          {
            id: "cpp-m3-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "A variable declared with const:",
            options: [
              "Can be changed anytime",
              "Cannot be changed after initialisation",
              "Is always global",
              "Needs #define",
            ],
            correctIndex: 1,
            explanation: "const makes the variable read-only after initialisation.",
          },
          {
            id: "cpp-m3-mcq10",
            number: 10,
            difficulty: "Basic",
            question: "Scope of a global variable:",
            options: [
              "Only inside main",
              "Only inside the block where declared",
              "Whole file after its declaration",
              "Only inside functions",
            ],
            correctIndex: 2,
            explanation: "Global variables are accessible from their point of declaration to the end of the file.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m3-cq2",
            number: 2,
            question: "What is the difference between declaration and initialisation?",
            answer: "Declaration creates the variable (int x;). Initialisation gives it its first value (int x = 5;).",
          },
          {
            id: "cpp-m3-cq3",
            number: 3,
            question: "What is the difference between declaration and definition?",
            answer: "A declaration only reserves memory (value is garbage); a definition reserves memory and sets the first value.",
          },
          {
            id: "cpp-m3-cq4",
            number: 4,
            question: "What is shadowing?",
            answer: "An inner-scope variable with the same name hides the outer variable inside that block.",
          },
          {
            id: "cpp-m3-cq5",
            number: 5,
            question: "Why is const preferred over #define for constants?",
            answer: "const has a type, respects scope and is checked by the compiler; #define is plain text replacement.",
          },
        ],
      },
      {
        code: "3.3",
        title: "Taking user input",
        paragraphs: [
          "cin reads from the keyboard using the extraction operator >>. cin >> a >> b; reads two values separated by spaces or newlines. cin stops at whitespace, so it reads only one word into a string. To read a full line use getline(cin, text). If you use cin >> number before getline, call cin.ignore() once to drop the leftover newline.",
        ],
        examples: [
          {
            title: "Example 3: Taking user input",
            code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    int age;\n    double height;\n    cout << "Enter full name: ";\n    getline(cin, name);\n    cout << "Enter age: ";\n    cin >> age;\n    cout << "Enter height in feet: ";\n    cin >> height;\n    cout << name << ", " << age << " years, " << height << " ft" << endl;\n    return 0;\n}`,
            input: `Divya Dwivedi\n21\n5.4`,
            output: `Enter full name: Enter age: Enter height in feet: Divya Dwivedi, 21 years, 5.4 ft`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m3-mcq11",
            number: 11,
            difficulty: "Basic",
            question: "Which statement reads a complete line into string s?",
            options: ["cin >> s;", "getline(cin, s);", "gets(s);", "scanf(s);"],
            correctIndex: 1,
            explanation: "getline(cin, s) reads characters up to the newline, preserving spaces.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m3-cq6",
            number: 6,
            question: "Why does cin >> name read only one word?",
            answer: "cin stops at whitespace. Use getline(cin, name) for a full line.",
          },
        ],
      },
      {
        code: "3.4",
        title: "Declaration, definition and updation",
        paragraphs: [
          "Declaration (int marks;) allocates memory with garbage until assigned. Definition (int marks = 90;) allocates memory and assigns a value together. Updation (marks = 100;) changes an existing value.",
        ],
        examples: [
          {
            title: "Example 4: Declaration, definition and updation",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int marks;            // declaration only\n    marks = 90;           // first assignment\n    int age = 25;         // definition: memory + value\n    cout << "marks = " << marks << ", age = " << age << endl;\n    age = 26;             // updation\n    cout << "updated age = " << age << endl;\n    return 0;\n}`,
            output: `marks = 90, age = 25\nupdated age = 26`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m3-mcq12",
            number: 12,
            difficulty: "Basic",
            question: "int marks; (without a value) contains:",
            options: ["0", "A garbage value", "-1", "NULL"],
            correctIndex: 1,
            explanation: "Uninitialised local variables hold indeterminate garbage bits.",
          },
          {
            id: "cpp-m3-mcq13",
            number: 13,
            difficulty: "Basic",
            question: "Which is a definition?",
            options: ["int marks;", "marks = 100;", "int marks = 90;", "cout << marks;"],
            correctIndex: 2,
            explanation: "int marks = 90; allocates and initialises in one statement.",
          },
        ],
      },
      {
        code: "3.5",
        title: "Size and range: signed and unsigned",
        paragraphs: [
          "A signed type stores negative and positive values; with n bits the range is -2^(n-1) to 2^(n-1) - 1. An unsigned type stores non-negative values from 0 to 2^n - 1. Going past the range wraps around (overflow).",
        ],
        examples: [
          {
            title: "Example 5: Signed vs unsigned ranges and wrap-around",
            code: `#include <iostream>\n#include <climits>\nusing namespace std;\n\nint main() {\n    cout << "int min = " << INT_MIN << endl;\n    cout << "int max = " << INT_MAX << endl;\n    cout << "unsigned int max = " << UINT_MAX << endl;\n    unsigned int u = 0;\n    u--;\n    cout << "0 - 1 as unsigned = " << u << endl;\n    int big = INT_MAX;\n    long long safe = (long long)big + 1;\n    cout << "INT_MAX + 1 in long long = " << safe << endl;\n    return 0;\n}`,
            output: `int min = -2147483648\nint max = 2147483647\nunsigned int max = 4294967295\n0 - 1 as unsigned = 4294967295\nINT_MAX + 1 in long long = 2147483648`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m3-mcq14",
            number: 14,
            difficulty: "Basic",
            question: "Range of an unsigned type with n bits:",
            options: ["-2^n to 2^n", "0 to 2^n - 1", "-2^(n-1) to 2^(n-1)", "1 to 2^n"],
            correctIndex: 1,
            explanation: "n unsigned bits encode 2^n non-negative integers from 0 through 2^n - 1.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m3-cq7",
            number: 7,
            question: "What is signed vs unsigned?",
            answer: "Signed types can store negative and positive values; unsigned types store only non-negative values with a larger positive range.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m3-code5",
            number: 5,
            difficulty: "Hard",
            prompt: "Swap two numbers without a third variable and explain the possible overflow problem.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 5, b = 7;\n    a = a + b; b = a - b; a = a - b;\n    cout << a << " " << b << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m3-code6",
            number: 6,
            difficulty: "Hard",
            prompt: "Show an overflow by adding 1 to INT_MAX using int and then using long long, and explain the difference.",
            starterCode: `#include <iostream>\n#include <climits>\nusing namespace std;\n\nint main() {\n    int x = INT_MAX;\n    long long safe = (long long)x + 1;\n    cout << safe << endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "3.6",
        title: "Why does bool take a whole byte?",
        paragraphs: [
          "A bool needs only one bit to represent true (1) or false (0), but the smallest addressable unit of memory is one byte, so a bool occupies 1 byte. Similarly char takes 1 byte, int 4, float 4 and double 8 on most systems.",
        ],
        mcqs: [
          {
            id: "cpp-m3-mcq15",
            number: 15,
            difficulty: "Basic",
            question: "Why does a bool take 1 byte although it needs 1 bit?",
            options: [
              "A byte is the smallest addressable memory unit",
              "Compiler bug",
              "bool is a string",
              "It stores 8 flags",
            ],
            correctIndex: 0,
            explanation: "Byte-addressable CPUs require each independent object to occupy at least 1 byte.",
          },
        ],
      },
      {
        code: "3.7",
        title: "Input with cin: points to remember",
        paragraphs: [
          "cin >> variable; pauses the program and waits for the user to type a value and press Enter. To read a bool, type 0 for false and 1 for true; the words true and false are not accepted by default. To print a bool as words, use the boolalpha manipulator.",
        ],
        syntax: {
          title: "Declaration, initialisation, input",
          code: `dataType variableName = value;\nconst dataType NAME = value;\ncin >> variable;\ngetline(cin, stringVariable);`,
        },
        intuition:
          "Variable ek dabba hai jisme value rakhi jaati hai, aur data type dabbe ka size aur type tay karta hai. int mein decimal nahi aata, double mein aata hai. Naam ke baad = lagao to dabba pehle se bhar jaata hai.",
        examples: [
          {
            title: "Example 6: bool and cin (input: 1)",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    bool b;\n    cout << "Enter 0 or 1: ";\n    cin >> b;\n    cout << "b = " << b << endl;\n    cout << boolalpha << "b as text = " << b << endl;\n    cout << "size of bool = " << sizeof(bool) << " byte" << endl;\n    return 0;\n}`,
            input: `1`,
            output: `Enter 0 or 1: b = 1\nb as text = true\nsize of bool = 1 byte`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m3-mcq16",
            number: 16,
            difficulty: "Basic",
            question: "How do you input true using cin >> b;?",
            options: ["true", "TRUE", "1", "yes"],
            correctIndex: 2,
            explanation: "Standard cin reads numeric 1 or 0 for bool unless boolalpha is set.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m3-cq8",
            number: 8,
            question: "How can you print a bool as true or false?",
            answer: "Use cout << boolalpha << value;.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m3-code7",
            number: 7,
            difficulty: "Easy",
            prompt: "Read two numbers and print their sum, difference, product and average.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    double a, b;\n    cin >> a >> b;\n    cout << a + b << " " << a - b << " " << a * b << " " << (a + b) / 2.0 << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m3-code8",
            number: 8,
            difficulty: "Medium",
            prompt: "Read the radius of a circle and print its area and circumference using a constant PI.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    const double PI = 3.14159;\n    double r;\n    cin >> r;\n    cout << "Area: " << PI * r * r << " Circumference: " << 2 * PI * r << endl;\n    return 0;\n}`,
          },
        ],
      },
    ],
    keyPoints: [
      "Use int for counts, long long for large values, double for decimals, char for one character, bool for yes/no and string for text.",
      "char stores a character in single quotes ('A'); string uses double quotes (\"A\").",
      "float needs the f suffix for literals (3.5f); plain 3.5 is a double.",
      "Uninitialised local variables contain garbage; global variables start at 0.",
      "Integer division discards the decimal part: 7 / 2 is 3.",
      "After cin >> x, use cin.ignore() before getline(cin, s).",
      "A bool occupies 1 byte because it is the smallest addressable unit.",
      "Unsigned arithmetic wraps around: 0 - 1 becomes the maximum value.",
    ],
    commonMistakes: [
      "Using = instead of == in conditions and = instead of << in output.",
      "Declaring int x = 3.9 and expecting 3.9: the value stored is 3.",
      "Using a variable before declaring it.",
      "Reading a full name with cin >> and getting only the first word.",
      "Overflow: storing 3,000,000,000 in an int.",
    ],
    assignment:
      "Write an interest calculator that reads principal, rate and time and prints simple interest and compound interest. Use double for money values and const for any fixed numbers.",
  },

  {
    id: "cpp-mod-04",
    number: 4,
    slugPrefix: "04_Operators",
    title: "Operators",
    topicsCoveredSummary: "Operators in C++",
    learningObjectives: [
      "Use arithmetic, relational, logical, assignment and bitwise operators.",
      "Differentiate pre-increment and post-increment.",
      "Predict results using operator precedence.",
      "Use the ternary operator for short decisions.",
    ],
    topics: [
      {
        code: "4.1",
        title: "Arithmetic operators",
        paragraphs: [
          "+ addition, - subtraction, * multiplication, / division, % remainder (only for integers). When both operands are integers, / gives an integer result. Use (double)a / b or 1.0 * a / b to get a decimal.",
        ],
        examples: [
          {
            title: "Example 1: Arithmetic and relational",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 17, b = 5;\n    cout << "a + b = " << a + b << endl;\n    cout << "a - b = " << a - b << endl;\n    cout << "a * b = " << a * b << endl;\n    cout << "a / b = " << a / b << endl;\n    cout << "a % b = " << a % b << endl;\n    cout << "Decimal a / b = " << (double)a / b << endl;\n    cout << (a > b) << " " << (a == b) << " " << (a != b) << endl;\n    return 0;\n}`,
            output: `a + b = 22\na - b = 12\na * b = 85\na / b = 3\na % b = 2\nDecimal a / b = 3.4\n1 0 1`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m4-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "Result of 5 & 3 (bitwise):",
            options: ["1", "7", "6", "2"],
            correctIndex: 0,
            explanation: "5 is 101 and 3 is 011 in binary; bitwise AND yields 001 (1).",
          },
          {
            id: "cpp-m4-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "1 << 3 equals:",
            options: ["3", "6", "8", "16"],
            correctIndex: 2,
            explanation: "Left shifting 1 by 3 bits equals 1 * 2^3 = 8.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m4-cq1",
            number: 1,
            question: "Why does 7 / 2 give 3?",
            answer: "Both operands are int, so integer division discards the fraction.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m4-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Read two numbers and print all arithmetic results, including the remainder.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n    cout << a + b << " " << a - b << " " << a * b << " " << a / b << " " << a % b << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m4-code2",
            number: 2,
            difficulty: "Medium",
            prompt: "Swap two integers using XOR.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 5, b = 9;\n    a ^= b; b ^= a; a ^= b;\n    cout << a << " " << b << endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "4.2",
        title: "Relational and logical operators",
        paragraphs: [
          "Relational: ==, !=, <, >, <=, >= return true (1) or false (0). Logical: && (AND), || (OR), ! (NOT). && and || short-circuit: in a && b, b is not evaluated if a is false; in a || b, b is skipped if a is true.",
        ],
        mcqs: [
          {
            id: "cpp-m4-mcq3",
            number: 3,
            difficulty: "Basic",
            question: "Which operator is the logical NOT?",
            options: ["~", "!", "^", "#"],
            correctIndex: 1,
            explanation: "! negates a boolean condition; ~ is bitwise NOT.",
          },
          {
            id: "cpp-m4-mcq4",
            number: 4,
            difficulty: "Basic",
            question: "In (a && b), when is b not evaluated?",
            options: ["When a is true", "When a is false", "Never", "When b is zero"],
            correctIndex: 1,
            explanation: "Logical AND short-circuits when the left operand is false.",
          },
          {
            id: "cpp-m4-mcq5",
            number: 5,
            difficulty: "Basic",
            question: "Output of cout << (10 > 5);",
            options: ["true", "1", "10", "Error"],
            correctIndex: 1,
            explanation: "10 > 5 evaluates to bool true, which prints as 1 by default.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m4-cq2",
            number: 2,
            question: "What is short-circuit evaluation?",
            answer: "The right side of && or || is skipped when the left side already decides the result.",
          },
          {
            id: "cpp-m4-cq3",
            number: 3,
            question: "What is the difference between & and &&?",
            answer: "& is bitwise AND on bits; && is logical AND on truth values.",
          },
        ],
      },
      {
        code: "4.3",
        title: "Assignment, increment and decrement",
        paragraphs: [
          "= assigns; compound forms +=, -=, *=, /=, %= update a variable in place (x += 3 means x = x + 3). x++ (post-increment) uses the old value and then adds one; ++x (pre-increment) adds one first and then uses the new value.",
        ],
        examples: [
          {
            title: "Example 2: Logical, increment and ternary",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int age = 20;\n    bool hasId = true;\n    if (age >= 18 && hasId) cout << "Entry allowed" << endl;\n    cout << "!hasId = " << !hasId << endl;\n\n    int x = 5;\n    int y = x++;\n    cout << "y = " << y << ", x = " << x << endl;\n    int z = ++x;\n    cout << "z = " << z << ", x = " << x << endl;\n\n    x += 10;\n    cout << "x after += 10: " << x << endl;\n    string r = (age >= 18) ? "Adult" : "Minor";\n    cout << r << endl;\n    return 0;\n}`,
            output: `Entry allowed\n!hasId = 0\ny = 5, x = 6\nz = 7, x = 7\nx after += 10: 17\nAdult`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m4-mcq6",
            number: 6,
            difficulty: "Basic",
            question: "Value of 7 % 3:",
            options: ["2", "1", "0", "3"],
            correctIndex: 1,
            explanation: "7 divided by 3 leaves a remainder of 1.",
          },
          {
            id: "cpp-m4-mcq7",
            number: 7,
            difficulty: "Basic",
            question: "int x = 5; int y = x++; What are x and y?",
            options: ["x=5, y=5", "x=6, y=5", "x=6, y=6", "x=5, y=6"],
            correctIndex: 1,
            explanation: "Post-increment assigns the original value 5 to y, then increments x to 6.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m4-cq4",
            number: 4,
            question: "Difference between x++ and ++x?",
            answer: "x++ returns the old value and then increments; ++x increments first and returns the new value.",
          },
        ],
      },
      {
        code: "4.4",
        title: "Bitwise operators",
        paragraphs: [
          "& AND, | OR, ^ XOR, ~ NOT, << left shift, >> right shift work on the binary representation. x << 1 doubles a number, x >> 1 halves it. n & 1 tells whether n is odd. n & (n - 1) removes the lowest set bit.",
        ],
        examples: [
          {
            title: "Example 3: Bitwise operators",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 12, b = 10; // 1100 and 1010 in binary\n    cout << "a & b  = " << (a & b) << endl;\n    cout << "a | b  = " << (a | b) << endl;\n    cout << "a ^ b  = " << (a ^ b) << endl;\n    cout << "~a     = " << (~a) << endl;\n    cout << "a << 1 = " << (a << 1) << endl;\n    cout << "a >> 2 = " << (a >> 2) << endl;\n    int n = 7;\n    cout << n << " is " << ((n & 1) ? "odd" : "even") << endl;\n    return 0;\n}`,
            output: `a & b  = 8\na | b  = 14\na ^ b  = 6\n~a     = -13\na << 1 = 24\na >> 2 = 3\n7 is odd`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m4-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "Which statement checks that n is odd?",
            options: ["n % 2 == 0", "n & 1", "n / 2 == 1", "n bitwise-OR 1"],
            correctIndex: 1,
            explanation: "The least significant bit of any odd integer is 1, so n & 1 is non-zero.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m4-cq5",
            number: 5,
            question: "How do you check if a number is a power of two?",
            answer: "n > 0 && (n & (n - 1)) == 0.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m4-code3",
            number: 3,
            difficulty: "Easy",
            prompt: "Check whether a number is even or odd using % and then using &.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    cout << ((n % 2 == 0) ? "Even" : "Odd") << endl;\n    cout << ((n & 1) ? "Odd" : "Even") << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m4-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Check whether a number is a power of two using a bitwise trick.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    cout << (n > 0 && (n & (n - 1)) == 0) << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m4-code5",
            number: 5,
            difficulty: "Hard",
            prompt: "Count the number of set bits in an integer without using a built-in function.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n, count = 0; cin >> n;\n    while (n > 0) { n &= (n - 1); count++; }\n    cout << count << endl;\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "4.5",
        title: "Ternary operator and precedence",
        paragraphs: [
          "condition ? valueIfTrue : valueIfFalse is a compact if-else. Precedence (high to low): parentheses, unary (! ++ --), * / %, + -, shifts, relational, equality, &, ^, |, &&, ||, ternary, assignment. When unsure, add parentheses.",
        ],
        syntax: {
          title: "Operator forms",
          code: `a + b   a % b   a == b   a && b   !a   x += 5   x++   ++x   a & b   a << 2   (cond) ? x : y`,
        },
        intuition:
          "x++ matlab 'pehle use karo, baad mein badhao' aur ++x matlab 'pehle badhao, phir use karo'. Left shift 1 baar karne se number double ho jaata hai, kyunki binary mein ek position aage khisakna 2 se multiply karna hota hai.",
        mcqs: [
          {
            id: "cpp-m4-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "Which has the highest precedence?",
            options: ["+", "&&", "( )", "="],
            correctIndex: 2,
            explanation: "Parentheses ( ) have the highest precedence for grouping expressions.",
          },
          {
            id: "cpp-m4-mcq10",
            number: 10,
            difficulty: "Basic",
            question: "The ternary operator has how many operands?",
            options: ["1", "2", "3", "4"],
            correctIndex: 2,
            explanation: "Ternary means 3 operands: condition, true expression, and false expression.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m4-code6",
            number: 6,
            difficulty: "Easy",
            prompt: "Find the largest of three numbers using the ternary operator.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c; cin >> a >> b >> c;\n    int mx = (a > b) ? ((a > c) ? a : c) : ((b > c) ? b : c);\n    cout << mx << endl;\n    return 0;\n}`,
          },
        ],
      },
    ],
    keyPoints: [
      "% works only with integers.",
      "= assigns, == compares: mixing them is a classic bug.",
      "&& and || short-circuit, which is useful to avoid errors such as dividing by zero.",
      "Do not modify the same variable twice in one expression (for example x++ + ++x): behaviour is undefined.",
      "n & 1 checks odd/even; n & (n - 1) clears the lowest set bit; x << k multiplies by 2^k.",
      "Use parentheses to make precedence obvious.",
    ],
    commonMistakes: [
      "Writing if (x = 5) instead of if (x == 5).",
      "Expecting 7 / 2 to give 3.5.",
      "Confusing & with && and | with ||.",
      "Using % with float or double.",
      "Relying on a precedence rule you are not sure of instead of adding brackets.",
    ],
    assignment:
      "Build a simple calculator that reads two numbers and an operator character (+, -, *, /, %) and prints the result. Handle division by zero by checking before dividing.",
  },

  {
    id: "cpp-mod-05",
    number: 5,
    slugPrefix: "05_Decision Making: if, else, switch & Ternary",
    title: "Decision Making: if, else, switch & Ternary",
    topicsCoveredSummary: "If, if-else, else-if, nested if, switch case, ternary operator",
    learningObjectives: [
      "Make decisions using if, else if and else.",
      "Write nested conditions and combine them with logical operators.",
      "Use switch with break and default correctly.",
      "Choose between if-else and switch for a given problem.",
    ],
    topics: [
      {
        code: "5.1",
        title: "if, else if, else",
        paragraphs: [
          "A condition is any expression that is true (non-zero) or false (zero). if runs a block when its condition is true. else if adds further checks that are tried in order. else handles everything left. Only the first true branch runs. Braces are optional for a single statement but strongly recommended.",
        ],
        examples: [
          {
            title: "Example 1: Grade from marks (input: 72)",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int marks;\n    cout << "Enter marks: ";\n    cin >> marks;\n    if (marks > 100 || marks < 0) cout << "Invalid marks" << endl;\n    else if (marks >= 90) cout << "Grade A" << endl;\n    else if (marks >= 75) cout << "Grade B" << endl;\n    else if (marks >= 60) cout << "Grade C" << endl;\n    else cout << "Fail" << endl;\n    return 0;\n}`,
            input: `72`,
            output: `Enter marks: Grade C`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m5-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "if (5) is treated as:",
            options: ["False", "True", "Error", "Undefined"],
            correctIndex: 1,
            explanation: "Any non-zero integer converts to true in a boolean condition.",
          },
          {
            id: "cpp-m5-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "How many branches of an if-else-if chain run?",
            options: ["All true ones", "Exactly one at most", "At least two", "None"],
            correctIndex: 1,
            explanation: "Execution takes the first matching branch and skips all remaining else-if/else branches.",
          },
          {
            id: "cpp-m5-mcq3",
            number: 3,
            difficulty: "Basic",
            question: "Which condition correctly checks that x is between 10 and 20 inclusive?",
            options: [
              "10 <= x <= 20",
              "x >= 10 && x <= 20",
              "x >= 10 logical-OR x <= 20",
              "x in (10, 20)",
            ],
            correctIndex: 1,
            explanation: "In C++, chained comparisons like 10 <= x <= 20 do not work mathematically; use &&.",
          },
          {
            id: "cpp-m5-mcq4",
            number: 4,
            difficulty: "Intermediate",
            question: "A leap year check for 1900 returns:",
            options: ["Leap year", "Not a leap year", "Error", "Depends on compiler"],
            correctIndex: 1,
            explanation: "1900 is divisible by 100 but not 400, so it is not a leap year.",
          },
          {
            id: "cpp-m5-mcq5",
            number: 5,
            difficulty: "Intermediate",
            question: "if (x = 3) { ... } will:",
            options: [
              "Compare x and 3",
              "Assign 3 to x and treat it as true",
              "Cause a syntax error always",
              "Never run",
            ],
            correctIndex: 1,
            explanation: "= is assignment; assigning 3 evaluates to 3 (non-zero -> true).",
          },
          {
            id: "cpp-m5-mcq6",
            number: 6,
            difficulty: "Basic",
            question: "In (x > 5) ? 10 : 20, if x = 3 the result is:",
            options: ["10", "20", "3", "Error"],
            correctIndex: 1,
            explanation: "3 > 5 is false, so the expression evaluates to the else branch (20).",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m5-cq1",
            number: 1,
            question: "What is the dangling else problem?",
            answer: "An else attaches to the nearest unmatched if, which may not be the one you intended; braces avoid it.",
          },
          {
            id: "cpp-m5-cq2",
            number: 2,
            question: "What does non-zero mean in a condition?",
            answer: "Any non-zero value counts as true and zero counts as false.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m5-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Check whether a number is positive, negative or zero.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    if (n > 0) cout << "Positive\\n";\n    else if (n < 0) cout << "Negative\\n";\n    else cout << "Zero\\n";\n    return 0;\n}`,
          },
          {
            id: "cpp-m5-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Check whether a character is a vowel or a consonant.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    char c; cin >> c;\n    if (c=='a'||c=='e'||c=='i'||c=='o'||c=='u'||c=='A'||c=='E'||c=='I'||c=='O'||c=='U')\n        cout << "Vowel\\n";\n    else cout << "Consonant\\n";\n    return 0;\n}`,
          },
          {
            id: "cpp-m5-code3",
            number: 3,
            difficulty: "Medium",
            prompt: "Check whether a year is a leap year.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int y; cin >> y;\n    cout << (((y % 4 == 0 && y % 100 != 0) || y % 400 == 0) ? "Leap" : "Not Leap") << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m5-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Read three sides and classify the triangle as equilateral, isosceles, scalene or invalid.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c; cin >> a >> b >> c;\n    if (a + b <= c || a + c <= b || b + c <= a) cout << "Invalid";\n    else if (a == b && b == c) cout << "Equilateral";\n    else if (a == b || b == c || a == c) cout << "Isosceles";\n    else cout << "Scalene";\n    return 0;\n}`,
          },
          {
            id: "cpp-m5-code5",
            number: 5,
            difficulty: "Hard",
            prompt: "Read a date (dd mm yyyy) and check whether it is valid, including leap years.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int d, m, y; cin >> d >> m >> y;\n    // Validate month 1..12 and days per month\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "5.2",
        title: "Nested conditions",
        paragraphs: [
          "An if inside another if checks a second condition only after the first one passed. Often the same logic is clearer with && (for example, age >= 18 && hasId). Deep nesting is a sign the logic can be simplified.",
        ],
        examples: [
          {
            title: "Example 2: Leap year (input: 2024)",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int year;\n    cout << "Enter year: ";\n    cin >> year;\n    if ((year % 4 == 0 && year % 100 != 0) || (year % 400 == 0))\n        cout << year << " is a leap year" << endl;\n    else\n        cout << year << " is not a leap year" << endl;\n    return 0;\n}`,
            input: `2024`,
            output: `Enter year: 2024 is a leap year`,
          },
        ],
      },
      {
        code: "5.3",
        title: "Switch statement",
        paragraphs: [
          "switch compares one expression against fixed constants. Each case ends with break; without break, execution falls through into the next case. default runs when nothing matches. The switch expression must be an integer-like type (int, char, enum). You cannot use string, double or ranges.",
        ],
        examples: [
          {
            title: "Example 3: Switch calculator (input: 12 / 4)",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    double a, b; char op;\n    cout << "Enter expression: ";\n    cin >> a >> op >> b;\n    switch (op) {\n        case '+': cout << "Result: " << a + b << endl; break;\n        case '-': cout << "Result: " << a - b << endl; break;\n        case '*': cout << "Result: " << a * b << endl; break;\n        case '/':\n            if (b == 0) cout << "Cannot divide by zero" << endl;\n            else cout << "Result: " << a / b << endl;\n            break;\n        default: cout << "Invalid operator" << endl;\n    }\n    return 0;\n}`,
            input: `12 / 4`,
            output: `Enter expression: Result: 3`,
          },
          {
            title: "Example 4: Grouped cases and fall-through (input: e)",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    char c;\n    cout << "Enter a lowercase letter: ";\n    cin >> c;\n    switch (c) {\n        case 'a': case 'e': case 'i': case 'o': case 'u':\n            cout << "Vowel" << endl;\n            break;\n        default:\n            cout << "Consonant" << endl;\n    }\n    return 0;\n}`,
            input: `e`,
            output: `Enter a lowercase letter: Vowel`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m5-mcq7",
            number: 7,
            difficulty: "Basic",
            question: "Which type cannot be used in a switch expression?",
            options: ["int", "char", "double", "enum"],
            correctIndex: 2,
            explanation: "switch requires integral or enumeration types; floating-point double is invalid.",
          },
          {
            id: "cpp-m5-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "What happens if break is missing in a case?",
            options: [
              "Compile error",
              "Execution falls through to the next case",
              "Program stops",
              "Nothing",
            ],
            correctIndex: 1,
            explanation: "Without break, control continues straight into subsequent case statements.",
          },
          {
            id: "cpp-m5-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "Which block runs when no case matches?",
            options: ["else", "default", "final", "otherwise"],
            correctIndex: 1,
            explanation: "The default label handles unmatched switch values.",
          },
          {
            id: "cpp-m5-mcq10",
            number: 10,
            difficulty: "Basic",
            question: "Which statement ends a switch case?",
            options: ["stop", "exit", "break", "end"],
            correctIndex: 2,
            explanation: "break exits the enclosing switch block.",
          },
          {
            id: "cpp-m5-mcq11",
            number: 11,
            difficulty: "Basic",
            question: "In switch(c) with c = 'b', which case label matches?",
            options: ["case b:", 'case "b":', "case 'b':", "case 98.0:"],
            correctIndex: 2,
            explanation: "Character constants must use single quotes ('b').",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m5-cq3",
            number: 3,
            question: "What is fall-through in switch?",
            answer: "Execution continuing into the next case because break was omitted.",
          },
          {
            id: "cpp-m5-cq4",
            number: 4,
            question: "Can switch handle ranges like 1 to 10?",
            answer: "No, each case needs a single constant; use if-else for ranges.",
          },
        ],
      },
      {
        code: "5.4",
        title: "Which one to use?",
        paragraphs: [
          "Use if-else for ranges and compound conditions (marks >= 60 && marks < 75). Use switch for a menu or a fixed set of values (day number, operator character). Switch is easier to read for many exact values.",
        ],
        conceptQuestions: [
          {
            id: "cpp-m5-cq5",
            number: 5,
            question: "When would you prefer switch over if-else?",
            answer: "When comparing one variable against many fixed constant values such as menu options.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m5-code6",
            number: 6,
            difficulty: "Easy",
            prompt: "Print the day name for a number 1 to 7 using switch.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int d; cin >> d;\n    switch (d) {\n        case 1: cout << "Mon"; break;\n        default: cout << "Other";\n    }\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "5.5",
        title: "Ternary operator",
        paragraphs: [
          "The ternary operator is a shorthand for if-else: condition ? expressionIfTrue : expressionIfFalse. It is the only operator with three operands. For long or nested logic, a normal if-else is more readable.",
        ],
        syntax: {
          title: "if-else and switch forms",
          code: `if (condition) { ... } else if (condition) { ... } else { ... }\n\nswitch (expression) {\n    case value1: statements; break;\n    case value2: statements; break;\n    default: statements;\n}`,
        },
        intuition:
          "If-else chain upar se neeche check hoti hai aur jahan pehli condition true mili wahin ruk jaati hai. Switch mein break na lagao to code agle case mein bhi ghus jaata hai, isko fall-through bolte hain.",
        examples: [
          {
            title: "Example 5: Ternary operator",
            code: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    int age = 20;\n    (age > 18) ? cout << "Can Vote" << endl : cout << "Cannot Vote" << endl;\n    string status = (age >= 60) ? "Senior" : "Not senior";\n    cout << status << endl;\n    int a = 7, b = 12;\n    cout << "Larger = " << ((a > b) ? a : b) << endl;\n    return 0;\n}`,
            output: `Can Vote\nNot senior\nLarger = 12`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m5-mcq12",
            number: 12,
            difficulty: "Basic",
            question: "The ternary operator is a shorthand for:",
            options: ["switch", "if-else", "for", "while"],
            correctIndex: 1,
            explanation: "condition ? expr1 : expr2 is a compact expression-level if-else.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m5-cq6",
            number: 6,
            question: "When is the ternary operator a bad idea?",
            answer: "When conditions are nested or long, because it becomes hard to read; use if-else instead.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m5-code7",
            number: 7,
            difficulty: "Easy",
            prompt: "Print whether a number is even or odd using the ternary operator.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    cout << ((n % 2 == 0) ? "Even" : "Odd") << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m5-code8",
            number: 8,
            difficulty: "Medium",
            prompt: "Find the largest of three numbers using nested ternary operators and then rewrite it with if-else.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c; cin >> a >> b >> c;\n    int mx = (a > b) ? ((a > c) ? a : c) : ((b > c) ? b : c);\n    cout << mx << endl;\n    return 0;\n}`,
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
    id: "cpp-mod-06",
    number: 6,
    slugPrefix: "06_Loops (Iterative Statements)",
    title: "Loops (Iterative Statements)",
    topicsCoveredSummary: "Loops: for, while, do-while, break, continue, nested loops",
    learningObjectives: [
      "Repeat code using for, while and do-while loops.",
      "Control loops using break and continue.",
      "Write nested loops to print patterns.",
      "Avoid infinite loops and off-by-one errors.",
    ],
    topics: [
      {
        code: "6.1",
        title: "Why loops?",
        paragraphs: [
          "A loop repeats a block of code while a condition stays true. Without loops, printing numbers from 1 to 1000 would need 1000 statements. Loops are the basis of searching, sorting, patterns and almost every algorithm.",
        ],
        conceptQuestions: [
          {
            id: "cpp-m6-cq1",
            number: 1,
            question: "Why is checking up to sqrt(n) enough for primes?",
            answer: "If n has a divisor larger than its square root, it must also have a smaller one.",
          },
        ],
      },
      {
        code: "6.2",
        title: "for loop",
        paragraphs: [
          "for (initialisation; condition; update) { body } is used when the number of repetitions is known. The initialisation runs once, the condition is checked before every iteration, and the update runs after each iteration. C++11 also has a range-based for loop: for (int v : arr).",
        ],
        mcqs: [
          {
            id: "cpp-m6-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "Output of: for (int i = 1; i <= 3; i++) cout << i;",
            options: ["123", "012", "1 2 3 4", "321"],
            correctIndex: 0,
            explanation: "Prints 1, 2, 3 without spaces -> 123.",
          },
          {
            id: "cpp-m6-mcq2",
            number: 2,
            difficulty: "Basic",
            question: "In for (a; b; c), which part runs only once?",
            options: ["a", "b", "c", "all"],
            correctIndex: 0,
            explanation: "The initialisation part (a) runs exactly once before the loop starts.",
          },
          {
            id: "cpp-m6-mcq3",
            number: 3,
            difficulty: "Basic",
            question: "A loop condition is checked after the body in:",
            options: ["for", "while", "do-while", "all loops"],
            correctIndex: 2,
            explanation: "do-while is an exit-controlled loop: body executes first, condition checked after.",
          },
          {
            id: "cpp-m6-mcq4",
            number: 4,
            difficulty: "Basic",
            question: "Which loop style iterates over each element of an array directly?",
            options: ["do-while", "range-based for", "switch", "goto"],
            correctIndex: 1,
            explanation: "for (int v : arr) visits every element directly without manual indexing.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m6-cq2",
            number: 2,
            question: "What is an infinite loop and how is it caused?",
            answer: "A loop that never ends, usually because the condition never becomes false or the update step is missing.",
          },
        ],
      },
      {
        code: "6.3",
        title: "while and do-while",
        paragraphs: [
          "while (condition) checks first and may run zero times; use it when the number of repetitions is not known in advance. do { ... } while (condition); runs the body at least once and checks afterwards, which suits menus and input validation.",
        ],
        examples: [
          {
            title: "Example 1: for, while and do-while",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int sum = 0;\n    for (int i = 1; i <= 5; i++) sum += i;\n    cout << "Sum 1..5 = " << sum << endl;\n\n    int n = 3;\n    while (n > 0) {\n        cout << n << " ";\n        n--;\n    }\n    cout << endl;\n\n    int x = 10;\n    do {\n        cout << "do-while ran with x = " << x << endl;\n    } while (x < 5);\n    return 0;\n}`,
            output: `Sum 1..5 = 15\n3 2 1 \ndo-while ran with x = 10`,
          },
          {
            title: "Example 4: Digit sum and reverse using while (input: 1234)",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n, sum = 0, rev = 0;\n    cout << "Enter a number: ";\n    cin >> n;\n    while (n > 0) {\n        int digit = n % 10;\n        sum += digit;\n        rev = rev * 10 + digit;\n        n /= 10;\n    }\n    cout << "Digit sum = " << sum << ", reverse = " << rev << endl;\n    return 0;\n}`,
            input: `1234`,
            output: `Enter a number: Digit sum = 10, reverse = 4321`,
          },
          {
            title: "Example 5: Prime check (input: 29)",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    bool prime = n > 1;\n    for (int i = 2; i * i <= n; i++) {\n        if (n % i == 0) { prime = false; break; }\n    }\n    cout << n << (prime ? " is prime" : " is not prime") << endl;\n    return 0;\n}`,
            input: `29`,
            output: `29 is prime`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m6-mcq5",
            number: 5,
            difficulty: "Basic",
            question: "Which loop always runs at least once?",
            options: ["for", "while", "do-while", "none"],
            correctIndex: 2,
            explanation: "do-while checks its condition only after executing the loop body once.",
          },
          {
            id: "cpp-m6-mcq6",
            number: 6,
            difficulty: "Basic",
            question: "How many times does for (int i = 0; i < 5; i++) run?",
            options: ["4", "5", "6", "Infinite"],
            correctIndex: 1,
            explanation: "i takes values 0, 1, 2, 3, 4 — total 5 iterations.",
          },
          {
            id: "cpp-m6-mcq7",
            number: 7,
            difficulty: "Basic",
            question: "while (1) creates:",
            options: ["A syntax error", "An infinite loop", "A loop that runs once", "A skipped loop"],
            correctIndex: 1,
            explanation: "1 is always truthy, so the loop runs until break or return.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m6-cq3",
            number: 3,
            question: "When do you use while instead of for?",
            answer: "When the number of iterations is not known beforehand, such as processing digits until the number becomes zero.",
          },
        ],
        codingQuestions: [
          {
            id: "cpp-m6-code1",
            number: 1,
            difficulty: "Easy",
            prompt: "Print numbers from 1 to n and then from n down to 1.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    for (int i = 1; i <= n; i++) cout << i << " ";\n    cout << endl;\n    for (int i = n; i >= 1; i--) cout << i << " ";\n    return 0;\n}`,
          },
          {
            id: "cpp-m6-code2",
            number: 2,
            difficulty: "Easy",
            prompt: "Print the multiplication table of a number given by the user.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    for (int i = 1; i <= 10; i++) cout << n << " x " << i << " = " << n * i << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m6-code3",
            number: 3,
            difficulty: "Easy",
            prompt: "Find the sum of the first n natural numbers and of all even numbers up to n.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n, total = 0, even = 0; cin >> n;\n    for (int i = 1; i <= n; i++) { total += i; if (i % 2 == 0) even += i; }\n    cout << total << " " << even << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m6-code4",
            number: 4,
            difficulty: "Medium",
            prompt: "Reverse the digits of an integer and check whether it is a palindrome number.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n, orig, rev = 0; cin >> n; orig = n;\n    while (n > 0) { rev = rev * 10 + (n % 10); n /= 10; }\n    cout << (orig == rev ? "Palindrome" : "Not Palindrome") << endl;\n    return 0;\n}`,
          },
          {
            id: "cpp-m6-code5",
            number: 5,
            difficulty: "Medium",
            prompt: "Print a right-angled star triangle, an inverted triangle and a pyramid of height n.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= i; j++) cout << "* ";\n        cout << endl;\n    }\n    return 0;\n}`,
          },
          {
            id: "cpp-m6-code6",
            number: 6,
            difficulty: "Medium",
            prompt: "Print all prime numbers up to n.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    for (int x = 2; x <= n; x++) {\n        bool p = true;\n        for (int d = 2; d * d <= x; d++) if (x % d == 0) { p = false; break; }\n        if (p) cout << x << " ";\n    }\n    return 0;\n}`,
          },
          {
            id: "cpp-m6-code7",
            number: 7,
            difficulty: "Hard",
            prompt: "Print the first n Fibonacci numbers and check whether a number is an Armstrong number.",
            starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    int a = 0, b = 1;\n    for (int i = 0; i < n; i++) { cout << a << " "; int nxt = a + b; a = b; b = nxt; }\n    return 0;\n}`,
          },
        ],
      },
      {
        code: "6.4",
        title: "break, continue and nested loops",
        paragraphs: [
          "break leaves the nearest loop immediately. continue skips the rest of the current iteration and jumps to the next one. A loop inside another loop is a nested loop: an n by n nested loop runs n x n times.",
        ],
        syntax: {
          title: "Loop forms",
          code: `for (int i = 0; i < n; i++) { ... }\nwhile (condition) { ... }\ndo { ... } while (condition);\nfor (int v : arr) { ... }      // range-based (C++11)`,
        },
        intuition:
          "For loop tab use karo jab pata ho kitni baar chalana hai. While tab jab pata nahi ho kab rukna hai. Do-while ki condition baad mein check hoti hai, isliye false hone par bhi ek baar chal jaata hai. Break poora loop tod deta hai, continue sirf current round skip karta hai.",
        examples: [
          {
            title: "Example 2: break and continue",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int i = 1; i <= 10; i++) {\n        if (i == 3) continue; // skip 3\n        if (i == 7) break;    // stop at 7\n        cout << i << " ";\n    }\n    cout << endl;\n    return 0;\n}`,
            output: `1 2 4 5 6 `,
          },
          {
            title: "Example 3: Patterns and a multiplication table",
            code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int i = 1; i <= 4; i++) {\n        for (int j = 1; j <= i; j++) cout << "* ";\n        cout << endl;\n    }\n    cout << endl;\n    for (int i = 1; i <= 5; i++)\n        cout << "5 x " << i << " = " << 5 * i << endl;\n    return 0;\n}`,
            output: `* \n* * \n* * * \n* * * * \n\n5 x 1 = 5\n5 x 2 = 10\n5 x 3 = 15\n5 x 4 = 20\n5 x 5 = 25`,
          },
        ],
        mcqs: [
          {
            id: "cpp-m6-mcq8",
            number: 8,
            difficulty: "Basic",
            question: "What does continue do?",
            options: ["Exits the loop", "Skips the current iteration", "Restarts the program", "Ends main"],
            correctIndex: 1,
            explanation: "continue jumps straight to the next iteration check/update.",
          },
          {
            id: "cpp-m6-mcq9",
            number: 9,
            difficulty: "Basic",
            question: "break inside a nested loop exits:",
            options: ["All loops", "Only the innermost loop", "The program", "Only the outer loop"],
            correctIndex: 1,
            explanation: "break only terminates the innermost enclosing loop or switch.",
          },
          {
            id: "cpp-m6-mcq10",
            number: 10,
            difficulty: "Basic",
            question: "The inner loop of two nested loops, each running n times, executes in total:",
            options: ["n times", "2n times", "n x n times", "n + n times"],
            correctIndex: 2,
            explanation: "For each of the n outer iterations, the inner loop runs n times -> n * n.",
          },
        ],
        conceptQuestions: [
          {
            id: "cpp-m6-cq4",
            number: 4,
            question: "Difference between break and continue?",
            answer: "break terminates the loop; continue skips only the current iteration.",
          },
          {
            id: "cpp-m6-cq5",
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
];
