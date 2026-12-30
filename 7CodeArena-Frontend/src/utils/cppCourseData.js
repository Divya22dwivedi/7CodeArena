import { CPP_MODULES_PART_1 } from "./cppModulesPart1";
import { CPP_MODULES_PART_2 } from "./cppModulesPart2";

export const CPP_MODULES = [...CPP_MODULES_PART_1, ...CPP_MODULES_PART_2];

export const CPP_TRACK = {
  _id: "track-cpp-programming",
  slug: "cpp-programming",
  version: 1,
  title: "C++ Programming (Complete Course)",
  category: "Skill Certification",
  badge: "C++",
  language: "cpp",
  difficulty: "Beginner to Intermediate",
  estimatedHours: 14,
  learningMode: "mixed",
  summary:
    "12-module mixed-format interactive C++ track combining structured theory, compiled C++17 examples, topic-by-topic MCQs, concept questions, coding challenges, and assignments.",
  prerequisites: ["No prior programming experience required", "Basic computer usage"],
  status: "published",
  lessonOrder: CPP_MODULES.map((m) => m.id),
  modules: CPP_MODULES,
  assessmentId: "assess-cpp-programming",
  createdBy: "Divya Dwivedi • 7CodeArena Curriculum",
};

export const CPP_ASSESSMENT = {
  _id: "assess-cpp-programming",
  trackId: "track-cpp-programming",
  version: 1,
  title: "C++ Programming Certification Exam",
  durationMinutes: 30,
  passPercentage: 70,
  retakePolicy: {
    maxAttempts: 3,
    cooldownHours: 0,
    requireAllLessonsCompleted: false,
  },
  status: "published",
  questions: [
    {
      _id: "q-cpp-1",
      kind: "mcq",
      prompt: "Which sequence lists the four C++ compilation phases in exact order?",
      options: [
        "Linking -> Assembly -> Compilation -> Preprocessing",
        "Preprocessing -> Compilation -> Assembly -> Linking",
        "Compilation -> Preprocessing -> Linking -> Assembly",
        "Assembly -> Preprocessing -> Compilation -> Linking",
      ],
      correctIndex: 1,
      points: 20,
    },
    {
      _id: "q-cpp-2",
      kind: "mcq",
      prompt: "Which function reads a complete line including spaces into std::string s?",
      options: ["cin >> s;", "getline(cin, s);", "gets(s);", "cin.get()"],
      correctIndex: 1,
      points: 20,
    },
    {
      _id: "q-cpp-3",
      kind: "mcq",
      prompt: "How is memory allocated with new int[n] correctly freed in C++?",
      options: ["delete ptr;", "delete[] ptr;", "free(ptr);", "nullptr(ptr);"],
      correctIndex: 1,
      points: 20,
    },
    {
      _id: "q-cpp-4",
      kind: "mcq",
      prompt: "In what order are stack-allocated C++ objects destroyed when leaving scope?",
      options: [
        "Same order as creation",
        "Reverse order of creation",
        "Alphabetical order",
        "Random order",
      ],
      correctIndex: 1,
      points: 20,
    },
    {
      _id: "q-cpp-5",
      kind: "mcq",
      prompt: "Why must a C++ copy constructor accept its parameter by const reference?",
      options: [
        "To prevent infinite recursive calls to the copy constructor",
        "To allocate memory on the heap",
        "To overload the destructor",
        "To enable implicit switch fall-through",
      ],
      correctIndex: 0,
      points: 20,
    },
  ],
};
